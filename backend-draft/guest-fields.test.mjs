import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('./test-site/app.html',import.meta.url),'utf8');
const fields={bn:' Anne Marie ',bLastName:'de Vries',bNationality:'NL',bs:'2027-02-01',be:'2027-02-03',bg:'4000',bf:'150',bguests:'2',bci:'16:00',bco:'12:00',bp:'Airbnb'};
const ctx=vm.createContext({esc:s=>s.replaceAll('<','&lt;'),fmt:String,$:id=>({value:fields[id],scrollIntoView(){}}),
 state:{bookings:[]},skvNextBookingId:()=>1,skvCalendarRegistration:{revision:2},skvReadAddonDetails:()=>({stampPrice:900}),stamp:()=>new Date('2027-03-01'),save(){},render(){}});
const fn=name=>html.split('\n').find(line=>line.startsWith('function '+name));
vm.runInContext(html.slice(html.indexOf('function skvGuestParts'),html.indexOf('function bookingForm(b)'))+fn('fillMessage')+'\n'+fn('saveBooking(id=null)'),ctx);
test('guest fields preserve existing names and placeholders',()=>{
 const b={name:'Anna de Vries',guests:3};
 assert.equal(ctx.fillMessage({body:'{fornavn}|{etternavn}|{gjest}|{gjester}'},b),'Anna|de Vries|Anna de Vries|3');
 assert.equal(ctx.fillMessage({body:'{fornavn}{etternavn}'},{name:'Ali'}),'Ali');
 assert.equal(ctx.skvGuestHeading(b),b.name);
 assert.match(ctx.skvGuestFields({name:'<Anna'}),/&lt;Anna/);
 assert.equal(ctx.skvCountryCodes().length,249);
});
test('save and edit with calendar reference, compound names, flag only in headings',()=>{
 ctx.saveBooking();
 const b=ctx.state.bookings[0];
 assert.equal(b.name,'Anne Marie de Vries');
 assert.equal(b.calendarImport.revision,2);
 assert.equal(b.addonDetails.stampPrice,900);
 assert.match(ctx.skvGuestFields(b),/value="NL" selected/);
 assert.match(ctx.skvGuestHeading(b),/de Vries.*🇳🇱/);
 assert.equal(ctx.fillMessage({body:'Hei {fornavn}! {etternavn} {gjest}'},b),'Hei Anne Marie! de Vries Anne Marie de Vries');
 fields.bNationality='';fields.bLastName='Hansen';ctx.skvCalendarRegistration=null;ctx.saveBooking(1);
 assert.equal(ctx.skvGuestHeading(b),'Anne Marie Hansen');
 assert.equal(b.calendarImport.revision,2);
 assert.equal(JSON.parse(b.history[0].before).nationality,'NL');
});
test('app syntax and guest fields in booking editor',()=>{
 for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
 assert.ok(html.includes('${skvGuestFields(x)}'));
 assert.ok(html.includes('<h2>${skvGuestHeading(b)}</h2>'));
});
test('preferred countries precede divider, remaining countries use Norwegian order',()=>{
 const [top,rest]=ctx.skvGuestFields({name:'A',nationality:'SE'}).split('<option disabled aria-hidden="true">────────────</option>');
 const options=s=>Array.from(s.matchAll(/<option value="([A-Z]{2})"[^>]*>([^<]+)/g));
 assert.deepEqual(options(top).map(m=>m[1]),['NO','NL','DE','DK']);
 assert.match(top,/value="">Ikke oppgitt/);
 assert.match(rest,/value="SE" selected/);
 const labels=options(rest).map(m=>m[2]);
 assert.deepEqual(labels,[...labels].sort((a,b)=>a.localeCompare(b,'nb')));
 assert.equal(labels.length,245);
 assert.equal(new Set(options(top+rest).map(m=>m[1])).size,249);
});
