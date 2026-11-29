import { scheduledCalendarSync } from '../calendar-sync.mjs';
export const config = { schedule: '37 * * * *' };
export default async function handler() { await scheduledCalendarSync('Booking.com'); }
