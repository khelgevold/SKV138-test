import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL('./test-site/minor-release.js', import.meta.url), 'utf8'), context);
const h = context.skvMinor;
const now = new Date('2027-01-10T13:00:00').getTime();
const booking = (start, end, more = {}) => ({ start, end, checkin: '16:00', checkout: '12:00', ...more });
const json = x => JSON.parse(JSON.stringify(x));
test('active stays (including private), then unpaid checked-out rentals, then future stays', () => {
  const rows = [
    {kind:'rental', b:booking('2027-01-14','2027-01-16')},
    {kind:'rental', b:booking('2027-01-08','2027-01-10')},
    {kind:'private', b:booking('2027-01-10','2027-01-12',{checkin:'12:00'})},
    {kind:'rental', b:booking('2027-01-01','2027-01-03')},
  ];
  assert.deepEqual(rows.sort((a,b)=>h.order(a,b,now,{})).map(r=>r.b.start), ['2027-01-10','2027-01-01','2027-01-08','2027-01-14']);
  assert.equal(h.group({kind:'rental',b:booking('2027-01-08','2027-01-10',{paid:true})},now),2);
});
test('matching missing past reservation suppressed only after exact checkout; explicit changes retained', () => {
  const b = booking('2027-01-08','2027-01-10',{calendarImport:{revision:1}});
  const event = {kind:'reservation',start:b.start,end:b.end,revision:2,missing:true};
  assert.equal(h.calendarChanged(event,b,now),false);
  assert.equal(h.calendarChanged(event,b,new Date('2027-01-10T11:59:59').getTime()),true);
  assert.equal(h.calendarChanged({...event,kind:'cancelled'},b,now),true);
  assert.equal(h.calendarChanged({...event,end:'2027-01-11'},b,now),true);
  assert.equal(h.calendarChanged({...event,missing:false},b,now),true);
  assert.equal(h.calendarChanged({...event,revision:1},b,now),false);
  assert.equal(h.calendarChanged(event,{...b,paid:true},now),false);
});
test('checklist groups preserve original order, completed items can return when unchecked', () => {
  const items = [{id:'a'},{id:'b'},{id:'c'}];
  assert.deepEqual(json(h.checklist(items,['b','a'])).map(g=>g.map(x=>x.id)),[['c'],['a','b']]);
  assert.deepEqual(json(h.checklist(items,['a'])).map(g=>g.map(x=>x.id)),[['b','c'],['a']]);
});
test('booking date sets rate, arrival year sets cohort, totals exclude private and cancelled stays',()=>{
 const settings={addonPeriods:[{from:'2026-01-01',stamp:1000,linen:150,charger:250},{from:'2027-01-01',stamp:1200,linen:200,charger:0}]};
 const b=booking('2027-04-04','2027-04-06',{bookingDate:'2026-12-31',guests:4,linen:true,stamp:true,charger:true,gross:3000});
 const next={...b,bookingDate:'2027-01-01'};
 const rows=[b,next,{...b,cancelled:true},{...b,kind:'private'},{...b,start:'2026-12-31'}];
 const before=JSON.stringify(rows);
 const s=h.statistics(rows,2027,settings);
 assert.equal(s.bookings,2);
 assert.equal(s.products.linen.packages,8);
 assert.equal(s.products.linen.total,1400);
 assert.equal(s.products.charger.total,250);
 assert.equal(s.total,3850);
 assert.equal(h.statistics(rows,'Total',settings).total,5700);
 assert.equal(h.statistics(rows,2026,settings).total,1850);
 assert.equal(h.quote({...b,guests:6},settings).total,2150);
 assert.equal(h.quote({...b,addonDetails:{linenPackages:2,stampPrice:0,chargerPrice:100}},settings).total,400);
 assert.equal(h.quote({...b,bookingDate:'2025-12-31'},settings).missing,3);
 assert.equal(h.quote({...b,guests:0},settings).missing,1);
 assert.equal(JSON.stringify(rows),before);
 assert.equal(h.validDate('2026-02-29'),false);
});
test('editing guests does not freeze automatic packs or remove registered prices',()=>{
 const html=readFileSync(new URL('./test-site/app.html',import.meta.url),'utf8');
 const input={value:'',validity:{}},box={checked:true};
 const ctx=vm.createContext({skvMinor:h,$:id=>id==='bl'?box:input,alert:()=>{}});
 vm.runInContext(html.slice(html.indexOf('function skvReadAddonDetails'),html.indexOf('const skvAddonFormBase')),ctx);
 const b={addonDetails:{stampPrice:0,linenPrice:125,linenPackages:5}};
 assert.deepEqual(json(ctx.skvReadAddonDetails(b)),{stampPrice:0,linenPrice:125});
 input.value='3';assert.equal(ctx.skvReadAddonDetails(b).linenPackages,3);
 input.value='0';assert.equal(ctx.skvReadAddonDetails(b),false);
 box.checked=false;assert.deepEqual(json(ctx.skvReadAddonDetails(b)),b.addonDetails);
 assert.equal(b.addonDetails.linenPackages,5);
 assert.ok(!html.includes('id="skvAddon-stamp"'));
 for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
});
test('app loads helpers before inline code and links to the existing payout editor', () => {
  const html = readFileSync(new URL('./test-site/app.html', import.meta.url),'utf8');
  assert.ok(html.indexOf('<script src="./minor-release.js"></script>') < html.indexOf('<script>'));
  assert.match(html,/onclick="event.stopPropagation\(\);skvOpenPayout\(/);
  const start = html.indexOf('function skvOpenPayout(');
  const end = html.indexOf('function skvAddonLabels(',start);
  const b = {id:1, end:'2027-01-10',checkout:'12:00'};
  let opened = null;
  const editor = { hidden:true, scrollIntoView(){} };
  const code = vm.createContext({state:{bookings:[b]}, stamp:()=>({getTime:()=>now-1}),
    Date:{now:()=>now}, v16BookingOrigin:'',v16OpenBooking:id=>{opened=id;},$:()=>editor});
  vm.runInContext(html.slice(start,end),code);
  code.skvOpenPayout(1);
  assert.equal(opened,1);assert.equal(editor.hidden,false);assert.equal(b.paid,undefined);
  b.paid=true;opened=null;code.skvOpenPayout(1);assert.equal(opened,null);
});

test('add-on fields stay separate from existing payout calculation and booking history', () => {
  const html = readFileSync(new URL('./test-site/app.html',import.meta.url),'utf8');
  const b = {id:1, addonDetails:{stampPrice:1000,linenPackages:3,linenPrice:200},history:[]};
  let saved=0, rendered=0;
  const context=vm.createContext({state:{bookings:[b]},selected:1,bookingAmounts:()=>({net:4500}),
    $:()=>({value:'2027-01-10'}),save:()=>saved++,render:()=>rendered++,Date});
  const start=html.indexOf('function v1618SavePayment()');
  vm.runInContext(html.slice(start,html.indexOf('const v1618StockBase=',start)),context);
  context.v1618SavePayment();
  assert.equal(b.paidAmount,4500);
  assert.equal(saved,1);assert.equal(rendered,1);
  assert.equal(b.addonDetails.stampPrice,1000);
  assert.equal(b.paidDate,'2027-01-10');
});
test('first period starts February 2026, only missing booking dates use arrival estimates',()=>{
 const b=booking('2027-01-03','2027-01-06',{stamp:true,charger:true,linen:true,guests:2});
 assert.equal(h.quote({...b,bookingDate:'2026-01-31'},{}).missing,3);
 assert.equal(h.quote({...b,bookingDate:'2026-02-01'},{}).total,1550);
 assert.equal(h.quote(b,{}).items.linen.estimated,true);
 const s=h.statistics([{...b,addonDetails:{stampPrice:850}}],2027,{});
 assert.equal(s.products.stamp.estimates,0);
 assert.equal(s.products.linen.estimated,300);
 assert.equal(s.total,1400);
 assert.equal(h.quote({...b,start:'2026-01-31'},{}).missing,3);
});
test('card identifies estimates, statistics only flag unresolved rates',()=>{
 const html=readFileSync(new URL('./test-site/app.html',import.meta.url),'utf8');
 const b=booking('2027-01-03','2027-01-06',{linen:true,guests:3});
 const host={};
 const ctx=vm.createContext({state:{bookings:[b],settings:{}},skvMinor:h,$:()=>host,statsYear:2027,
   skvAddonLabels:()=>({linen:'Sengetøy'}),money:n=>n+' kr',statsShare:(n,d)=>100*n/d+' %'});
 vm.runInContext(html.slice(html.indexOf('function skvAddonCard'),html.indexOf('function skvFillRates')),ctx);
 assert.match(ctx.skvAddonCard(b),/450 kr.*Estimat/);
 assert.equal(ctx.skvAddonCard({...b,cancelled:true}),'');
 for(const mode of ['gross','net']){
  ctx.v16StatsMode=mode;ctx.skvRenderAddonStats();
  assert.match(host.innerHTML,/100 % · 3 pakker/);
  assert.doesNotMatch(host.innerHTML,/Estimat etter ankomstdato|bookinger etter ankomstår|Tidligere registrert pris/);
  assert.match(host.innerHTML,/Beregnet tilleggsinntekt<\/strong><strong>450 kr/);
 }
 b.bookingDate='2026-01-31';
 assert.match(ctx.skvAddonCard(b),/Uavklart.*mangler pris for bookingdato/);
 ctx.skvRenderAddonStats();assert.match(host.innerHTML,/1 uten pris for bookingdato/);
});
test('product shares start independently across arrival years, including same-day orders',()=>{
 const stay=(day,more={},year=2026)=>booking(year+'-12-20',year+'-12-24',{bookingDate:day,...more});
 const rows=[
  stay('2026-02-01',{cancelled:true,stamp:true}),
  stay('2026-02-02',{private:true,linen:true}),
  stay('2026-03-01'), stay('2026-04-01',{stamp:true}),stay('2026-04-01'),
  stay('2026-05-01',{linen:true,guests:2}),stay('2026-06-01',{stamp:true}),
  stay('2026-03-20',{},2027),stay('2026-04-10',{},2027),
  stay('',{charger:true},2027)
 ].reverse();
 const stats=y=>h.statistics(rows,y,{}).products;
 const bases=y=>['stamp','linen','charger'].map(k=>stats(y)[k].eligible);
 assert.deepEqual(bases(2026),[4,2,0]);
 assert.deepEqual(bases(2027),[2,1,1]);
 assert.deepEqual(bases('Total'),[6,3,1]);
 assert.equal(stats('Total').stamp.bookings,2);
 assert.equal(stats(2027).stamp.bookings,0);
 assert.equal(stats('Total').linen.packages,2);
});
test('saving a dated price preserves previous and later periods and registered rates',()=>{
 const html=readFileSync(new URL('./test-site/app.html',import.meta.url),'utf8');
 const state={settings:{}};
 let day='2027-06-01',amount=1300;
 const ctx=vm.createContext({state,skvMinor:h,fmt:String,confirm:()=>true,save(){},renderSettings(){},renderBookings(){},renderStatistics(){},
  $:id=>({checkValidity:()=>true,value:id==='skvRateDay'?day:String(id.endsWith('stamp')?amount:150)})});
 const start=html.indexOf('function skvSaveAddonPrices');
 vm.runInContext(html.slice(start,html.indexOf("show('bookinger');",start)),ctx);
 ctx.skvSaveAddonPrices();
 day='2027-01-01';amount=1100;ctx.skvSaveAddonPrices();
 const rate=bookingDate=>h.quote({bookingDate,stamp:true},state.settings).total;
 assert.equal(rate('2026-12-31'),1000);
 assert.equal(rate(day),1100);
 amount=1200;ctx.skvSaveAddonPrices();
 assert.equal(rate(day),1200);
 assert.equal(rate('2027-06-01'),1300);
 assert.equal(state.settings.addonPeriods.length,3);
 assert.equal(h.quote({bookingDate:day,stamp:true,addonDetails:{stampPrice:900}},state.settings).total,900);
});
