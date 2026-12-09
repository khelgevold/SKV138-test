import { authenticatedUser, configuration, configuredDatabasePool, permitted } from '../skv138-state.mjs';
import { pushTypes, resolvePushType } from '../push-registry.mjs';
import { deliverPush } from '../push-delivery.mjs';
import webpush from 'web-push';
const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},body:JSON.stringify(data)});
export async function handler(event){
  if(!['GET','POST'].includes(event.httpMethod))return reply(405,{error:'method_not_allowed'});
  let client;
  try{
    let user;
    try{user=await authenticatedUser(event,configuration().issuer)}catch{return reply(401,{error:'authentication_required'})}
    if(!user)return reply(401,{error:'authentication_required'});
    if(user!==process.env.SKV138_PUSH_OWNER_USER_ID)return reply(403,{error:'owner_required'});
    if(event.httpMethod==='POST'&&(!process.env.SKV138_APP_ORIGIN||(event.headers?.origin||event.headers?.Origin)!==process.env.SKV138_APP_ORIGIN))return reply(403,{error:'origin_denied'});
    const pool=configuredDatabasePool();
    client=await pool.connect();
    if(!await permitted(client,user))return reply(403,{error:'access_denied'});
    if(event.httpMethod==='GET'){
      const prefs=await client.query('SELECT * FROM public.skv138_push_preferences');
      const history=await client.query('SELECT id,type_id,is_test,created_at,sent_at,received_at,opened_at,failed_at,error_code FROM public.skv138_push_delivery ORDER BY created_at DESC LIMIT 100');
      const latest=await client.query('SELECT type_id,max(sent_at) AS last_sent,max(received_at) AS last_received,max(opened_at) AS last_opened FROM public.skv138_push_delivery WHERE NOT is_test GROUP BY type_id');
      const sub=await client.query('SELECT max(updated_at) AS updated_at FROM public.skv138_push_subscriptions WHERE user_id=$1',[user]);
      return reply(200,{types:Object.values(pushTypes).map(t=>({...t,preferences:prefs.rows.find(p=>p.type_id===t.id)||null,latest:latest.rows.find(p=>p.type_id===t.id)||null})),history:history.rows,subscription:sub.rows[0],sendingEnabled:process.env.SKV138_PUSH_SENDING_ENABLED==='true'});
    }
    if(event.isBase64Encoded||typeof event.body!=='string'||event.body.length>4096)return reply(400,{error:'invalid_request'});
    let b;try{b=JSON.parse(event.body)}catch{return reply(400,{error:'invalid_request'})}
    if(!b||typeof b.typeId!=='string'||!Object.hasOwn(pushTypes,b.typeId))return reply(400,{error:'unknown_type'});
    const type=pushTypes[b.typeId];
    if(b.action==='reset'){
      await client.query('DELETE FROM public.skv138_push_preferences WHERE type_id=$1',[type.id]);
      return reply(200,{ok:true});
    }
    if(b.action==='save'){
      const valid=(v,n)=>v===null||(typeof v==='string'&&v.trim().length>0&&v.length<=n);
      if(typeof b.enabled!=='boolean'||!valid(b.title,120)||!valid(b.body,240)||type.critical&&!b.enabled)return reply(400,{error:'invalid_preferences'});
      await client.query('INSERT INTO public.skv138_push_preferences(type_id,enabled,title_override,body_override) VALUES($1,$2,$3,$4) ON CONFLICT(type_id) DO UPDATE SET enabled=excluded.enabled,title_override=excluded.title_override,body_override=excluded.body_override,updated_at=now()',[type.id,b.enabled,b.title,b.body]);
      return reply(200,{ok:true});
    }
    if(b.action==='test'){
      if(process.env.SKV138_PUSH_SENDING_ENABLED!=='true')return reply(503,{error:'sending_disabled'});
      const sub=await client.query('SELECT endpoint,p256dh,auth_key FROM public.skv138_push_subscriptions WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 1',[user]);
      if(!sub.rowCount)return reply(409,{error:'no_subscription'});
      webpush.setVapidDetails(process.env.SKV138_VAPID_SUBJECT,process.env.SKV138_VAPID_PUBLIC_KEY,process.env.SKV138_VAPID_PRIVATE_KEY);
      const s=sub.rows[0];
      // Serialize test requests on the existing connection; use that connection for audit writes.
      await client.query('SELECT pg_advisory_lock(138,20261209)');
      try{
        const recent=await client.query("SELECT 1 FROM public.skv138_push_delivery WHERE is_test AND created_at>now()-interval '10 seconds' LIMIT 1");
        if(recent.rowCount)return reply(429,{error:'test_recently_sent'});
        await deliverPush(client,p=>webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth_key}},JSON.stringify({...p,title:('TEST: '+p.title).slice(0,120),isTest:true}),{TTL:300,timeout:5000}),{typeId:type.id},{isTest:true,variables:{taskTitle:'Testoppgave'}});
        return reply(200,{ok:true});
      }finally{await client.query('SELECT pg_advisory_unlock(138,20261209)')}
    }
    return reply(400,{error:'invalid_action'});
  }catch{return reply(503,{error:'push_admin_unavailable'})}finally{client?.release()}
}
