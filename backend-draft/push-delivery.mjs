import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { resolvePushType } from './push-registry.mjs';

export async function deliverPush(auditPool, send, message, { isTest = false, variables = {} } = {}) {
  const { typeId, ...original } = message;
  let preferences;
  try { const prefs=await auditPool.query('SELECT enabled,title_override,body_override FROM public.skv138_push_preferences WHERE type_id=$1',[typeId]); preferences=prefs.rows[0]; }
  catch(error) { if(isTest)throw error; console.error('Push preferences unavailable; using defaults'); }
  const type = resolvePushType(typeId,preferences,variables);
  if (!type.enabled && !isTest) return { skipped: true };
  const id = randomUUID();
  const receipt = randomBytes(32).toString('hex');
  const hash = createHash('sha256').update(receipt).digest('hex');
  let audited=true;
  try { await auditPool.query('INSERT INTO public.skv138_push_delivery(id,type_id,is_test,receipt_hash) VALUES($1,$2,$3,$4)',[id,typeId,isTest,hash]); }
  catch(error) { if(isTest)throw error; audited=false; console.error('Push audit unavailable; continuing delivery'); }
  try {
    await send({...original,kind:type.kind,title:type.title,body:type.body,...(audited?{deliveryId:id,receiptToken:receipt}:{})});
  } catch (error) {
    const code = String(error?.statusCode ?? error?.code ?? 'unknown');
    try { if(audited) await auditPool.query('UPDATE public.skv138_push_delivery SET failed_at=now(),error_code=$2 WHERE id=$1',[id,/^[a-zA-Z0-9_-]{1,64}$/.test(code)?code:'unknown']); } catch { console.error('Push failure audit unavailable'); }
    throw error;
  }
  try { await auditPool.query('UPDATE public.skv138_push_delivery SET sent_at=now() WHERE id=$1',[id]); } catch { console.error('Push sent audit unavailable'); }
  return { id, skipped: false };
}
