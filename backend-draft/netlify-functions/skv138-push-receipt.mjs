import pg from 'pg';
import { createHash } from 'node:crypto';
const reply = statusCode => ({statusCode,headers:{'Cache-Control':'no-store'},body:''});
export async function handler(event) {
  if(event.httpMethod !== 'POST') return reply(405);
  if(!process.env.DATABASE_URL) return reply(503);
  if(event.isBase64Encoded || typeof event.body !== 'string' || event.body.length > 512) return reply(400);
  let data;
  try { data=JSON.parse(event.body); } catch { return reply(400); }
  if(!data || typeof data.id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(data.id) || typeof data.token !== 'string' || !/^[a-f0-9]{64}$/.test(data.token) || !['received','opened'].includes(data.action)) return reply(400);
  const hash=createHash('sha256').update(data.token).digest('hex');
  const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:1,connectionTimeoutMillis:3000});
  try {
    const column=data.action==='received'?'received_at':'opened_at';
    await pool.query(`UPDATE public.skv138_push_delivery SET ${column}=COALESCE(${column},now()) WHERE id=$1 AND receipt_hash=$2 AND created_at>now()-interval '30 days'`,[data.id,hash]);
    return reply(204);
  } catch { return reply(503); }
  finally { await pool.end(); }
}
