import pg from 'pg';
import { platformAvailability, availabilityCalendar } from '../calendar-availability.mjs';
import { calendarExportAuthorized } from '../calendar-export-auth.mjs';
import { calendarInbox } from '../calendar-repository.mjs';

const reply = (statusCode, body, type = 'text/plain') => ({ statusCode, body,
  headers: { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' } });
let pool;
export async function handler(event) {
  if (event.httpMethod !== 'GET') return reply(405, 'Method not allowed');
  const { target, token } = event.queryStringParameters || {};
  if (!calendarExportAuthorized(process.env.SKV138_ICAL_TOKEN, target, token)) return reply(404, 'Not found');
  pool ||= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
  const client = await pool.connect().catch(() => null);
  if (!client) return reply(503, 'Calendar unavailable');
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    const result = await client.query("SELECT payload FROM public.skv138_data WHERE id='shared'");
    if (!result.rowCount) throw new Error('Missing state');
    const periods = platformAvailability(result.rows[0].payload, await calendarInbox(client), target);
    if (periods.length) await client.query(
      'INSERT INTO public.skv138_calendar_exports(platform,uid,starts_on,ends_on) ' +
      'SELECT $1,x.uid,x.start_day::date,x.end_day::date FROM jsonb_to_recordset($2::jsonb) ' +
      'AS x(uid text,start_day text,end_day text) ON CONFLICT(platform,uid,starts_on,ends_on) ' +
      'DO UPDATE SET last_published_at=now()', [target, JSON.stringify(periods.map(period =>
        ({ uid: period.uid, start_day: period.start, end_day: period.end })))]);
    await client.query('COMMIT');
    return reply(200, availabilityCalendar(periods), 'text/calendar');
  } catch {
    await client.query('ROLLBACK').catch(() => {});
    return reply(503, 'Calendar unavailable');
  } finally { client.release(); }
}
