import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('./test-site/mesk-finance.js',import.meta.url),'utf8');
function setup(year=2027){
  const host={querySelector:()=>({}),addEventListener(){}};
  const context={document:{getElementById:()=>host,addEventListener(){}},show(){},money:String,esc:String,fmt:String};
  vm.runInNewContext(source.replace(/const today = .*;/,"const today = () => '"+year+"-01-01';")
    .replace('const showBase = show;', 'globalThis.api={annualPlan,entryList}; const showBase = show;'),context);
  const data={years:{2027:{opening:5500000,rates:{heden:4}}},loans:{heden:{amount:90000000,start:'2026-01-01'}},
    rentBasis:{equity:150000000,rate:5},entries:[{kind:'expense',amount:2000000,status:'planned',year:2027}]};
  return {data,plan:()=>context.api.annualPlan(data,2027,year),draw:p=>context.api.entryList(data,p.figures,true,p)};
}
test('samme avdrag, rente og åremål over nyttår',()=>{
  for(const year of [2026,2027]){
    const p=setup(year).plan();
    assert.equal(p.principal,10000000);
    assert.equal(p.interest,3200000);
    assert.equal(p.rent,12700000);
    assert.equal(p.closing,3000000);
  }
});
test('ingen automatisk skattepost, manuelle overføringer beholdes',()=>{
  const {data,plan,draw}=setup();
  data.years[2027].confirmedTaxEffect=4000000;
  assert.equal(plan().closing,3000000);
  const html=draw(plan());
  assert.doesNotMatch(html,/Skatteoverføring|Skatteavsetning/);
  assert.match(html,/edit-heden/);
  assert.match(html,/skip-heden/);
  data.entries.push({kind:'taxReserve',year:2027,taxYear:2027,status:'actual',amount:100000});
  assert.equal(plan().closing,2900000);
});
test('avvisning gjelder ett år og kan angres',()=>{
  const {data,plan,draw}=setup();
  data.years[2027].skipHeden=true;
  assert.equal(plan().principal,0);
  assert.match(draw(plan()),/restore-heden/);
  data.years[2027].skipHeden=false;
  assert.equal(plan().principal,10000000);
});
test('redigert og faktisk avdrag erstatter forslaget',()=>{
  const {data,plan}=setup();
  const entry={kind:'principal',loan:'heden',year:2027,date:'2027-01-01',status:'planned',amount:5000000};
  data.entries.push(entry);
  for(const status of ['planned','actual']){
    entry.status=status;
    assert.equal(plan().principal,5000000);
    assert.equal(plan().interest,3400000);
    assert.equal(plan().extra,0);
  }
});
test('null i sluttsaldo er for lite, manglende kostnader stopper forslag',()=>{
  const {data,plan}=setup();
  data.years[2027].opening=7500000;
  assert.equal(plan().principal,10000000);
  data.years[2027].opening++;
  assert.equal(plan().principal,15000000);
  data.entries=[];
  assert.equal(plan().principal,0);
});
