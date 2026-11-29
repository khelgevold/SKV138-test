import { createHmac, timingSafeEqual } from 'node:crypto';

export function calendarExportToken(secret, target) {
  if (typeof secret !== 'string' || secret.length < 32 ||
      !['Airbnb', 'Booking.com'].includes(target)) return null;
  return createHmac('sha256', secret).update('SKV138 availability ' + target).digest('hex');
}

export function calendarExportAuthorized(secret, target, token) {
  const expected = calendarExportToken(secret, target);
  if (!expected || typeof token !== 'string') return false;
  const a = Buffer.from(expected), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
