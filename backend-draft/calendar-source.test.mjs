import test from "node:test";
import assert from "node:assert/strict";
import { encryptCalendarSource, decryptCalendarSource, validateCalendarSource,
  readCalendarSource } from "./calendar-source.mjs";

const key = Buffer.alloc(32, 7).toString("base64");
const address = "https://www.airbnb.com/calendar/ical/123.ics?t=example";

test("Source validation accepts only supported HTTPS calendar endpoints", () => {
  assert.equal(validateCalendarSource("Airbnb", address), address);
  assert.equal(validateCalendarSource("Booking.com",
    "https://ical.booking.com/v1/export?t=example"),
    "https://ical.booking.com/v1/export?t=example");
  for (const bad of [
    "http://www.airbnb.com/calendar/ical/123.ics?t=example",
    "https://www.airbnb.com.evil.example/calendar/ical/123.ics?t=example",
    "https://user@www.airbnb.com/calendar/ical/123.ics?t=example",
    "https://www.airbnb.com:444/calendar/ical/123.ics?t=example",
    "https://www.airbnb.com/calendar/ical/123.ics?t=a&t=b",
    "https://www.airbnb.com/calendar/ical/123.ics?t=example#fragment",
    "https://127.0.0.1/calendar/ical/123.ics?t=example",
  ]) {
    assert.throws(() => validateCalendarSource("Airbnb", bad), { code: "invalid_source" });
  }
});

test("Calendar URL encryption is randomized and roundtrips", () => {
  const encrypted = encryptCalendarSource(address, key);
  assert.ok(!encrypted.includes(address));
  assert.equal(decryptCalendarSource(encrypted, key), address);
  assert.notEqual(encryptCalendarSource(address, key), encrypted);
});

test("Wrong encryption key and modified ciphertext are rejected", () => {
  const encrypted = encryptCalendarSource(address, key);
  assert.throws(() => decryptCalendarSource(encrypted, Buffer.alloc(32, 8).toString("base64")),
    { code: "invalid_encrypted_source" });
  const pieces = encrypted.split(".");
  const data = Buffer.from(pieces[3], "base64");
  data[0] ^= 1;
  pieces[3] = data.toString("base64");
  assert.throws(() => decryptCalendarSource(pieces.join("."), key),
    { code: "invalid_encrypted_source" });
  assert.throws(() => encryptCalendarSource(address, "invalid"),
    { code: "encryption_not_configured" });
});

test("Fetcher disallows redirects and returns only parsed availability fields", async () => {
  const source = { platform: "Airbnb", url_encrypted: encryptCalendarSource(address, key) };
  const calendar = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", "UID:example",
    "DTSTART;VALUE=DATE:20261211", "DTEND;VALUE=DATE:20261213",
    "SUMMARY:Reserved", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const events = await readCalendarSource(source, key, async (url, options) => {
    assert.equal(url, address);
    assert.equal(options.redirect, "error");
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(calendar, { headers: { "content-type": "text/calendar" } });
  });
  assert.equal(events[0].kind, "reservation");
});

test("Fetcher converts provider failures to bounded errors", async () => {
  const source = { platform: "Airbnb", url_encrypted: encryptCalendarSource(address, key) };
  await assert.rejects(readCalendarSource(source, key, async () => {
    throw new Error("Private address in upstream exception");
  }), { code: "source_unavailable" });
  await assert.rejects(readCalendarSource(source, key, async () => new Response("error",
    { status: 500 })), { code: "source_unavailable" });
  await assert.rejects(readCalendarSource(source, key, async () =>
    new Response("oversized", { headers: { "content-length": "2000001" } })),
    { code: "feed_too_large" });
});
