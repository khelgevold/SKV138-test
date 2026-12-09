import { timingSafeEqual } from 'node:crypto';
import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';
const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},body:JSON.stringify(data)});
export async function handler(event) {
 let client;
 const isReport=event.httpMethod==='POST';
 const audit=(stage,details={})=>console.info('door-status-report',JSON.stringify({stage,...details}));
 const invalid=()=>{audit('invalid_payload');return reply(400,{error:'invalid_status'})};
 try {
  if(event.httpMethod==='POST'){
   audit('received');
   const expected=process.env.SKV138_DOOR_STATUS_TOKEN || '';
   const header=event.headers?.authorization || event.headers?.Authorization || '';
   const token=/^Bearer ([a-f0-9]{64})$/i.exec(header)?.[1];
   const reason=!expected?'config_missing':!/^[a-f0-9]{64}$/i.test(expected)?'config_invalid':!header?'header_missing':!token?'header_format':!timingSafeEqual(Buffer.from(token,'hex'),Buffer.from(expected,'hex'))?'token_mismatch':null;
   if(reason){
    console.warn('skv138-door-status authentication rejected:',reason);
    return reply(401,{error:'authentication_required'});
   }
   if(event.isBase64Encoded||typeof event.body!=='string'||event.body.length>512) return invalid();
   let body;try{body=JSON.parse(event.body)}catch{return reply(400,{error:'invalid_status'})}
   if(!body||typeof body!=='object'||Array.isArray(body))return invalid();
   const raw=typeof body.locked==='string'?body.locked.trim().toLowerCase():body.locked;
   const locked=[true,'true','ja','yes'].includes(raw)?true:[false,'false','nei','no'].includes(raw)?false:null;
   const battery=body.batteryPercent??null;
   if(locked===null||(battery!==null&&(!Number.isInteger(battery)||battery<0||battery>100)))return invalid();
   client=await configuredDatabasePool().connect();
   await client.query('BEGIN');
   try{
    await client.query('SELECT pg_advisory_xact_lock(138, 20261205)');
    const previous=await client.query('SELECT locked FROM public.skv138_door_status WHERE singleton=true');
    await client.query('INSERT INTO public.skv138_door_status(singleton,locked,battery_percent) VALUES(true,$1,$2) ON CONFLICT(singleton) DO UPDATE SET locked=EXCLUDED.locked,battery_percent=EXCLUDED.battery_percent,received_at=clock_timestamp()',[locked,battery]);
    const prior=previous.rows[0]?.locked??null;
    const changed=prior!==null&&prior!==locked;
    if(changed)await client.query('INSERT INTO public.skv138_door_events(locked) VALUES($1)',[locked]);
    await client.query('COMMIT');
    audit('committed',{locked,previous:prior,eventInserted:changed});
   }catch(e){await client.query('ROLLBACK');throw e}
   return reply(200,{received:true});
  }
  if(event.httpMethod!=='GET')return reply(405,{error:'method_not_allowed'});
  const {issuer}=configuration();
  let user;try{user=await authenticatedUser(event,issuer)}catch{return reply(401,{error:'authentication_required'})}
  if(!user)return reply(401,{error:'authentication_required'});
  if(user!==process.env.SKV138_PUSH_OWNER_USER_ID)return reply(403,{error:'owner_required'});
  client=await configuredDatabasePool().connect();
  if(!await permitted(client,user))return reply(403,{error:'access_denied'});
  const status=await client.query('SELECT locked,battery_percent AS "batteryPercent",received_at AS "receivedAt" FROM public.skv138_door_status WHERE singleton=true');
  const log=await client.query('SELECT id,locked,received_at AS "receivedAt" FROM public.skv138_door_events ORDER BY id DESC LIMIT 100');
  const count=await client.query("SELECT count(*)::int AS total FROM public.skv138_door_events WHERE received_at >= date_trunc('day',now() AT TIME ZONE 'Europe/Oslo') AT TIME ZONE 'Europe/Oslo'");
  return reply(200,{status:status.rows[0]??null,events:log.rows,today:count.rows[0].total});
 }catch(e){if(isReport)audit('failed',{code:typeof e?.code==='string'&&/^[A-Z0-9_]{1,32}$/.test(e.code)?e.code:'unknown'});return reply(503,{error:'door_status_unavailable'})}finally{client?.release()}
}
