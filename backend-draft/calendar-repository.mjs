import { CalendarImportError } from "./calendar-import.mjs";
import { reflectedCalendarPeriod } from "./calendar-availability.mjs";
import { validateCalendarSource, encryptCalendarSource } from "./calendar-source.mjs";

const SOURCE_COLUMNS = "platform,enabled,reservations_only,version,last_attempt_at,last_success_at,last_error";

export async function calendarSourceStatus(client) {
  const result = await client.query("SELECT " + SOURCE_COLUMNS +
    " FROM public.skv138_calendar_sources ORDER BY platform");
  return result.rows;
}

export async function saveCalendarSource(client, data, encryptionKey) {
  const { platform, address, enabled, reservationsOnly, expectedVersion } = data || {};
  if (typeof enabled !== "boolean" || typeof reservationsOnly !== "boolean" ||
      !Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    throw new CalendarImportError("invalid_source_settings");
  }
  if (!["Airbnb", "Booking.com"].includes(platform)) {
    throw new CalendarImportError("invalid_source_settings");
  }
  if (expectedVersion === 0 && address === undefined) {
    throw new CalendarImportError("invalid_source");
  }
  const encrypted = address === undefined ? null :
    encryptCalendarSource(validateCalendarSource(platform, address), encryptionKey);
  const values = [platform, encrypted, enabled, reservationsOnly];
  let result;
  if (expectedVersion === 0) {
    result = await client.query(
      "INSERT INTO public.skv138_calendar_sources(platform,url_encrypted,enabled,reservations_only) " +
      "VALUES($1,$2,$3,$4) ON CONFLICT(platform) DO NOTHING RETURNING " + SOURCE_COLUMNS, values);
  } else {
    result = await client.query(
      "UPDATE public.skv138_calendar_sources SET url_encrypted=COALESCE($2,url_encrypted),enabled=$3," +
      "reservations_only=$4,version=version+1,lease_id=NULL,lease_until=NULL," +
      "last_error=NULL,updated_at=now() WHERE platform=$1 AND version=$5 RETURNING " +
      SOURCE_COLUMNS, [...values, expectedVersion]);
  }
  if (result.rowCount !== 1) throw new CalendarImportError("source_version_conflict");
  return result.rows[0];
}

export async function acquireCalendarSync(client, platform, leaseId) {
  if (!["Airbnb", "Booking.com"].includes(platform) ||
      typeof leaseId !== "string" || leaseId.length < 16) {
    throw new CalendarImportError("invalid_sync");
  }
  const result = await client.query(
    "UPDATE public.skv138_calendar_sources SET lease_id=$2," +
    "lease_until=now()+interval '2 minutes',last_attempt_at=now() " +
    "WHERE platform=$1 AND enabled=true AND (lease_until IS NULL OR lease_until<now()) " +
    "RETURNING platform,url_encrypted,reservations_only,version,lease_id,last_success_at",
    [platform, leaseId]);
  return result.rows[0] || null;
}

