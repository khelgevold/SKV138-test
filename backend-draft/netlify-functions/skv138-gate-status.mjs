import { timingSafeEqual } from 'node:crypto';
import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';

const tokenPattern = /^[a-f0-9]{64}$/i;
const response = (statusCode, data) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  body: JSON.stringify(data),
});

function readInteger(value, min, max) {
  const number = typeof value === 'string' && /^-?\d{1,4}$/.test(value.trim())
    ? Number(value)
    : value;
  return Number.isInteger(number) && number >= min && number <= max ? number : null;
}

function parseStatus(event) {
  if (event.isBase64Encoded || typeof event.body !== 'string' || event.body.length > 512) return null;
  let body;
  try { body = JSON.parse(event.body); } catch { return null; }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const batteryPercent = readInteger(body.batteryPercent, 0, 100);
  const cellSignalStrength = readInteger(body.cellSignalStrength, -150, -1);
  const chargerType = typeof body.chargerType === 'string' ? body.chargerType.trim().toLowerCase() : '';
  if (batteryPercent === null || !chargerType || chargerType.length > 32) return null;

  const externalPower = chargerType === 'ac' ? true : chargerType === 'none' ? false : null;
  return [batteryPercent, cellSignalStrength, externalPower];
}

export async function handler(event) {
  if (!['GET', 'POST'].includes(event.httpMethod)) return response(405, { error: 'method_not_allowed' });

  let client;
  try {
    if (event.httpMethod === 'POST') {
      const configuredToken = process.env.SKV138_GATE_STATUS_TOKEN ?? '';
      if (!tokenPattern.test(configuredToken)) return response(503, { error: 'status_token_not_configured' });
      const authorization = event.headers?.authorization ?? event.headers?.Authorization ?? '';
      const token = /^Bearer ([a-f0-9]{64})$/i.exec(authorization)?.[1];
      if (!token || !timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(configuredToken, 'hex'))) {
        return response(401, { error: 'authentication_required' });
      }

      const status = parseStatus(event);
      if (!status) return response(400, { error: 'invalid_status' });
      client = await configuredDatabasePool().connect();
      const result = await client.query(
        `INSERT INTO public.skv138_gate_status AS status
          (singleton, battery_percent, cell_signal_strength, external_power, unplugged_since, low_battery_since)
          VALUES (true, $1, $2, $3,
            CASE WHEN $3 IS FALSE THEN now() END,
            CASE WHEN $1 < 20 THEN now() END)
          ON CONFLICT (singleton) DO UPDATE SET
            battery_percent = EXCLUDED.battery_percent,
            cell_signal_strength = EXCLUDED.cell_signal_strength,
            external_power = EXCLUDED.external_power,
            unplugged_since = CASE
              WHEN EXCLUDED.external_power IS TRUE THEN NULL
              WHEN EXCLUDED.external_power IS FALSE THEN COALESCE(status.unplugged_since, EXCLUDED.unplugged_since)
              ELSE status.unplugged_since
            END,
            low_battery_since = CASE WHEN EXCLUDED.battery_percent < 20
              THEN COALESCE(status.low_battery_since, EXCLUDED.low_battery_since) END,
            received_at = EXCLUDED.received_at
          WHERE status.received_at <= EXCLUDED.received_at - interval '30 seconds'
          RETURNING received_at`,
        status,
      );
      return result.rowCount
        ? response(200, { received: true, receivedAt: result.rows[0].received_at })
        : response(429, { error: 'status_recently_received' });
    }

    const { issuer } = configuration();
    let user;
    try { user = await authenticatedUser(event, issuer); }
    catch { return response(401, { error: 'authentication_required' }); }
    if (!user) return response(401, { error: 'authentication_required' });
    if (user !== process.env.SKV138_PUSH_OWNER_USER_ID) return response(403, { error: 'owner_required' });
    client = await configuredDatabasePool().connect();
    if (!await permitted(client, user)) return response(403, { error: 'access_denied' });

    const result = await client.query(
      `SELECT received_at AS "receivedAt",
              battery_percent AS "batteryPercent",
              cell_signal_strength AS "cellSignalStrength",
              external_power AS "externalPower",
              received_at > now() - interval '45 minutes' AS fresh
         FROM public.skv138_gate_status WHERE singleton = true`,
    );
    return response(200, { status: result.rows[0] ?? null });
  } catch {
    return response(503, { error: 'status_service_unavailable' });
  } finally {
    client?.release();
  }
}
