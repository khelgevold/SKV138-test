import { configuration, authenticatedUser, permitted, configuredDatabasePool } from '../skv138-state.mjs';

const targets = ['en', 'de', 'da', 'fr', 'nl'];
const fields = ['title', 'text', 'imageAlt', 'attachmentLabel'];
const reply = (statusCode, data) => ({
  statusCode,
  headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},
  body:JSON.stringify(data)
});

async function translateLanguage(key, target, sections) {
  const values = sections.flatMap(section => fields.map(field => section[field]));
  const inputs = values.filter(Boolean);
  if (!inputs.length) throw new Error('Empty translation request');
  const response = await fetch('https://translation.googleapis.com/language/translate/v2', {
    method:'POST',
    headers:{'Content-Type':'application/json','X-Goog-Api-Key':key},
    body:JSON.stringify({q:inputs, source:'no', target, format:'text'}),
    signal:AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('Translation unavailable');
  const results = (await response.json()).data?.translations;
  if (results?.length !== inputs.length || results.some(item => typeof item.translatedText !== 'string')) {
    throw new Error('Invalid translation response');
  }
  let index = 0;
  return sections.map(section => ({
    id:section.id,
    values:Object.fromEntries(fields.map(field => [
      field, section[field] ? results[index++].translatedText : ''
    ]))
  }));
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') return reply(405, {error:'method'});
  const origin = event.headers?.origin || event.headers?.Origin;
  if (!origin || origin !== process.env.SKV138_APP_ORIGIN) return reply(403, {error:'origin'});
  let issuer, user;
  try { ({issuer} = configuration()); }
  catch { return reply(503, {error:'unavailable'}); }
  try { user = await authenticatedUser(event, issuer); }
  catch { return reply(401, {error:'authentication'}); }
  if (!user) return reply(401, {error:'authentication'});
  if (user !== process.env.SKV138_PUSH_OWNER_USER_ID) return reply(403, {error:'owner'});
  const client = await configuredDatabasePool().connect().catch(() => null);
  if (!client) return reply(503, {error:'unavailable'});
  try {
    if (!(await permitted(client, user))) return reply(403, {error:'access'});
  } catch {
    return reply(503, {error:'unavailable'});
  } finally {
    client.release();
  }
  const key = process.env.SKV138_GOOGLE_TRANSLATION_KEY;
  if (!key) return reply(503, {error:'translation_not_configured'});
  if (Buffer.byteLength(event.body || '') > 42000) return reply(413, {error:'too_large'});
  let sections, target;
  try { ({sections, target} = JSON.parse(event.body)); }
  catch { return reply(400, {error:'invalid_request'}); }
  if (!targets.includes(target) || !Array.isArray(sections) || sections.length < 1 || sections.length > 4 ||
      sections.some(section => !section || typeof section.id !== 'string' || section.id.length > 100 ||
        fields.some(field => typeof section[field] !== 'string' || section[field].length > 5000))) {
    return reply(400, {error:'invalid_request'});
  }
  try { return reply(200, {translated:await translateLanguage(key, target, sections)}); }
  catch { return reply(502, {error:'translation_failed'}); }
}
