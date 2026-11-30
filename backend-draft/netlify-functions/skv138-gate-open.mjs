import { randomUUID, timingSafeEqual } from 'node:crypto';
import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';

const response = (statusCode, data) => ({ statusCode, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}, body: JSON.stringify(data) });
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const tokenPattern = /^[0-9a-f]{64}$/i;
function webhook() {
  const url = new URL(process.env.SKV138_GATE_OPEN_WEBHOOK_URL);
  if (url.origin !== 'https://trigger.macrodroid.com' || !/^\/[0-9a-f-]{36}\/skv138-open-[a-z0-9_-]+$/i.test(url.pathname) || url.username || url.password || url.search || url.hash) throw new Error('Invalid webhook');
  if (!tokenPattern.test(process.env.SKV138_GATE_OPEN_ACK_TOKEN || '')) throw new Error('Missing acknowledgment token');
  return url;
}
export async function handler(event) {
  if (!['GET','POST'].includes(event.httpMethod)) return response(405,{error:'method_not_allowed'});
  let body;
  if (event.httpMethod === 'POST') {
    if (event.isBase64Encoded || typeof event.body !== 'string' || event.body.length > 512) return response(400,{error:'invalid_request'});
    try { body = JSON.parse(event.body); } catch { return response(400,{error:'invalid_request'}); }
    if (!body || !['start','ack','claim'].includes(body.action)) return response(400,{error:'invalid_request'});
  }
  let client;
  let stage='configuration';
  try {
    if (['ack','claim'].includes(body?.action)) {
      const expected = process.env.SKV138_GATE_OPEN_ACK_TOKEN || '';
      const token = /^Bearer ([0-9a-f]{64})$/i.exec(event.headers?.authorization || event.headers?.Authorization || '')?.[1];
      if (!tokenPattern.test(expected) || !token || !timingSafeEqual(Buffer.from(token,'hex'),Buffer.from(expected,'hex'))) return response(401,{error:'authentication_required'});
      if (typeof body.requestId !== 'string' || !uuid.test(body.requestId) || (body.action === 'ack' && !['call_started','failed'].includes(body.status))) return response(400,{error:'invalid_ack'});
      stage='ack_database';
      client = await configuredDatabasePool().connect();
      if (body.action === 'claim') {
        stage='claim_database';
        const claim=await client.query("SELECT public.skv_gate_claim_open($1) AS accepted",[body.requestId]);
        return claim.rows[0].accepted ? response(200,{approved:true}) : response(409,{approved:false});
      }
      const result = await client.query("UPDATE public.skv_gate_open_requests SET status=$2,confirmed_at=clock_timestamp() WHERE request_id=$1 AND claimed_at IS NOT NULL AND status IN ('requested','unconfirmed') AND requested_at>now()-interval '5 minutes' RETURNING request_id",[body.requestId,body.status]);
      return result.rowCount ? response(200,{received:true}) : response(404,{error:'request_not_pending'});
    }
    const {issuer} = configuration();
    stage='authentication';
    let user;
    try { user = await authenticatedUser(event,issuer); } catch { return response(401,{error:'authentication_required'}); }
    if (!user) return response(401,{error:'authentication_required'});
    if (user !== process.env.SKV138_PUSH_OWNER_USER_ID) { console.warn('gate-open: owner_required'); return response(403,{error:'owner_required'}); }
    if (event.httpMethod === 'POST' && (event.headers?.origin || event.headers?.Origin) !== process.env.SKV138_APP_ORIGIN) { const origin = event.headers?.origin || event.headers?.Origin; console.warn('gate-open: origin_denied', { actualOrigin: (() => { try { const u = new URL(origin); return ['https:','http:'].includes(u.protocol) ? u.origin : 'non-http'; } catch { return 'invalid-or-missing'; } })(), originType: !origin ? 'missing' : origin === 'null' ? 'opaque' : 'different', fetchSite: ['same-origin','same-site','cross-site','none'].includes(event.headers?.['sec-fetch-site']) ? event.headers['sec-fetch-site'] : 'unknown' }); return response(403,{error:'origin_denied'}); }
    client = await configuredDatabasePool().connect();
    stage='access_check';
    if (!await permitted(client,user)) return response(403,{error:'access_denied'});
    if (event.httpMethod === 'GET') {
      stage='log_query';
      const log = await client.query("SELECT request_id,requested_at,source,CASE WHEN status='requested' AND requested_at<now()-interval '30 seconds' THEN 'unconfirmed' ELSE status END AS status,confirmed_at,claimed_at FROM public.skv_gate_open_requests ORDER BY requested_at DESC LIMIT 100");
      stage='count_query';
      const count = await client.query("SELECT count(*)::int AS total FROM public.skv_gate_open_requests WHERE requested_at >= date_trunc('day',now() AT TIME ZONE 'Europe/Oslo') AT TIME ZONE 'Europe/Oslo'");
      let configured = false; try { webhook(); configured=true; } catch {}
      return response(200,{requests:log.rows,today:count.rows[0].total,configured});
    }
    let url;
    try { url=webhook(); } catch { return response(503,{error:'open_webhook_not_configured'}); }
    const requestId=randomUUID();
    const reservation=await client.query("SELECT public.skv_gate_reserve_open($1,'admin') AS accepted",[requestId]);
    if (!reservation.rows[0].accepted) return response(429,{error:'open_recently_requested'});
    url.searchParams.set('request_id',requestId);
    let sent=false;
    try {
      const result=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(8000)});
      sent=result.ok;
      await result.body?.cancel().catch(()=>{});
    } catch {}
    if (!sent) {
      await client.query("UPDATE public.skv_gate_open_requests SET status='unconfirmed' WHERE request_id=$1 AND status='requested'",[requestId]);
    }
    return response(202,{requestId,status:sent?'requested':'unconfirmed'});
  } catch (error) {
    const code = /^[0-9A-Z]{5}$/.test(error?.code || '') ? error.code : 'OTHER';
    console.error('gate-open failure', {stage, code});
    return response(503,{error:'gate_service_unavailable'});
  } finally { client?.release(); }
}
