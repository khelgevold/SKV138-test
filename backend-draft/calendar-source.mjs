import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { parseCalendarFeed, CalendarImportError } from "./calendar-import.mjs";

const MAX_BYTES = 2_000_000;

export function validateCalendarSource(platform, address) {
  if (typeof address !== "string" || address.length > 4096) {
    throw new CalendarImportError("invalid_source");
  }
  let url;
  try { url = new URL(address); }
  catch { throw new CalendarImportError("invalid_source"); }
  const norwegianAirbnb = ["www.airbnb.no", "airbnb.no"].includes(url.hostname);
  const airbnb = platform === "Airbnb" &&
    (norwegianAirbnb || ["www.airbnb.com", "airbnb.com"].includes(url.hostname)) &&
    /^\/calendar\/ical\/\d+\.ics$/.test(url.pathname);
  const booking = platform === "Booking.com" &&
    url.hostname === "ical.booking.com" && url.pathname === "/v1/export";
  if (url.protocol !== "https:" || url.username || url.password || url.hash ||
      (url.port && url.port !== "443") || (!airbnb && !booking) ||
      !url.searchParams.get("t") || url.searchParams.getAll("t").length !== 1) {
    throw new CalendarImportError("invalid_source");
  }
  if (airbnb && norwegianAirbnb) url.hostname = "www.airbnb.com";
  return url.href;
}

function encryptionKey(encoded) {
  if (typeof encoded !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(encoded)) {
    throw new CalendarImportError("encryption_not_configured");
  }
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32 || key.toString("base64") !== encoded) {
    throw new CalendarImportError("encryption_not_configured");
  }
  return key;
}

export function encryptCalendarSource(address, encodedKey) {
  const key = encryptionKey(encodedKey);
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  const ciphertext = Buffer.concat([cipher.update(address, "utf8"), cipher.final()]);
  return ["v1", nonce.toString("base64"), cipher.getAuthTag().toString("base64"),
    ciphertext.toString("base64")].join(".");
}

export function decryptCalendarSource(encrypted, encodedKey) {
  const key = encryptionKey(encodedKey);
  try {
    const [version, nonce, tag, ciphertext, extra] = encrypted.split(".");
    if (version !== "v1" || extra !== undefined || !nonce || !tag || !ciphertext) {
      throw new Error("Invalid encrypted source");
    }
    const nonceBytes = Buffer.from(nonce, "base64");
    const tagBytes = Buffer.from(tag, "base64");
    if (nonceBytes.length !== 12 || tagBytes.length !== 16) throw new Error("Invalid envelope");
    const decipher = createDecipheriv("aes-256-gcm", key, nonceBytes);
    decipher.setAuthTag(tagBytes);
    return Buffer.concat([decipher.update(Buffer.from(ciphertext, "base64")),
      decipher.final()]).toString("utf8");
  } catch {
    throw new CalendarImportError("invalid_encrypted_source");
  }
}

// Redirects are refused so a supplied calendar cannot redirect the server elsewhere.
export async function readCalendarSource(source, encodedKey, fetchImpl = fetch) {
  const address = validateCalendarSource(source.platform,
    decryptCalendarSource(source.url_encrypted, encodedKey));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetchImpl(address, {
      redirect: "error",
      signal: controller.signal,
      headers: { Accept: "text/calendar" },
    });
    if (!response.ok || !response.body) throw new CalendarImportError("source_unavailable");
    const declaredLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BYTES) {
      throw new CalendarImportError("feed_too_large");
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let bytes = 0;
    let input = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BYTES) throw new CalendarImportError("feed_too_large");
        input += decoder.decode(value, { stream: true });
      }
      input += decoder.decode();
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
    return parseCalendarFeed(input, {
      platform: source.platform,
      reservationsOnly: source.reservations_only === true,
    });
  } catch (error) {
    if (error instanceof CalendarImportError) throw error;
    throw new CalendarImportError("source_unavailable");
  } finally {
    clearTimeout(timer);
  }
}
