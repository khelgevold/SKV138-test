import {createHmac, timingSafeEqual} from 'node:crypto';

const bookingId = /^[1-9]\d{0,15}$/;
const day = /^\d{4}-\d{2}-\d{2}$/;
const time = /^([01]\d|2[0-3]):[0-5]\d$/;
const wallClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Europe/Oslo', year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});

export function guestToken(id, secret) {
  id = String(id);
  if (!bookingId.test(id) || typeof secret !== 'string' || secret.length < 32) return '';
  const signature = createHmac('sha256', secret).update('skv138-guest:v1:' + id).digest('base64url');
  return id + '.' + signature;
}

export function guestTokenBooking(token, secret) {
  if (typeof token !== 'string' || !/^[1-9]\d{0,15}\.[\w-]{43}$/.test(token)) return null;
  const [id] = token.split('.');
  const expected = guestToken(id, secret);
  return expected && timingSafeEqual(Buffer.from(token), Buffer.from(expected)) ? id : null;
}

function localMinute(date, clock) {
  if (!day.test(date) || !time.test(clock)) return NaN;
  return Date.parse(date + 'T' + clock + 'Z');
}

export function guestPhase(booking, now = new Date()) {
  const local = wallClock.format(now).replace(' ', 'T');
  const current = Date.parse(local + 'Z');
  const start = localMinute(booking.start, booking.checkin);
  const end = localMinute(booking.end, booking.checkout);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 'expired';
  const keep = 30 * 24 * 60 * 60 * 1000;
  if (booking.cancelled) {
    const cancelled = localMinute(booking.cancelDate, '00:00');
    return Number.isFinite(cancelled) && current < cancelled + keep ? 'cancelled' : 'expired';
  }
  if (current >= end + keep) return 'expired';
  if (current >= end) return 'after';
  if (current < start) return 'before';
  return local.slice(0, 10) === booking.end ? 'departure' : 'during';
}

export function guestPortalData(state, id, now) {
  const booking = state.bookings?.find(item => String(item.id) === id);
  if (!booking) return null;
  const phase = guestPhase(booking, now);
  if (phase === 'expired') return {phase};
  const guestLanguage = ['nb','en','de','da','fr','nl'].includes(booking.guestLanguage) ? booking.guestLanguage : '';
  if (phase === 'after' || phase === 'cancelled') return {phase, guestLanguage};

  const {start, end, checkin, checkout} = booking;
  const extras = {stamp:Boolean(booking.stamp), linen:Boolean(booking.linen), charger:Boolean(booking.charger)};
  const sections = Array.isArray(state.settings?.guestGuideSections)
    ? state.settings.guestGuideSections.filter(section => section && !section.hidden &&
        (section.id !== 'wifi' || phase !== 'before') &&
        (section.category !== 'extras' || (Object.hasOwn(extras, section.id) && extras[section.id])))
    : undefined;
  const ids = new Set((sections || []).map(section => section.id));
  const translations = Object.fromEntries(['en','de','da','fr','nl'].map(language => [
    language, Object.fromEntries(Object.entries(state.settings?.guestGuideTranslations?.[language] || {})
      .filter(([id]) => ids.has(id)))
  ]));
  return {phase, guestLanguage, booking:{start,end,checkin,checkout,...extras}, sections, translations};
}
