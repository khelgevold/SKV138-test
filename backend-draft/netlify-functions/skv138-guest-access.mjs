import {configuration, authenticatedUser, permitted, configuredDatabasePool} from '../skv138-state.mjs';
import {guestToken, guestTokenBooking, guestPortalData} from '../guest-access.mjs';

const reply = (statusCode, data) => ({
  statusCode,
  headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'},
  body:JSON.stringify(data)
});

export async function handler(event) {
  if (event.httpMethod !== 'POST') return reply(405, {error:'method'});
  const origin = event.headers?.origin || event.headers?.Origin;
  if (!origin || origin !== process.env.SKV138_APP_ORIGIN) return reply(403, {error:'origin'});
  if (Buffer.byteLength(event.body || '') > 1024) return reply(413, {error:'request'});
  let input;
  try { input = JSON.parse(event.body || ''); }
  catch { return reply(400, {error:'request'}); }

  const secret = process.env.SKV138_GUEST_LINK_SECRET;
  if (!secret || secret.length < 32) return reply(503, {error:'unavailable'});
  const issuing = input?.action === 'issue';
  let user;
  let id;
  if (issuing) {
    try { user = await authenticatedUser(event, configuration().issuer); }
    catch { return reply(401, {error:'authentication'}); }
    if (!user) return reply(401, {error:'authentication'});
    if (user !== process.env.SKV138_PUSH_OWNER_USER_ID) return reply(403, {error:'owner'});
    id = String(input.bookingId);
    if (!guestToken(id, secret)) return reply(400, {error:'request'});
  } else {
    id = guestTokenBooking(input?.token, secret);
    if (!id) return reply(404, {error:'not_found'});
  }

  let client;
  try {
    client = await configuredDatabasePool().connect();
    if (issuing && !(await permitted(client, user))) return reply(403, {error:'access'});
    const {rows} = await client.query("SELECT payload FROM public.skv138_data WHERE id = 'shared'");
    const data = rows[0] && guestPortalData(rows[0].payload, id);
    if (!data) return reply(404, {error:'not_found'});
    if (!issuing) return reply(200, data);
    if (['expired','cancelled'].includes(data.phase)) return reply(409, {error:'inactive'});
    return reply(200, {url:origin + '/gjest/#' + guestToken(id, secret)});
  } catch {
    return reply(503, {error:'unavailable'});
  } finally {
    client?.release();
  }
}
