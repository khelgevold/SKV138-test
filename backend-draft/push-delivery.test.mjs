import test from 'node:test';
import assert from 'node:assert/strict';
import {pushTypes,resolvePushType} from './push-registry.mjs';
import {deliverPush} from './push-delivery.mjs';
test('nine registered types and protected critical alerts',()=>{
  assert.equal(Object.keys(pushTypes).length,9);
  for(const t of Object.values(pushTypes))assert.equal(resolvePushType(t.id,{enabled:false}).enabled,t.critical);
  assert.match(resolvePushType('calendar-new-booking',{}, {platform:'Airbnb'}).body,/Airbnb/);
  assert.equal(resolvePushType('task-reminder',{}, {taskTitle:'Vask'}).title,'SKV138: Vask');
});
test('delivery survives unavailable audit storage',async()=>{
  let sent;
  await deliverPush({query:async()=>{throw Error('offline')}},async p=>{sent=p},{typeId:'door-contact-lost'});
  assert.equal(sent.kind,'skv138-door-contact');
  assert.equal(sent.receiptToken,undefined);
});
test('disabled ordinary notification is skipped, test can send',async()=>{
  const db={query:async()=>({rows:[{enabled:false}]})};
  assert.equal((await deliverPush(db,()=>assert.fail('unexpected send'),{typeId:'task-reminder'})).skipped,true);
  let sent;
  await deliverPush(db,async p=>{sent=p},{typeId:'task-reminder'},{isTest:true});
  assert.match(sent.receiptToken,/^[a-f0-9]{64}$/);
});
