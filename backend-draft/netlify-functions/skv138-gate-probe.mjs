import { createHash, randomBytes } from 'node:crypto';
import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';

const tokenPattern = /^[0-9a-f]{64}$/;
const hash = value => createHash('sha256').update(value).digest('hex');
const response = (statusCode, data) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  body: JSON.stringify(data),
});

function testWebhook() {
  const url = new URL(process.env.SKV138_GATE_TEST_WEBHOOK_URL);
  const testPath = /^\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/skv138-test-[a-z0-9_-]+$/i;
  if (url.origin !== 'https://trigger.macrodroid.com' || !testPath.test(url.pathname) ||
      url.username || url.password || url.search || url.hash) {
    throw new Error('Invalid test webhook');
  }
  return url;
}

export async function handler(event) {
  if (!['GET', 'POST'].includes(event.httpMethod)) return response(405, { error: 'method_not_allowed' });
  let body;
  if (event.httpMethod === 'POST') {
    if (typeof event.body !== 'string' || event.body.length > 512) return response(400, { error: 'invalid_request' });
    try { body = JSON.parse(event.body); } catch { return response(400, { error: 'invalid_request' }); }
    if (!body || !['start', 'ack'].includes(body.action)) return response(400, { error: 'invalid_request' });
  }

  let client;
  try {
    if (body?.action === 'ack') {
      if (typeof body.testId !== 'string' || !tokenPattern.test(body.testId)) {
        return response(400, { error: 'invalid_test_id' });
      }
      client = await configuredDatabasePool().connect();
      const result = await client.query(
        'UPDATE public.skv138_gate_probe SET received_at=now() WHERE singleton=true ' +
        'AND challenge_hash=$1 AND expires_at>now() AND received_at IS NULL RETURNING received_at',
        [hash(body.testId)],
      );
      return result.rowCount ? response(200, { received: true }) : response(404, { error: 'test_not_pending' });
    }

    const { issuer } = configuration();
    let user;
    try { user = await authenticatedUser(event, issuer); }
    catch { return response(401, { error: 'authentication_required' }); }
    if (!user) return response(401, { error: 'authentication_required' });
    if (user !== process.env.SKV138_PUSH_OWNER_USER_ID) return response(403, { error: 'owner_required' });
    if (event.httpMethod === 'POST' && (event.headers.origin || event.headers.Origin) !== process.env.SKV138_APP_ORIGIN) {
      { const origin = event.headers?.origin || event.headers?.Origin; console.warn('gate-probe: origin_denied', { originType: !origin ? 'missing' : origin === 'null' ? 'opaque' : 'different', fetchSite: ['same-origin','same-site','cross-site','none'].includes(event.headers?.['sec-fetch-site']) ? event.headers['sec-fetch-site'] : 'unknown' }); return response(403,{error:'origin_denied'}); }
    }
    client = await configuredDatabasePool().connect();
    if (!await permitted(client, user)) return response(403, { error: 'access_denied' });

    if (event.httpMethod === 'GET') {
      const result = await client.query(
        'SELECT started_at, expires_at, received_at FROM public.skv138_gate_probe WHERE singleton=true',
      );
      return response(200, { test: result.rows[0] ?? null });
    }

    let url;
    try { url = testWebhook(); }
    catch { return response(503, { error: 'test_webhook_not_configured' }); }
    const testId = randomBytes(32).toString('hex');
    const challenge = hash(testId);
    const result = await client.query(
      "INSERT INTO public.skv138_gate_probe AS probe(singleton,challenge_hash,expires_at) " +
      "VALUES(true,$1,now()+interval '5 minutes') ON CONFLICT(singleton) DO UPDATE " +
      "SET challenge_hash=EXCLUDED.challenge_hash,started_at=now(),expires_at=EXCLUDED.expires_at,received_at=NULL " +
      "WHERE probe.started_at<=now()-interval '30 seconds' RETURNING started_at,expires_at",
      [challenge],
    );
    if (!result.rowCount) return response(429, { error: 'test_recently_started' });
    client.release();
    client = undefined;

    url.searchParams.set('test_id', testId);
    try {
      const sent = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      await sent.body?.cancel().catch(() => {});
      if (!sent.ok) return response(502, { error: 'test_trigger_unconfirmed' });
    } catch {
      return response(502, { error: 'test_trigger_unconfirmed' });
    }
    return response(202, { test: result.rows[0] });
  } catch {
    return response(503, { error: 'test_service_unavailable' });
  } finally {
    client?.release();
  }
}
