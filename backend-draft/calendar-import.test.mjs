import test from "node:test";
import assert from "node:assert/strict";
import { parseCalendarFeed, previewCalendarImport } from "./calendar-import.mjs";

const airbnb = { platform: "Airbnb" };
const booking = { platform: "Booking.com", reservationsOnly: true };
const event = (uid, start, end, summary, extra = "") =>
  ["BEGIN:VEVENT", "UID:" + uid, "DTSTART;VALUE=DATE:" + start,
    "DTEND;VALUE=DATE:" + end, "SUMMARY:" + summary,
    ...(extra ? [extra] : []), "END:VEVENT"].join("\r\n");
const feed = (...events) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", ...events, "END:VCALENDAR", ""].join("\r\n");
const reservation = () => event("example-1", "20261223", "20261226", "Reserved");

test("Airbnb reservation preserves the exclusive checkout date and drops private description", () => {
  const result = parseCalendarFeed(feed(event("example-1", "20261223", "20261226",
    "Reserved", "DESCRIPTION:private details")), airbnb);
  assert.deepEqual(result, [{
    uid: "example-1", platform: "Airbnb", start: "2026-12-23",
    end: "2026-12-26", kind: "reservation",
  }]);
});

test("Airbnb imported block stays a block", () => {
  assert.equal(parseCalendarFeed(feed(event("block-1", "20261226", "20261229",
    "Airbnb (Not available)")), airbnb)[0].kind, "block");
});

test("Booking requires explicit reservations-only configuration", () => {
  const input = feed(event("booking-1", "20261223", "20261226", "CLOSED - Not available"));
  assert.equal(parseCalendarFeed(input, { platform: "Booking.com" })[0].kind, "review");
  assert.equal(parseCalendarFeed(input, booking)[0].kind, "reservation");
});

test("Unknown summary requires review even with reservations-only enabled", () => {
  assert.equal(parseCalendarFeed(feed(event("other-1", "20261223", "20261226",
    "Unknown")), booking)[0].kind, "review");
});

test("Identical repeated UID appears once", () => {
  assert.equal(parseCalendarFeed(feed(reservation(), reservation()), airbnb).length, 1);
});

test("Conflicting repeated UID rejects the entire snapshot", () => {
  assert.throws(() => parseCalendarFeed(feed(reservation(),
    event("example-1", "20261223", "20261227", "Reserved")), airbnb),
    { code: "conflicting_uid" });
});

test("Folded lines and LF endings are supported", () => {
  const input = feed(reservation()).replace("SUMMARY:Reserved", "SUMMARY:Res\r\n erved");
  assert.equal(parseCalendarFeed(input.replaceAll("\r\n", "\n"), airbnb)[0].kind, "reservation");
});

test("Invalid dates and zero or negative periods are rejected", () => {
  for (const [start, end] of [["20260230", "20260302"], ["20261226", "20261226"],
    ["20261227", "20261226"]]) {
    assert.throws(() => parseCalendarFeed(feed(event("bad", start, end, "Reserved")), airbnb));
  }
});

test("Leap day and year boundary are preserved", () => {
  assert.equal(parseCalendarFeed(feed(event("leap", "20280229", "20280301",
    "Reserved")), airbnb)[0].start, "2028-02-29");
  assert.equal(parseCalendarFeed(feed(event("year", "20261230", "20270102",
    "Reserved")), airbnb)[0].end, "2027-01-02");
});

test("Timed and recurring events fail explicitly", () => {
  assert.throws(() => parseCalendarFeed(feed(reservation()).replace(
    "DTSTART;VALUE=DATE:20261223", "DTSTART:20261223T150000Z"), airbnb),
    { code: "unsupported_date" });
  assert.throws(() => parseCalendarFeed(feed(event("repeat", "20261223", "20261226",
    "Reserved", "RRULE:FREQ=YEARLY")), airbnb), { code: "unsupported_recurrence" });
});

test("Truncated calendar and repeated critical fields are rejected", () => {
  assert.throws(() => parseCalendarFeed(feed(reservation()).replace("END:VCALENDAR", ""), airbnb),
    { code: "incomplete_feed" });
  assert.throws(() => parseCalendarFeed(feed(reservation().replace("UID:example-1",
    "UID:example-1\r\nUID:example-2")), airbnb), { code: "duplicate_property" });
});

test("Wrong platform, HTML response and oversized data are rejected", () => {
  assert.throws(() => parseCalendarFeed(feed(reservation()), { platform: "unknown" }),
    { code: "unsupported_platform" });
  assert.throws(() => parseCalendarFeed("<html>Error</html>", airbnb));
  assert.throws(() => parseCalendarFeed("x".repeat(2_000_001), airbnb),
    { code: "invalid_feed" });
});

test("Cancellation is preserved for review", () => {
  const input = feed(event("cancel", "20261223", "20261226", "Reserved", "STATUS:CANCELLED"));
  assert.equal(parseCalendarFeed(input, airbnb)[0].kind, "cancelled");
});

test("New reservation becomes a draft candidate and blocks require review", () => {
  const events = parseCalendarFeed(feed(reservation(),
    event("block", "20261226", "20261229", "Airbnb (Not available)")), airbnb);
  assert.deepEqual(previewCalendarImport(events).map(item => item.action), ["new_draft", "review"]);
});

test("Matching manual booking is suggested without mutating existing data", () => {
  const bookings = [{ id: "existing", platform: "Airbnb", start: "2026-12-23",
    end: "2026-12-26", name: "Example", gross: 12000 }];
  const before = JSON.stringify(bookings);
  const result = previewCalendarImport(parseCalendarFeed(feed(reservation()), airbnb), bookings);
  assert.equal(result[0].action, "review_match");
  assert.deepEqual(result[0].candidates, ["existing"]);
  assert.equal(JSON.stringify(bookings), before);
});

test("Linked booking retains identity and changed dates require review", () => {
  const events = parseCalendarFeed(feed(reservation()), airbnb);
  const linked = { id: "existing", platform: "Airbnb", start: "2026-12-23",
    end: "2026-12-26", calendarImport: { platform: "Airbnb", uid: "example-1" } };
  assert.equal(previewCalendarImport(events, [linked])[0].action, "linked");
  assert.equal(previewCalendarImport(events, [{ ...linked, end: "2026-12-27" }])[0].action,
    "review_dates");
  assert.throws(() => previewCalendarImport(events, [linked, { ...linked, id: "duplicate" }]),
    { code: "duplicate_booking_link" });
});

test("UID matching is scoped to the source platform", () => {
  const existing = { id: "other", platform: "Booking.com", start: "2026-12-23",
    end: "2026-12-26", calendarImport: { platform: "Booking.com", uid: "example-1" } };
  assert.equal(previewCalendarImport(parseCalendarFeed(feed(reservation()), airbnb),
    [existing])[0].action, "new_draft");
});
