import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';

const pattern = /^[a-f0-9]{64}$/;
const hash = value => createHash('sha256').update(value).digest('hex');
const reply = (statusCode, data) => ({statusCode, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},body:JSON.stringify(data)});
const approved = locked => ({statusCode:200,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'},body:locked?'approved_lock':'approved_unlock'});
function authorizedDevice(event) {
  const expected=process.env.SKV138_DOOR_COMMAND_TOKEN || '';
  const token=/^Bearer ([a-f0-9]{64})$/.exec(event.headers?.authorization || event.headers?.Authorization || '')?.[1];
  return pattern.test(expected) && !!token && timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(token,'hex'));
}
function webhook() {
  const url=new URL(process.env.SKV138_DOOR_COMMAND_WEBHOOK_URL);
  if(url.origin!=='https://webhook.homey.app'||!/^\/[a-f0-9]{24}\/skv138-door-command$/i.test(url.pathname)||url.username||url.password||url.search||url.hash) throw new Error('Invalid webhook');
  if(!pattern.test(process.env.SKV138_DOOR_COMMAND_TOKEN||'')) throw new Error('Missing device token');
  return url;
}
export async function handler(event) {
  if(!['GET','POST'].includes(event.httpMethod)) return reply(405,{error:'method_not_allowed'});
  let body;
  if(event.httpMethod==='POST'){
    if(event.isBase64Encoded||typeof event.body!=='string'||event.body.length>512) return reply(400,{error:'invalid_request'});
    try{body=JSON.parse(event.body)}catch{return reply(400,{error:'invalid_request'})}
    if(!body||!['start','claim','ack'].includes(body.action)) return reply(400,{error:'invalid_request'});
  }
  let client;
  try {
    if(['claim','ack'].includes(body?.action)){
      if(!authorizedDevice(event)) return reply(401,{error:'authentication_required'});
      if(typeof body.requestId!=='string'||!pattern.test(body.requestId)) return reply(400,{error:'invalid_request'});
      client=await configuredDatabasePool().connect();
      if(body.action==='claim'){
        if(process.env.SKV138_DOOR_COMMAND_ENABLED!=='true')return reply(503,{error:'physical_control_disabled'});
        const result=await client.query("UPDATE public.skv138_door_commands SET claimed_at=clock_timestamp() WHERE request_hash=$1 AND claimed_at IS NULL AND expires_at>clock_timestamp() AND outcome IN ('pending','unconfirmed') AND EXISTS (SELECT 1 FROM public.skv138_door_status s WHERE s.singleton=true AND s.received_at>clock_timestamp()-interval '10 minutes' AND s.locked<>skv138_door_commands.desired_locked) RETURNING desired_locked",[hash(body.requestId)]);
        return result.rowCount===1?approved(result.rows[0].desired_locked):reply(409,{error:'not_approved'});
      }
      if(!['reported','failed'].includes(body.outcome)) return reply(400,{error:'invalid_outcome'});
      const result=await client.query("UPDATE public.skv138_door_commands SET confirmed_at=clock_timestamp(),outcome=$2 WHERE request_hash=$1 AND claimed_at IS NOT NULL AND claimed_at>clock_timestamp()-interval '2 minutes' RETURNING request_hash",[hash(body.requestId),body.outcome]);
      return result.rowCount===1?reply(200,{received:true}):reply(409,{error:'not_pending'});
    }
    const {issuer}=configuration();
    let user;
    try{user=await authenticatedUser(event,issuer)}catch{return reply(401,{error:'authentication_required'})}
    if(!user)return reply(401,{error:'authentication_required'});
    if(user!==process.env.SKV138_PUSH_OWNER_USER_ID)return reply(403,{error:'owner_required'});
    if(event.httpMethod==='POST'&&(!process.env.SKV138_APP_ORIGIN||(event.headers?.origin||event.headers?.Origin)!==process.env.SKV138_APP_ORIGIN))return reply(403,{error:'origin_denied'});
    client=await configuredDatabasePool().connect();
    if(!await permitted(client,user))return reply(403,{error:'access_denied'});
    if(event.httpMethod==='GET'){
      const result=await client.query("SELECT c.desired_locked,c.requested_at,c.expires_at,c.claimed_at,c.confirmed_at,CASE WHEN c.outcome='failed' THEN 'failed' WHEN c.claimed_at IS NOT NULL AND EXISTS (SELECT 1 FROM public.skv138_door_events e WHERE e.locked=c.desired_locked AND e.received_at>=c.claimed_at AND e.received_at<=c.requested_at+interval '2 minutes') THEN 'status_confirmed' WHEN c.requested_at<now()-interval '2 minutes' OR (c.claimed_at IS NULL AND c.expires_at<now()) THEN 'unconfirmed' ELSE c.outcome END AS outcome FROM public.skv138_door_commands c ORDER BY c.requested_at DESC LIMIT 100");
      return reply(200,{commands:result.rows});
    }
    if(process.env.SKV138_DOOR_COMMAND_ENABLED!=='true')return reply(503,{error:'physical_control_disabled'});
    if(typeof body.locked!=='boolean')return reply(400,{error:'invalid_desired_status'});
    let url;try{url=webhook()}catch{return reply(503,{error:'command_not_configured'})}
    const requestId=randomBytes(32).toString('hex');
    await client.query('BEGIN');
    try{
      await client.query('SELECT pg_advisory_xact_lock(138,20261208)');
      const recent=await client.query("SELECT 1 FROM public.skv138_door_commands WHERE requested_at>clock_timestamp()-interval '30 seconds' OR (claimed_at IS NOT NULL AND confirmed_at IS NULL AND claimed_at>clock_timestamp()-interval '2 minutes') LIMIT 1");
      if(recent.rowCount){await client.query('ROLLBACK');return reply(429,{error:'command_recently_requested'})}
      const status=await client.query("SELECT locked FROM public.skv138_door_status WHERE singleton=true AND received_at>clock_timestamp()-interval '10 minutes'");
      if(!status.rowCount||status.rows[0].locked===body.locked){await client.query('ROLLBACK');return reply(409,{error:'status_unknown_or_already_desired'})}
      await client.query("INSERT INTO public.skv138_door_commands(request_hash,desired_locked,expires_at) VALUES($1,$2,clock_timestamp()+interval '20 seconds')",[hash(requestId),body.locked]);
      await client.query('COMMIT');
    }catch(e){await client.query('ROLLBACK');throw e}
    client.release();client=undefined;
    url.searchParams.set('tag',requestId);
    let sent=false;
    try{const result=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(8000)});sent=result.ok;await result.body?.cancel().catch(()=>{})}catch{}
    return reply(202,{status:sent?'requested':'unconfirmed'});
  }catch{return reply(503,{error:'door_command_unavailable'})}finally{client?.release()}
}
