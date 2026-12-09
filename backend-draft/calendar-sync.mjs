import { randomUUID, createHash } from 'node:crypto';
import webpush from 'web-push';
import { deliverPush } from './push-delivery.mjs';
import { CalendarImportError } from './calendar-import.mjs';
import { readCalendarSource } from './calendar-source.mjs';
import { acquireCalendarSync, completeCalendarSync, failCalendarSync } from './calendar-repository.mjs';
import { configuredDatabasePool } from './skv138-state.mjs';

async function notifyCalendarImports(client, platform, deadline) {
  if (process.env.SKV138_PUSH_SENDING_ENABLED !== 'true') return;
  const required = ['SKV138_PUSH_OWNER_USER_ID', 'SKV138_VAPID_PUBLIC_KEY',
    'SKV138_VAPID_PRIVATE_KEY', 'SKV138_VAPID_SUBJECT'];
  if (required.some(key => !process.env[key])) return;
  const found = await client.query('SELECT endpoint,p256dh,auth_key FROM public.skv138_push_subscriptions ' +
    'WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 1', [process.env.SKV138_PUSH_OWNER_USER_ID]);
  if (!found.rowCount) return;
  const pending = await client.query('SELECT uid FROM public.skv138_calendar_events WHERE platform=$1 ' +
    "AND notification_pending=true AND ignored=false AND reflected=false AND missing=false AND booking_id IS NULL AND kind='reservation'", [platform]);
  const sub = found.rows[0];
  webpush.setVapidDetails(process.env.SKV138_VAPID_SUBJECT,
    process.env.SKV138_VAPID_PUBLIC_KEY, process.env.SKV138_VAPID_PRIVATE_KEY);
  for (const event of pending.rows) {
    if (Date.now() > deadline - 3500) break;
    const id = 'calendar-' + createHash('sha256').update(JSON.stringify([platform, event.uid])).digest('hex');
    const eligible = await client.query(
      'UPDATE public.skv138_calendar_events SET notification_pending=false WHERE platform=$1 AND uid=$2 ' +
      'AND notification_pending=true AND booking_id IS NULL AND ignored=false AND reflected=false ' +
      "AND missing=false AND kind='reservation' RETURNING uid", [platform, event.uid]);
    if (!eligible.rowCount) continue;
    const claim = await client.query('INSERT INTO public.skv138_push_sent(task_id) VALUES($1) ' +
      'ON CONFLICT DO NOTHING RETURNING task_id', [id]);
    if (!claim.rowCount) continue;
    try {
      await deliverPush(client, payload => webpush.sendNotification({ endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth_key } }, JSON.stringify(payload),
        { TTL: 3600, timeout: 3000 }), {typeId:'calendar-new-booking',taskId:id}, {variables:{platform}});
    } catch (error) {
      if ([404, 410].includes(error?.statusCode)) {
        await client.query('DELETE FROM public.skv138_push_subscriptions WHERE endpoint=$1', [sub.endpoint]);
        break;
      }
    }
  }
}

export async function syncCalendarPlatform(client, platform, deadline = Date.now() + 45_000) {
  const source = await acquireCalendarSync(client, platform, randomUUID());
  if (!source) throw new CalendarImportError('source_busy');
  let result;
  try {
    const events = await readCalendarSource(source, process.env.SKV138_CALENDAR_ENCRYPTION_KEY);
    result = await completeCalendarSync(client, source, events);
  } catch (error) {
    await failCalendarSync(client, source, error.code);
    throw error;
  }
  // A push failure must not invalidate a successfully stored calendar snapshot.
  await notifyCalendarImports(client, platform, deadline).catch(() => {});
  return result;
}

export async function scheduledCalendarSync(platform) {
  if (process.env.SKV138_CALENDAR_SYNC_ENABLED !== 'true') return;
  const owner = process.env.SKV138_PUSH_OWNER_USER_ID;
  if (!owner) return;
  const deadline = Date.now() + 24_000;
  let client;
  try {
    client = await configuredDatabasePool().connect();
    const allowed = await client.query('SELECT 1 FROM public.skv138_access WHERE user_id=$1', [owner]);
    if (!allowed.rowCount) return;
    await syncCalendarPlatform(client, platform, deadline);
  } catch {
    // The source status stores a bounded failure code. Provider URLs stay out of logs.
  } finally { client?.release(); }
}
