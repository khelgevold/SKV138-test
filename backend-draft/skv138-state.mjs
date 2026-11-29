// SKV138 backend draft — NOT deployed. Requires jose + pg dependencies and Netlify configuration.
// Runtime secrets: DATABASE_URL. Required public config: NEON_AUTH_JWKS_URL, NEON_AUTH_ISSUER.
// Required: SKV138_APP_ORIGIN. Optional: NEON_AUTH_AUDIENCE if issued token has aud. Never commit values.
import { createRemoteJWKSet, jwtVerify } from "jose";
import pg from "pg";
import { CalendarImportError } from "./calendar-import.mjs";
import { linkCalendarBookings, validateCalendarConflicts } from "./calendar-repository.mjs";
import { validateSharedState, validateLocations } from "./state-contract.mjs";

let jwks;
let pool;
const json = (statusCode, data) => ({
  statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  body: JSON.stringify(data),
});
function configuration() {
  for (const key of ["DATABASE_URL", "NEON_AUTH_JWKS_URL", "NEON_AUTH_ISSUER", "SKV138_APP_ORIGIN"]) {
    if (!process.env[key]) throw new Error("Missing backend configuration: " + key);
  }
  const jwksUrl = new URL(process.env.NEON_AUTH_JWKS_URL);
  // Verify the EXACT JWT issuer configured for this Neon TEST Auth instance.
  // Never infer issuer from hostname; doing so can reject legitimate tokens.
  const issuer = process.env.NEON_AUTH_ISSUER;
  const issuerUrl = new URL(issuer);
  if (issuerUrl.protocol !== "https:" || issuerUrl.username || issuerUrl.password || issuerUrl.search || issuerUrl.hash) {
    throw new Error("Invalid Neon Auth issuer");
  }
  if (jwksUrl.protocol !== "https:") throw new Error("JWKS must use HTTPS");
  if (!jwks) jwks = createRemoteJWKSet(jwksUrl);
  if (!pool) pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return { issuer };
}
async function authenticatedUser(event, issuer) {
  const match = /^Bearer (\S+)$/i.exec(event.headers.authorization || event.headers.Authorization || "");
  if (!match) return null;
  const options = { issuer, algorithms: ["EdDSA"] };
  if (process.env.NEON_AUTH_AUDIENCE) options.audience = process.env.NEON_AUTH_AUDIENCE;
  const { payload } = await jwtVerify(match[1], jwks, options);
  return typeof payload.sub === "string" && payload.sub ? payload.sub : null;
}
async function permitted(client, userId) {
  const result = await client.query("SELECT 1 FROM public.skv138_access WHERE user_id = $1", [userId]);
  return result.rowCount === 1;
}
export async function handler(event) {
  if (!["GET", "PUT"].includes(event.httpMethod)) return json(405, { error: "Method not allowed" });
  let issuer;
  try { ({ issuer } = configuration()); }
  catch { return json(503, { error: "Backend not configured" }); }

  let userId;
  try { userId = await authenticatedUser(event, issuer); }
  catch (error) {
    // TEST-only diagnostics: expose a bounded jose error category, never JWTs, keys or claims.
    const allowed = new Set([
      "ERR_JWKS_NO_MATCHING_KEY", "ERR_JWKS_MULTIPLE_MATCHING_KEYS",
      "ERR_JWT_CLAIM_VALIDATION_FAILED", "ERR_JWS_SIGNATURE_VERIFICATION_FAILED",
      "ERR_JWS_INVALID", "ERR_JWT_EXPIRED", "ERR_JWT_INVALID",
      "ERR_JOSE_ALG_NOT_ALLOWED", "ERR_JWKS_INVALID", "ERR_JWKS_TIMEOUT"
    ]);
    const code = allowed.has(error?.code) ? error.code : "OTHER";
    // jose JWTClaimValidationFailed identifies the claim and reason without exposing its value.
    const allowedClaims = new Set(["iss", "aud", "sub", "exp", "nbf", "iat", "jti"]);
    const claim = code === "ERR_JWT_CLAIM_VALIDATION_FAILED" && allowedClaims.has(error?.claim) ? error.claim : "unknown";
    const allowedReasons = new Set(["check_failed", "missing", "invalid"]);
    const reason = code === "ERR_JWT_CLAIM_VALIDATION_FAILED" && allowedReasons.has(error?.reason) ? error.reason : "unknown";
    console.error("SKV138 TEST JWT validation category:", code, "claim:", claim, "reason:", reason);
    return json(401, { error: "Invalid authentication", testDiagnostic: code, testClaim: claim, testReason: reason });
  }
  if (!userId) return json(401, { error: "Authentication required" });

  // Cross-origin writes are intentionally rejected. The app and function must share an origin.
  if (event.httpMethod === "PUT") {
    const origin = event.headers.origin || event.headers.Origin;
    const expectedOrigin = process.env.SKV138_APP_ORIGIN;
    if (!expectedOrigin || origin !== expectedOrigin) return json(403, { error: "Origin denied" });
  }

  let client;
  try { client = await pool.connect(); }
  catch (error) {
    console.error("SKV138 database connection failed", error);
    return json(503, { error: "Database unavailable" });
  }
  try {
    if (!(await permitted(client, userId))) return json(403, { error: "Access denied" });
    if (event.httpMethod === "GET") {
      const result = await client.query(
        "SELECT payload, version, updated_at FROM public.skv138_data WHERE id = $1",
        ["shared"]
      );
      return result.rowCount ? json(200, result.rows[0]) : json(404, { error: "Not initialized" });
    }
    if (Buffer.byteLength(event.body || "", "utf8") > 2_000_000) return json(413, { error: "Payload too large" });
    let request;
    try { request = JSON.parse(event.body || ""); }
    catch { return json(400, { error: "Invalid JSON" }); }
    const { payload, expectedVersion } = request;
    if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1 ||
        !validateSharedState(payload) || !validateLocations(payload.privateLocations)) {
      return json(400, { error: "Invalid state or version" });
    }
    await client.query("BEGIN");
    // Lock current state so a second writer cannot race history recording.
    const current = await client.query(
      "SELECT payload, version FROM public.skv138_data WHERE id = $1 FOR UPDATE", ["shared"]
    );
    if (!current.rowCount || Number(current.rows[0].version) !== expectedVersion) {
      await client.query("ROLLBACK");
      return json(409, { error: "Version conflict; reload before saving" });
    }
    await validateCalendarConflicts(client, payload, current.rows[0].payload);
    await linkCalendarBookings(client, payload, current.rows[0].payload);
    await client.query(
      "INSERT INTO public.skv138_data_history (data_id, version, payload, saved_by) VALUES ($1,$2,$3::jsonb,$4)",
      ["shared", expectedVersion, JSON.stringify(current.rows[0].payload), userId]
    );
    const saved = await client.query(
      "UPDATE public.skv138_data SET payload = $1::jsonb, version = version + 1, updated_at = now(), updated_by = $2 WHERE id = $3 RETURNING version, updated_at",
      [JSON.stringify(payload), userId, "shared"]
    );
    await client.query("COMMIT");
    return json(200, saved.rows[0]);
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    if (error instanceof CalendarImportError) {
      return json(409, { error: error.code });
    }
    // Do not expose SQL errors or configuration details to clients.
    console.error("SKV138 backend error", error);
    return json(500, { error: "Server error" });
  } finally { client.release(); }
}

// Shared authorization for calendar endpoints. Existing state access checks are reused.
export { configuration, authenticatedUser, permitted };
export function configuredDatabasePool() {
  configuration();
  return pool;
}
