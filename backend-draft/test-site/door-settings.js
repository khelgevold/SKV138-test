(() => {
 const panel=document.getElementById('skvDoorSettings');
 const api=window.parent.__SKV138_DOOR_STATUS_API__;
 const probe=window.parent.__SKV138_DOOR_PROBE_API__;
 if(!panel||typeof api!=='function')return;
 const q=s=>panel.querySelector(s);
 const locked=q('[data-door-locked]'), battery=q('[data-door-battery]'), summary=q('[data-door-summary]'), contact=q('[data-door-contact]'), message=q('[data-door-message]'), button=q('[data-door-refresh]'), log=q('[data-door-log]'), more=q('[data-door-more]');
 const time=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',hour:'2-digit',minute:'2-digit'});
 const seconds=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const day=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',dateStyle:'short'});
 const format=v=>day.format(new Date(v))===day.format(new Date())?time.format(new Date(v)):day.format(new Date(v))+' '+time.format(new Date(v));
 let busy=false, queued=false;
 function unknown(){locked.textContent='Ukjent';locked.closest('.gate-metric').dataset.level='unknown';battery.textContent='– %';battery.closest('.gate-metric').dataset.level='unknown';}
 async function refresh(manual=false){
  if(busy){if(manual)queued=true;return;}
  busy=true;if(manual)button.disabled=true;
  try{
   const data=await api(), s=data.status;
   unknown();
   contact.textContent=s?'('+format(s.receivedAt)+')':'';
   const fresh=s&&Date.now()-Date.parse(s.receivedAt)<15*60*1000;
   summary.textContent=s?(fresh?'Sist rapportert':'Rapportering forsinket'):'Ingen status';
   if(s){
    locked.textContent=s.locked?'Låst':'Ulåst';
    locked.closest('.gate-metric').querySelector('svg path').setAttribute('d',s.locked?'M8 10V6a4 4 0 0 1 8 0v4':'M8 10V6a4 4 0 0 1 8 0v1');
    locked.closest('.gate-metric').dataset.level=fresh?(s.locked?'good':'warn'):'unknown';
    if(Number.isInteger(s.batteryPercent))battery.textContent=s.batteryPercent+' %';
   }
   q('[data-door-count]').textContent='· '+data.today+' i dag';
   log.replaceChildren();
   for(const e of data.events){const p=document.createElement('p');p.textContent=(day.format(new Date(e.receivedAt))===day.format(new Date())?'':day.format(new Date(e.receivedAt))+' ')+seconds.format(new Date(e.receivedAt))+' – '+(e.locked?'Låst':'Ulåst');log.append(p);}
   if(!data.events.length)log.textContent='Ingen registrerte hendelser.';
   
   if(manual)message.textContent='Sist lagrede status hentet. Ingen direkte test av låsen.';
   else if(message.textContent==='Kunne ikke hente dørlåsstatus.')message.textContent='';
  }catch{unknown();summary.textContent='Ukjent';contact.textContent='';message.textContent='Kunne ikke hente dørlåsstatus.';}
  finally{busy=false;if(manual)button.disabled=false;if(queued){queued=false;void refresh(true);}}
 }
 more.addEventListener('click',()=>{log.hidden=!log.hidden;more.textContent=log.hidden?'Vis mer':'Vis mindre';});
 button.disabled=typeof probe!=='function';
 button.addEventListener('click',async()=>{
  button.disabled=true;
  message.textContent='Tester forbindelse med Homey…';
  try{
   const start=await probe('POST',{action:'start'});
   const started=start.test?.started_at;
   if(!started)throw Error('missing test');
   let confirmed=false;
   for(let i=0;i<15;i++){
    const result=await probe();
    if(result.test?.started_at!==started)break;
    if(result.test.received_at){confirmed=true;break;}
    await new Promise(resolve=>setTimeout(resolve,1000));
   }
   message.textContent=confirmed?'Forbindelse med Homey bekreftet.':'Ingen testbekreftelse innen 15 sekunder.';
   if(confirmed)void refresh();
  }catch{message.textContent='Kunne ikke bekrefte forbindelsen. Vent 30 sekunder før ny test.';}
  finally{button.disabled=false;}
 });
 const visible=()=>!document.hidden&&panel.getClientRects().length>0;
 setInterval(()=>{if(visible())refresh();},5000);
 if(visible())refresh();
})();