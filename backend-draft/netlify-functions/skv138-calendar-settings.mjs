import { randomUUID } from "node:crypto";
import { configuration, authenticatedUser, permitted, configuredDatabasePool } from "../skv138-state.mjs";
import { CalendarImportError } from "../calendar-import.mjs";
import { readCalendarSource } from "../calendar-source.mjs";
import { calendarSourceStatus, saveCalendarSource, acquireCalendarSync,
  completeCalendarSync, failCalendarSync, calendarInbox } from "../calendar-repository.mjs";

const reply = (statusCode, data) => ({
  statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  body: JSON.stringify(data),
});

export async function handler(event) {
  if (!["GET", "PUT", "POST"].includes(event.httpMethod)) {
    return reply(405, { error: "Method not allowed" });
  }
  let issuer;
  try { ({ issuer } = configuration()); }
  catch { return reply(503, { error: "Calendar not configured" }); }
  if (event.httpMethod !== "GET" &&
      (event.headers.origin || event.headers.Origin) !== process.env.SKV138_APP_ORIGIN) {
    return reply(403, { error: "Origin denied" });
  }
  let user;
  try { user = await authenticatedUser(event, issuer); }
  catch { return reply(401, { error: "Invalid authentication" }); }
  if (!user) return reply(401, { error: "Authentication required" });
  if (!process.env.SKV138_PUSH_OWNER_USER_ID || user !== process.env.SKV138_PUSH_OWNER_USER_ID) {
    return reply(403, { error: "Calendar owner required" });
  }
  const client = await configuredDatabasePool().connect().catch(() => null);
  if (!client) return reply(503, { error: "Database unavailable" });
  try {
    if (!(await permitted(client, user))) return reply(403, { error: "Access denied" });
    if (event.httpMethod === "GET") {
      return reply(200, {
        sources: await calendarSourceStatus(client),
        events: await calendarInbox(client),
      });
    }
    if (Buffer.byteLength(event.body || "", "utf8") > 8192) {
      return reply(413, { error: "Request too large" });
    }
    let data;
    try { data = JSON.parse(event.body || ""); }
    catch { return reply(400, { error: "Invalid JSON" }); }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return reply(400, { error: "Invalid request" });
    }
    if (event.httpMethod === "PUT") {
      const source = await saveCalendarSource(client, data, process.env.SKV138_CALENDAR_ENCRYPTION_KEY);
      return reply(200, { source });
    }
    if (data.action !== "sync" || !["Airbnb", "Booking.com"].includes(data.platform)) {
      return reply(400, { error: "Invalid action" });
    }
    const source = await acquireCalendarSync(client, data.platform, randomUUID());
    if (!source) return reply(409, { error: "Source disabled or busy" });
    try {
      const events = await readCalendarSource(source, process.env.SKV138_CALENDAR_ENCRYPTION_KEY);
      const result = await completeCalendarSync(client, source, events);
      return reply(200, result);
    } catch (error) {
      await failCalendarSync(client, source, error.code);
      throw error;
    }
  } catch (error) {
    if (error instanceof CalendarImportError) {
      const status = ["source_version_conflict", "calendar_event_changed"].includes(error.code) ? 409 :
        ["source_unavailable", "sync_failed", "invalid_encrypted_source"].includes(error.code) ? 502 :
        error.code === "encryption_not_configured" ? 503 : 400;
      return reply(status, { error: error.code });
    }
    // Raw provider URLs, SQL errors and encrypted source data never enter logs or replies.
    return reply(503, { error: "Calendar storage unavailable" });
  } finally {
    client.release();
  }
}
