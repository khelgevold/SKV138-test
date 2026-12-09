// SKV138 push display worker.
async function acknowledge(data, action) {
  if(typeof data?.deliveryId !== 'string' || typeof data?.receiptToken !== 'string') return;
  try {
    await fetch('/.netlify/functions/skv138-push-receipt', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id:data.deliveryId,token:data.receiptToken,action}),
      credentials:'omit',cache:'no-store'
    });
  } catch { /* Notification display and navigation must not depend on audit availability. */ }
}
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { return; }
  const gateAlert = ['skv138-gate-contact', 'skv138-gate-charger', 'skv138-gate-battery', 'skv138-door-contact'].includes(data.kind);
  if (!gateAlert && !['skv138-task', 'skv138-calendar'].includes(data.kind)) return;
  if (typeof data.title !== 'string') return;
  event.waitUntil(self.registration.showNotification(data.title.slice(0,120), {
    body: typeof data.body === 'string' ? data.body.slice(0,240) : 'Du har en oppgave i SKV138.',
    icon: '/skv138-icon.png',
    badge: '/skv138-icon.png',
    tag: data.isTest === true ? 'skv138-test-' + data.deliveryId : gateAlert ? data.kind : typeof data.taskId === 'string' ? 'skv138-task-' + data.taskId.slice(0,120) : 'skv138-task',
    data: { deliveryId:data.deliveryId, receiptToken:data.receiptToken, url: gateAlert ? '/?tab=adgang' : data.kind === 'skv138-calendar' ? '/?tab=bookinger'+(data.bookingId!=null?'&booking='+encodeURIComponent(String(data.bookingId)):'') : '/?tab=oppgaver'+(typeof data.taskId==='string'?'&task='+encodeURIComponent(data.taskId):'') }
  }).then(() => acknowledge(data,'received')));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const receipt = acknowledge(event.notification.data,'opened');
    const url = event.notification.data?.url;
    let parsed;
    try { parsed = new URL(typeof url==='string'?url:'/?tab=oppgaver',self.location.origin); } catch { parsed=new URL('/',self.location.origin); }
    const tab=parsed.searchParams.get('tab') || (['skv138-gate-contact','skv138-gate-charger','skv138-gate-battery', 'skv138-door-contact'].includes(event.notification.tag)?'adgang':null);
    const safe=new URL('/',self.location.origin);
    if(parsed.origin===self.location.origin && ['adgang','bookinger','oppgaver'].includes(tab)){safe.searchParams.set('tab',tab);for(const key of ['task','booking']){const value=parsed.searchParams.get(key);if(value&&value.length<=200)safe.searchParams.set(key,value);}}
    const target=safe.href;
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = clientsList.find(client => {const u=new URL(client.url);return u.origin===self.location.origin && ['/', '/index.html'].includes(u.pathname) && client.frameType!=='nested';});
    if (existing) { await existing.focus(); existing.postMessage({type:'skv138-push-navigation',url:target}); await receipt; return; }
    await self.clients.openWindow(target);
    await receipt;
  })());
});