// Network I/O happens before this short transaction. A changed source invalidates the result.
export async function completeCalendarSync(client, source, events) {
  if (!Array.isArray(events) || events.some(event => event.platform !== source.platform)) {
    throw new CalendarImportError("invalid_snapshot");
  }
  await client.query("BEGIN");
  try {
    const current = await client.query(
      "SELECT version,lease_id,enabled FROM public.skv138_calendar_sources " +
      "WHERE platform=$1 FOR UPDATE", [source.platform]);
    const row = current.rows[0];
    if (!row?.enabled || String(row.version) !== String(source.version) ||
        row.lease_id !== source.lease_id) throw new CalendarImportError("source_version_conflict");
    const published = await client.query(
      "SELECT uid,starts_on::text AS start,ends_on::text AS end FROM public.skv138_calendar_exports " +
      "WHERE platform=$1", [source.platform]);
    if (events.length) {
      const records = events.map(event => ({
        uid: event.uid, starts_on: event.start, ends_on: event.end, kind: event.kind,
        reflected: reflectedCalendarPeriod(event, published.rows),
      }));
      await client.query(
        "INSERT INTO public.skv138_calendar_events(platform,uid,starts_on,ends_on,kind,reflected,notification_pending) " +
        "SELECT $1,x.uid,x.starts_on::date,x.ends_on::date,x.kind,x.reflected,($3 AND x.kind='reservation' AND NOT x.reflected) FROM " +
        "jsonb_to_recordset($2::jsonb) AS x(uid text,starts_on text,ends_on text,kind text,reflected boolean) " +
        "ON CONFLICT(platform,uid) DO UPDATE SET " +
        "revision=skv138_calendar_events.revision+CASE WHEN " +
        "(skv138_calendar_events.starts_on,skv138_calendar_events.ends_on," +
        "skv138_calendar_events.kind,skv138_calendar_events.missing) IS DISTINCT FROM " +
        "(EXCLUDED.starts_on,EXCLUDED.ends_on,EXCLUDED.kind,false) THEN 1 ELSE 0 END," +
        "starts_on=EXCLUDED.starts_on,ends_on=EXCLUDED.ends_on,kind=EXCLUDED.kind," +
        "ignored=skv138_calendar_events.ignored AND skv138_calendar_events.starts_on=EXCLUDED.starts_on AND " +
        "skv138_calendar_events.ends_on=EXCLUDED.ends_on AND skv138_calendar_events.kind=EXCLUDED.kind," +
        "approved=skv138_calendar_events.approved AND EXCLUDED.kind<>'cancelled' AND " +
        "skv138_calendar_events.starts_on=EXCLUDED.starts_on AND skv138_calendar_events.ends_on=EXCLUDED.ends_on," +
        "missing=false,last_seen_at=now(),reflected=EXCLUDED.reflected," +
        "notification_pending=skv138_calendar_events.notification_pending AND " +
        "EXCLUDED.kind='reservation' AND NOT EXCLUDED.reflected",
        [source.platform, JSON.stringify(records), !!source.last_success_at]);
    }
    await client.query(
      "UPDATE public.skv138_calendar_events SET missing=true,revision=revision+1 " +
      "WHERE platform=$1 AND missing=false AND NOT(uid=ANY($2::text[]))",
      [source.platform, events.map(event => event.uid)]);
    await client.query(
      "UPDATE public.skv138_calendar_sources SET last_success_at=now(),last_error=NULL," +
      "lease_id=NULL,lease_until=NULL WHERE platform=$1", [source.platform]);
    await client.query("COMMIT");
    return { eventCount: events.length };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

export async function failCalendarSync(client, source, code) {
  const knownCodes = new Set(["source_unavailable", "feed_too_large", "invalid_feed",
    "invalid_lines", "invalid_property", "invalid_structure", "incomplete_feed",
    "invalid_uid", "unsupported_date", "invalid_date", "invalid_period",
    "unsupported_recurrence", "conflicting_uid", "duplicate_property",
    "too_many_events", "invalid_encrypted_source", "encryption_not_configured"]);
  await client.query(
    "UPDATE public.skv138_calendar_sources SET last_error=$3,lease_id=NULL,lease_until=NULL " +
    "WHERE platform=$1 AND lease_id=$2",
    [source.platform, source.lease_id, knownCodes.has(code) ? code : "sync_failed"]);
}

export async function calendarInbox(client) {
  const result = await client.query(
    "SELECT e.platform,e.uid,e.starts_on::text AS start,e.ends_on::text AS end," +
    "e.kind,e.revision,e.booking_id,e.missing,e.reflected,e.ignored,e.approved,e.first_seen_at,e.last_seen_at " +
    "FROM public.skv138_calendar_events e JOIN public.skv138_calendar_sources s " +
    "ON s.platform=e.platform WHERE s.enabled=true ORDER BY e.starts_on,e.platform,e.uid");
  return result.rows;
}

// Called within the existing shared-state transaction after its version check.
// A booking and its calendar link become visible together, or neither is committed.
export async function linkCalendarBookings(client, payload, previous) {
  for (const old of previous.bookings || []) {
    if (!old.calendarImport) continue;
    const next = payload.bookings.find(booking => String(booking.id) === String(old.id));
    if (next && (next.calendarImport?.platform !== old.calendarImport.platform ||
        next.calendarImport?.uid !== old.calendarImport.uid)) {
      throw new CalendarImportError("invalid_booking_link");
    }
  }
  for (const booking of payload.bookings) {
    const link = booking.calendarImport;
    if (!link) continue;
    if (!["Airbnb", "Booking.com"].includes(link.platform) ||
        typeof link.uid !== "string" || !link.uid || link.uid.length > 1024 ||
        !Number.isSafeInteger(link.revision) || link.revision < 1) {
      throw new CalendarImportError("invalid_booking_link");
    }
    const result = await client.query(
      "SELECT e.starts_on::text AS start,e.ends_on::text AS end,e.kind,e.revision,e.booking_id,e.missing,e.ignored,e.reflected,e.approved,s.enabled AS source_enabled " +
      "FROM public.skv138_calendar_events e JOIN public.skv138_calendar_sources s ON s.platform=e.platform " +
      "WHERE e.platform=$1 AND e.uid=$2 FOR UPDATE OF e",
      [link.platform, link.uid]);
    const event = result.rows[0];
    if (!event) throw new CalendarImportError("calendar_event_changed");
    if (event.booking_id !== null) {
      if (event.booking_id !== String(booking.id)) throw new CalendarImportError("already_registered");
      continue;
    }
    if ((event.kind !== "reservation" && !event.approved) || event.source_enabled === false || event.missing || event.ignored || (event.reflected && !event.approved) ||
        Number(event.revision) !== link.revision || booking.cancelled ||
        booking.platform !== link.platform || booking.start !== event.start || booking.end !== event.end) {
      throw new CalendarImportError("calendar_event_changed");
    }
    await client.query(
      "UPDATE public.skv138_calendar_events SET booking_id=$3,notification_pending=false WHERE platform=$1 AND uid=$2",
      [link.platform, link.uid, String(booking.id)]);
  }
}

// Owner explicitly reviews a feed event. Revisions prevent acting on a stale screen.
export async function reviewCalendarEvent(client, data) {
  const { platform, uid, revision, action } = data;
  if (!['Airbnb', 'Booking.com'].includes(platform) || typeof uid !== 'string' ||
      !Number.isSafeInteger(revision) || revision < 1 ||
      !['ignore', 'reservation'].includes(action)) {
    throw new CalendarImportError('invalid_review');
  }
  const result = await client.query(
    "UPDATE public.skv138_calendar_events SET " +
    "ignored=CASE WHEN $4='ignore' THEN true ELSE ignored END," +
    "reflected=CASE WHEN $4='reservation' THEN false ELSE reflected END," +
    "approved=CASE WHEN $4='reservation' THEN true ELSE approved END," +
    "notification_pending=false,revision=revision+1 " +
    "WHERE platform=$1 AND uid=$2 AND revision=$3 AND booking_id IS NULL " +
    "AND ($4<>'reservation' OR (missing=false AND kind NOT IN ('cancelled'))) RETURNING uid",
    [platform, uid, revision, action]);
  if (result.rowCount !== 1) throw new CalendarImportError('calendar_event_changed');
}

// Lock source rows before event rows, matching the importer lock order.
export async function validateCalendarConflicts(client, payload, previous) {
  const candidates = [];
  for (const [key, kind] of [['bookings', 'rental'], ['privateStays', 'private']]) {
    for (const stay of payload[key] || []) {
      if (stay.cancelled) continue;
      const old = (previous[key] || []).find(item => String(item.id) === String(stay.id));
      if (old && !old.cancelled && ['start', 'end', 'checkin', 'checkout'].every(field => old[field] === stay[field])) continue;
      candidates.push({ ...stay, kind });
    }
  }
  if (!candidates.length) return;
  const sources = await client.query('SELECT platform FROM public.skv138_calendar_sources WHERE enabled=true FOR SHARE');
  if (!sources.rowCount) return;
  const pending = await client.query(
    'SELECT platform,uid,starts_on::text AS start,ends_on::text AS end FROM public.skv138_calendar_events ' +
    "WHERE booking_id IS NULL AND ignored=false AND (reflected=false OR approved=true) " +
    "AND (kind IN ('reservation','cancelled') OR approved=true) AND platform=ANY($1::text[])",
    [sources.rows.map(row => row.platform)]);
  for (const stay of candidates) {
    const begin = stay.start + 'T' + (stay.checkin || payload.settings.checkin || '16:00');
    const end = stay.end + 'T' + (stay.checkout || payload.settings.checkout || '12:00');
    for (const event of pending.rows) {
      if (stay.kind === 'rental' && stay.calendarImport?.platform === event.platform && stay.calendarImport?.uid === event.uid) continue;
      const eventBegin = event.start + 'T' + (payload.settings.checkin || '16:00');
      const eventEnd = event.end + 'T' + (payload.settings.checkout || '12:00');
      if (begin < eventEnd && end > eventBegin) throw new CalendarImportError('calendar_overlap');
    }
  }
}
