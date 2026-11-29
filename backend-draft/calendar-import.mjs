// Calendar input is untrusted. Only the fields needed for availability are retained.
const PLATFORMS = new Set(["Airbnb", "Booking.com"]);
const MAX_FEED_LENGTH = 2_000_000;
const MAX_EVENTS = 5000;

export class CalendarImportError extends Error {
  constructor(code) {
    super(code);
    this.name = "CalendarImportError";
    this.code = code;
  }
}

function fail(code) {
  throw new CalendarImportError(code);
}

function textValue(value) {
  return value.replace(/\\([nN,;\\])/g, (_, character) =>
    character.toLowerCase() === "n" ? "\n" : character);
}

function calendarDay(property) {
  if (!property || !property.parameters.includes("VALUE=DATE") ||
      !/^\d{8}$/.test(property.value)) fail("unsupported_date");
  const raw = property.value;
  const year = Number(raw.slice(0, 4));
  const month = Number(raw.slice(4, 6));
  const day = Number(raw.slice(6, 8));
  if (year < 1900 || year > 9999) fail("invalid_date");
  const value = new Date(Date.UTC(year, month - 1, day));
  if (value.getUTCFullYear() !== year || value.getUTCMonth() !== month - 1 ||
      value.getUTCDate() !== day) fail("invalid_date");
  return raw.slice(0, 4) + "-" + raw.slice(4, 6) + "-" + raw.slice(6);
}

function classify(platform, summary, reservationsOnly) {
  if (platform === "Airbnb" && summary === "Reserved") return "reservation";
  if (platform === "Airbnb" && summary === "Airbnb (Not available)") return "block";
  if (platform === "Booking.com" && summary === "CLOSED - Not available") {
    return reservationsOnly ? "reservation" : "review";
  }
  return "review";
}

// DTEND is the exclusive checkout day. DESCRIPTION and ORGANIZER are discarded.
export function parseCalendarFeed(input, { platform, reservationsOnly = false } = {}) {
  if (!PLATFORMS.has(platform)) fail("unsupported_platform");
  if (typeof reservationsOnly !== "boolean") fail("invalid_options");
  if (typeof input !== "string" || input.length > MAX_FEED_LENGTH) fail("invalid_feed");
  const normalized = input.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (normalized.includes("\r")) fail("invalid_lines");
  const lines = normalized.replace(/\n[ \t]/g, "").split("\n");
  const events = [];
  const identities = new Map();
  const stack = [];
  let properties = null;
  let seenCalendar = false;
  let calendarEnded = false;
  let eventCount = 0;

  for (const line of lines) {
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon < 1) fail("invalid_property");
    const nameParts = line.slice(0, colon).split(";");
    const name = nameParts[0].toUpperCase();
    const value = line.slice(colon + 1);
    const parameters = nameParts.slice(1).map(part => part.toUpperCase());

    if (name === "BEGIN") {
      const component = value.toUpperCase();
      if (stack.length === 0) {
        if (component !== "VCALENDAR" || seenCalendar || calendarEnded) fail("invalid_structure");
        seenCalendar = true;
      } else if (component === "VCALENDAR") {
        fail("invalid_structure");
      }
      if (component === "VEVENT") {
        if (stack.length !== 1 || stack[0] !== "VCALENDAR") fail("invalid_structure");
        if (++eventCount > MAX_EVENTS) fail("too_many_events");
        properties = new Map();
      }
      stack.push(component);
      continue;
    }

    if (name === "END") {
      const component = value.toUpperCase();
      if (stack.pop() !== component) fail("invalid_structure");
      if (component === "VEVENT") {
        const uid = textValue(properties.get("UID")?.value || "").trim();
        if (!uid || uid.length > 1024) fail("invalid_uid");
        if (["RRULE", "RDATE", "EXDATE", "RECURRENCE-ID"].some(key => properties.has(key))) {
          fail("unsupported_recurrence");
        }
        const start = calendarDay(properties.get("DTSTART"));
        const end = calendarDay(properties.get("DTEND"));
        if (end <= start) fail("invalid_period");
        const summary = textValue(properties.get("SUMMARY")?.value || "").trim();
        const cancelled = properties.get("STATUS")?.value.toUpperCase() === "CANCELLED";
        const kind = cancelled ? "cancelled" : classify(platform, summary, reservationsOnly);
        const event = { uid, platform, start, end, kind };
        const previous = identities.get(uid);
        if (previous && JSON.stringify(previous) !== JSON.stringify(event)) fail("conflicting_uid");
        if (!previous) {
          identities.set(uid, event);
          events.push(event);
        }
        properties = null;
      }
      if (component === "VCALENDAR") calendarEnded = true;
      continue;
    }

    if (stack.length === 0) fail("invalid_structure");
    if (stack[stack.length - 1] !== "VEVENT") continue;
    if (!["UID", "DTSTART", "DTEND", "SUMMARY", "STATUS",
      "RRULE", "RDATE", "EXDATE", "RECURRENCE-ID"].includes(name)) continue;
    if (properties.has(name)) fail("duplicate_property");
    properties.set(name, { value, parameters });
  }

  if (!seenCalendar || !calendarEnded || stack.length) fail("incomplete_feed");
  return events;
}

// Preview never mutates or merges a booking. Matching dates are suggestions only.
export function previewCalendarImport(events, bookings = []) {
  if (!Array.isArray(events) || !Array.isArray(bookings)) fail("invalid_preview");
  return events.map(event => {
    const linked = bookings.filter(booking =>
      booking.calendarImport?.platform === event.platform &&
      booking.calendarImport?.uid === event.uid);
    if (linked.length > 1) fail("duplicate_booking_link");
    if (linked.length === 1) {
      const booking = linked[0];
      return {
        event,
        action: event.kind === "cancelled" ? "review_cancellation" :
          booking.start === event.start && booking.end === event.end ? "linked" : "review_dates",
        bookingId: booking.id,
      };
    }
    if (event.kind !== "reservation") return { event, action: "review" };
    const matches = bookings.filter(booking =>
      !booking.cancelled && booking.platform === event.platform &&
      booking.start === event.start && booking.end === event.end);
    return {
      event,
      action: matches.length ? "review_match" : "new_draft",
      candidates: matches.map(booking => booking.id),
    };
  });
}
