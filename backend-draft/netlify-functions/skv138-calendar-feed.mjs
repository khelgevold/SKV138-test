import { handler as availability } from './skv138-availability.mjs';

export const config = { path: '/kalender/:platform/:token/tilgjengelighet.ics' };

export default async function calendarFeed(request, context) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    });
  }
  const { platform, token } = context.params;
  const target = platform === 'airbnb' ? 'Airbnb' : platform === 'booking' ? 'Booking.com' : null;
  if (!target) return new Response(request.method === 'HEAD' ? null : 'Not found', { status: 404 });
  const result = await availability({ httpMethod: 'GET', queryStringParameters: { target, token } });
  return new Response(request.method === 'HEAD' ? null : result.body, {
    status: result.statusCode,
    headers: result.headers,
  });
}
