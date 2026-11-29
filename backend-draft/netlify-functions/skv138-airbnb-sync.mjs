import { scheduledCalendarSync } from '../calendar-sync.mjs';
export const config = { schedule: '7 * * * *' };
export default async function handler() { await scheduledCalendarSync('Airbnb'); }
