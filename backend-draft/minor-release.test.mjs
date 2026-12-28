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
test('add-on statistics count distinct stays with historical unknowns, future estimates and saved prices', () => {
  const rows = [
    booking('2027-01-01','2027-01-03',{stamp:true,linen:true}),
    booking('2027-01-02','2027-01-04',{stamp:true,linen:true,addonDetails:{stampPrice:900,linenPrice:200,linenPackages:4}}),
    booking('2027-02-01','2027-02-04',{stamp:true,charger:true,linen:true,addonDetails:{linenPackages:2}}),
    booking('2027-02-05','2027-02-07',{stamp:true,cancelled:true}),
    booking('2026-12-31','2027-01-02',{stamp:true}),
    booking('2027-03-01','2027-03-02',{}),
  ];
  const s = json(h.statistics(rows,2027,{addonPrices:{stamp:1000,charger:400,linen:250}},now));
  assert.equal(s.bookings,4);
  assert.deepEqual(s.products.stamp,{bookings:3,packages:3,unknownPackages:0,recorded:900,estimated:1000,unknownRevenue:1});
  assert.deepEqual(s.products.linen,{bookings:3,packages:6,unknownPackages:1,recorded:800,estimated:500,unknownRevenue:1});
  assert.equal(s.products.charger.estimated,400);
  assert.equal(h.statistics(rows,'Total',{},now).bookings,5);
  assert.equal(h.price(0),0);assert.equal(h.price(null),null);assert.equal(h.packages(2.5),null);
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
