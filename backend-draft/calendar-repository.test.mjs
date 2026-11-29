import test from "node:test";
import assert from "node:assert/strict";
import { linkCalendarBookings, completeCalendarSync, acquireCalendarSync,
  saveCalendarSource, failCalendarSync } from "./calendar-repository.mjs";

const source = { platform: "Airbnb", version: "1", lease_id: "example-lease-id-123" };
const event = { uid: "event-1", platform: "Airbnb", start: "2026-12-11",
  end: "2026-12-13", kind: "reservation" };
const booking = { id: 42, platform: "Airbnb", start: event.start, end: event.end,
  calendarImport: { platform: "Airbnb", uid: event.uid, revision: 1 } };
const snapshot = events => ({ bookings: events });
function clientFor(rows = []) {
  const calls = [];
  return {
    calls,
    async query(sql, values) {
      calls.push({ sql, values });
      if (sql.startsWith("SELECT")) return { rows, rowCount: rows.length };
      return { rows: [], rowCount: 1 };
    },
  };
}
const pending = { start: event.start, end: event.end, kind: "reservation",
  revision: "1", booking_id: null, missing: false };

test("Ordinary shared-state saves require no calendar database calls", async () => {
  const client = clientFor();
  await linkCalendarBookings(client, snapshot([{ id: 42 }]), snapshot([]));
  assert.equal(client.calls.length, 0);
});

test("Registration locks the event and links the booking without committing independently", async () => {
  const client = clientFor([pending]);
  await linkCalendarBookings(client, snapshot([booking]), snapshot([]));
  assert.equal(client.calls.length, 2);
  assert.match(client.calls[0].sql, /FOR UPDATE/);
  assert.deepEqual(client.calls[1].values, ["Airbnb", "event-1", "42"]);
  assert.ok(client.calls.every(call => !/COMMIT|BEGIN/.test(call.sql)));
});

test("A retry of the same registration keeps one link", async () => {
  const client = clientFor([{ ...pending, booking_id: "42" }]);
  await linkCalendarBookings(client, snapshot([booking]), snapshot([booking]));
  assert.equal(client.calls.length, 1);
});

test("An event already linked to another booking rejects registration", async () => {
  await assert.rejects(
    linkCalendarBookings(clientFor([{ ...pending, booking_id: "77" }]),
      snapshot([booking]), snapshot([])), { code: "already_registered" });
});

test("A changed, missing, cancelled or unclassified event rejects registration", async () => {
  for (const change of [{ revision: "2" }, { missing: true }, { kind: "cancelled" },
    { kind: "review" }, { end: "2026-12-14" }]) {
    const client = clientFor([{ ...pending, ...change }]);
    await assert.rejects(linkCalendarBookings(client, snapshot([booking]), snapshot([])),
      { code: "calendar_event_changed" });
    assert.equal(client.calls.length, 1);
  }
});

test("Existing imported booking cannot silently lose its source identity", async () => {
  await assert.rejects(linkCalendarBookings(clientFor(), snapshot([{ ...booking,
    calendarImport: undefined }]), snapshot([booking])), { code: "invalid_booking_link" });
});

test("Successful sync commits only after upsert, missing flags and source status", async () => {
  const client = clientFor([{ version: "1", lease_id: source.lease_id, enabled: true }]);
  await completeCalendarSync(client, source, [event]);
  assert.equal(client.calls[0].sql, "BEGIN");
  assert.equal(client.calls.at(-1).sql, "COMMIT");
  assert.ok(client.calls.some(call => /missing=true/.test(call.sql)));
  assert.ok(client.calls.every(call => !/DELETE FROM/.test(call.sql)));
});

test("Source changed during network request rolls back the stale snapshot", async () => {
  const client = clientFor([{ version: "2", lease_id: source.lease_id, enabled: true }]);
  await assert.rejects(completeCalendarSync(client, source, [event]),
    { code: "source_version_conflict" });
  assert.deepEqual(client.calls.map(call => call.sql.split(" ")[0]), ["BEGIN", "SELECT", "ROLLBACK"]);
});

test("A failed write rolls back and preserves the original failure", async () => {
  const client = clientFor([{ version: "1", lease_id: source.lease_id, enabled: true }]);
  const base = client.query.bind(client);
  client.query = async (sql, values) => {
    if (sql.startsWith("INSERT")) throw new Error("Simulated write failure");
    return base(sql, values);
  };
  await assert.rejects(completeCalendarSync(client, source, [event]),
    /Simulated write failure/);
  assert.equal(client.calls.at(-1).sql, "ROLLBACK");
});

test("Empty successful calendar flags missing events and retains history", async () => {
  const client = clientFor([{ version: "1", lease_id: source.lease_id, enabled: true }]);
  await completeCalendarSync(client, source, []);
  assert.ok(client.calls.some(call => /missing=true/.test(call.sql) && call.values[1].length === 0));
  assert.ok(client.calls.every(call => !/DELETE FROM|INSERT INTO/.test(call.sql)));
});

test("Acquiring a busy or disabled source produces no work", async () => {
  const result = await acquireCalendarSync(clientFor(), "Airbnb", "example-lease-id-123");
  assert.equal(result, null);
});

test("Updating switches can preserve the encrypted address", async () => {
  const client = clientFor();
  client.query = async (sql, values) => {
    client.calls.push({ sql, values });
    return { rowCount: 1, rows: [{ platform: "Airbnb", version: "2" }] };
  };
  await saveCalendarSource(client, { platform: "Airbnb", expectedVersion: 1,
    enabled: true, reservationsOnly: false });
  assert.equal(client.calls[0].values[1], null);
  assert.match(client.calls[0].sql, /COALESCE/);
});

test("Failed sync stores only a bounded error code and never alters events", async () => {
  const client = clientFor();
  await failCalendarSync(client, source, "sensitive provider response");
  assert.deepEqual(client.calls[0].values, ["Airbnb", source.lease_id, "sync_failed"]);
  assert.ok(!client.calls[0].sql.includes("calendar_events"));
});

test('New manual stays cannot overlap unregistered reservations on the server', async () => {
  const { validateCalendarConflicts } = await import('./calendar-repository.mjs');
  const calls = [];
  const client = { async query(sql) {
    calls.push(sql);
    return sql.includes('calendar_sources') ? { rowCount: 1, rows: [{ platform: 'Airbnb' }] } :
      { rowCount: 1, rows: [{ platform: 'Airbnb', uid: event.uid, start: event.start, end: event.end }] };
  } };
  const data = { settings: { checkin: '16:00', checkout: '12:00' }, bookings: [{ id: 99,
    platform: 'Finn.no', start: event.start, end: event.end }], privateStays: [] };
  await assert.rejects(validateCalendarConflicts(client, data, { bookings: [], privateStays: [] }),
    { code: 'calendar_overlap' });
  assert.match(calls[0], /FOR SHARE/);
  await validateCalendarConflicts(client, { ...data, bookings: [booking] }, { bookings: [], privateStays: [] });
  await validateCalendarConflicts(client, { ...data, bookings: [{ id: 99, start: event.end,
    end: '2026-12-30', checkin: '16:00', checkout: '12:00' }] }, { bookings: [], privateStays: [] });
});
