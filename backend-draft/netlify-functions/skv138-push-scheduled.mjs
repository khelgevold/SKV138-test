// Netlify scheduled function (TEST): one delivery attempt per task, owner only.
// Requires push-migration.sql, VAPID keys and SKV138_PUSH_OWNER_USER_ID.
import pg from 'pg';
import { deliverPush } from '../push-delivery.mjs';
import webpush from 'web-push';
import { sendDoorCommandAlert } from '../door-command-alert.mjs';
import { sendDoorContactAlert } from '../door-contact-alert.mjs';
import { sendGateContactAlert } from '../gate-contact-alert.mjs';
import { sendGatePowerAlert } from '../gate-power-alert.mjs';
import { pendingPushTasks } from '../push-task-schedule.mjs';

export const config = { schedule: '*/15 * * * *' };

export default async function handler() {
  // Explicit kill switch: TEST deploys cannot send automatically until enabled.
  if(process.env.SKV138_PUSH_SENDING_ENABLED!=='true')return;
  const required=['DATABASE_URL','SKV138_PUSH_OWNER_USER_ID','SKV138_VAPID_PUBLIC_KEY','SKV138_VAPID_PRIVATE_KEY','SKV138_VAPID_SUBJECT'];
  if(required.some(key=>!process.env[key])){console.error('SKV138 push sender not configured');return}
  webpush.setVapidDetails(process.env.SKV138_VAPID_SUBJECT,process.env.SKV138_VAPID_PUBLIC_KEY,process.env.SKV138_VAPID_PRIVATE_KEY);
  const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:2});
  const client=await pool.connect();
  try{
    const access=await client.query('SELECT 1 FROM public.skv138_access WHERE user_id=$1',[process.env.SKV138_PUSH_OWNER_USER_ID]);
    if(!access.rowCount)return;
    const data=await client.query("SELECT payload FROM public.skv138_data WHERE id='shared'");
    const subscriptions=await client.query('SELECT endpoint,p256dh,auth_key FROM public.skv138_push_subscriptions WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 1',[process.env.SKV138_PUSH_OWNER_USER_ID]);
    if(!subscriptions.rowCount)return;
    const sub=subscriptions.rows[0];
    const now=Date.now();
    const tasks=data.rowCount ? pendingPushTasks(data.rows[0].payload,now,20) : [];
    let skipped=0,sent=0,failed=0;
    for(const task of tasks){
      // Claim before delivery: at most one send attempt per task, including concurrent invocations.
      const claimed=await client.query('INSERT INTO public.skv138_push_sent(task_id) VALUES($1) ON CONFLICT DO NOTHING RETURNING task_id',[task.taskId]);
      if(!claimed.rowCount){skipped++;continue;}
      const message={typeId:'task-reminder',kind:'skv138-task',taskId:task.taskId};
      try{
        const result=await deliverPush(pool, payload=>webpush.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth_key}},JSON.stringify(payload),{TTL:3600,timeout:5000}),message,{variables:{taskTitle:task.title}});
        if(result.skipped)skipped++;else sent++;
      }catch(error){
        failed++;
        console.error('SKV138 push delivery failed',error?.statusCode||'unknown');
        if(error?.statusCode===404||error?.statusCode===410)await client.query('DELETE FROM public.skv138_push_subscriptions WHERE endpoint=$1',[sub.endpoint]);
      }
    }
    console.info('SKV138 push summary',JSON.stringify({eligible:tasks.length,skipped,sent,failed}));
    const sendGateAlert = message => deliverPush(pool, payload => webpush.sendNotification(
      {endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth_key}},
      JSON.stringify(payload),
      {TTL:3600, timeout:5000},
    ),message);
    for (const type of ['contact', 'charger', 'battery', 'door-contact', 'door-command']) {
      try {
        if (type === 'contact') await sendGateContactAlert(client, sendGateAlert);
        else if (type === 'door-command') await sendDoorCommandAlert(client, sendGateAlert);
        else if (type === 'door-contact') await sendDoorContactAlert(client, sendGateAlert);
        else await sendGatePowerAlert(client, sendGateAlert, type);
      } catch (error) {
        console.error('SKV138 gate alert failed', type, error?.statusCode || error?.code || 'unknown');
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await client.query('DELETE FROM public.skv138_push_subscriptions WHERE endpoint=$1',[sub.endpoint]);
          break;
        }
      }
    }
  }finally{client.release();await pool.end()}
}
