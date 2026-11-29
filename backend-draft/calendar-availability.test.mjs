import test from 'node:test';
import assert from 'node:assert/strict';
import { platformAvailability, availabilityCalendar, calendarUid, reflectedCalendarPeriod } from './calendar-availability.mjs';
import { calendarExportToken, calendarExportAuthorized } from './calendar-export-auth.mjs';

const stay = { start: '2026-12-30', end: '2027-01-02' };
const imported = { ...stay, platform: 'Airbnb', uid: 'example', kind: 'reservation', booking_id: null };

test('Availability combines registered, private and unregistered stays without financial fields', () => {
  const result = platformAvailability({ bookings: [{ ...stay, id: 1, platform: 'Finn.no', name: 'Private name', gross: 5000 }],
    privateStays: [{ ...stay, id: 2 }] }, [imported], 'Booking.com');
  assert.equal(result.length, 3);
  assert.ok(result.every(item => Object.keys(item).sort().join(',') === 'end,start,uid'));
  const calendar = availabilityCalendar(result, new Date('2026-11-29T12:00:00Z'));
  assert.match(calendar, /DTEND;VALUE=DATE:20270102/);
  assert.doesNotMatch(calendar, /Private name|5000|DESCRIPTION|16:00/);
  assert.equal((calendar.match(/SUMMARY:Opptatt/g) || []).length, 3);
});

test('Source reservations are never exported back to the source platform', () => {
  assert.equal(platformAvailability({ bookings: [{ ...stay, id: 1, platform: 'Airbnb' }] }, [imported], 'Airbnb').length, 0);
  assert.equal(platformAvailability({ bookings: [{ ...stay, id: 1, platform: 'Booking.com' }] }, [], 'Booking.com').length, 0);
});

test('Calendar UID remains stable when an imported stay is registered', () => {
  const before = platformAvailability({}, [imported], 'Booking.com');
  const after = platformAvailability({ bookings: [{ ...stay, id: 5, platform: 'Airbnb',
    calendarImport: { platform: imported.platform, uid: imported.uid } }] },
  [{ ...imported, booking_id: '5' }], 'Booking.com');
  assert.deepEqual(after, before);
  assert.equal(before[0].uid, calendarUid('Airbnb', 'example'));
});

test('Missing and cancelled pending reservations retain blocks until explicit review', () => {
  assert.equal(platformAvailability({}, [{ ...imported, missing: true }], 'Booking.com').length, 1);
  assert.equal(platformAvailability({}, [{ ...imported, kind: 'cancelled' }], 'Booking.com').length, 1);
  assert.equal(platformAvailability({}, [{ ...imported, missing: true, ignored: true }], 'Booking.com').length, 0);
  assert.equal(platformAvailability({ bookings: [{ ...stay, id: 1, cancelled: true }] }, [], 'Airbnb').length, 0);
});

test('Reflected and ambiguous events require review, including reflections after a deletion', () => {
  assert.equal(platformAvailability({}, [{ ...imported, reflected: true }], 'Booking.com').length, 0);
  assert.equal(platformAvailability({}, [{ ...imported, kind: 'review' }], 'Booking.com').length, 0);
  assert.equal(platformAvailability({}, [{ ...imported, reflected: true, kind: 'review', approved: true }], 'Booking.com').length, 1);
  assert.equal(reflectedCalendarPeriod(imported, [stay]), true);
  assert.equal(reflectedCalendarPeriod({ ...imported, uid: 'known@skv138' }, []), true);
  assert.equal(reflectedCalendarPeriod({ ...imported, start: '2027-02-01', end: '2027-02-03' }, [stay]), false);
});

test('Invalid dates are excluded safely', () => {
  const result = platformAvailability({ bookings: [{ id: 1, start: '2027-99-99', end: '2028-01-01' },
    { id: 2, start: '2027-02-30', end: '2027-03-02' }] }, [], 'Airbnb');
  assert.deepEqual(result, []);
});

test('Scoped export token cannot authorize the other platform or Homey', () => {
  const secret = 'example-only-secret-that-is-over-32-characters';
  const token = calendarExportToken(secret, 'Airbnb');
  assert.ok(calendarExportAuthorized(secret, 'Airbnb', token));
  assert.ok(!calendarExportAuthorized(secret, 'Booking.com', token));
  assert.ok(!calendarExportAuthorized(secret, 'Airbnb', secret));
  assert.ok(!calendarExportAuthorized(secret, 'Airbnb', token + 'x'));
  assert.ok(!calendarExportAuthorized('short', 'Airbnb', token));
});

test('Exported UID folds to valid iCal lines and survives parsing', async () => {
  const { parseCalendarFeed } = await import('./calendar-import.mjs');
  const periods = platformAvailability({}, [imported], 'Booking.com');
  const text = availabilityCalendar(periods);
  assert.ok(text.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  const parsed = parseCalendarFeed(text, { platform: 'Booking.com' });
  assert.equal(parsed[0].uid, periods[0].uid);
  assert.equal(parsed[0].end, imported.end);
  assert.ok(reflectedCalendarPeriod({ ...imported, start: '2026-12-29' }, [stay]));
});
