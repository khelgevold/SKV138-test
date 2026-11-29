import { createHash } from 'node:crypto';

export function calendarUid(platform, uid) {
  return 'import-' + createHash('sha256').update(JSON.stringify([platform, uid])).digest('hex') + '@skv138';
}

function validPeriod(start, end) {
  return [start, end].every(day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day + 'T00:00:00Z')) &&
    new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) === day) && end > start;
}

// Pending reservations live outside shared state, so finance, tasks and Homey see registered bookings only.
export function platformAvailability(state, events, target) {
  if (!['Airbnb', 'Booking.com'].includes(target)) throw new Error('Invalid calendar target');
  const periods = [];
  for (const booking of state.bookings || []) {
    const origin = booking.calendarImport?.platform || booking.platform;
    if (booking.cancelled || origin === target || !validPeriod(booking.start, booking.end)) continue;
    periods.push({ uid: booking.calendarImport ? calendarUid(booking.calendarImport.platform,
      booking.calendarImport.uid) : 'rental-' + Buffer.from(String(booking.id)).toString('base64url') + '@skv138',
    start: booking.start, end: booking.end });
  }
  for (const stay of state.privateStays || []) {
    if (!validPeriod(stay.start, stay.end)) continue;
    periods.push({ uid: 'private-' + Buffer.from(String(stay.id)).toString('base64url') + '@skv138',
      start: stay.start, end: stay.end });
  }
  for (const event of events) {
    if (event.platform === target || event.booking_id || event.ignored || (event.reflected && !event.approved) ||
        (!['reservation', 'cancelled'].includes(event.kind) && !event.approved) || !validPeriod(event.start, event.end)) continue;
    // Missing reservations stay blocked until the owner reviews their disappearance.
    periods.push({ uid: calendarUid(event.platform, event.uid), start: event.start, end: event.end });
  }
  return periods.sort((a, b) => a.start.localeCompare(b.start) || a.uid.localeCompare(b.uid));
}

export function availabilityCalendar(periods, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SKV138//Availability//NO', 'CALSCALE:GREGORIAN'];
  for (const period of periods) lines.push('BEGIN:VEVENT', 'UID:' + period.uid, 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + period.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + period.end.replaceAll('-', ''), 'SUMMARY:Opptatt', 'END:VEVENT');
  lines.push('END:VCALENDAR');
  return lines.map(line => line.match(/.{1,74}/g).join('\r\n ')).join('\r\n') + '\r\n';
}

export function reflectedCalendarPeriod(event, published) {
  return event.uid.endsWith('@skv138') || published.some(period =>
    period.start < event.end && period.end > event.start);
}
