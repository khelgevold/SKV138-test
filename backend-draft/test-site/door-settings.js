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
 let busy=false, testing=false;
 const command=window.parent.__SKV138_DOOR_COMMAND_API__;
 const control=panel.querySelector('button.primary[disabled]');
 if(!control)return;
 control.type='button';control.textContent='Låsestyring';control.disabled=true;
 const commandMessage=document.createElement('p');commandMessage.setAttribute('role','status');
 control.after(commandMessage);
 const history=document.createElement('details');
 const historyTitle=document.createElement('summary');historyTitle.textContent='Kommandohistorikk';
 const historyList=document.createElement('div');history.append(historyTitle,historyList);commandMessage.after(history);
 async function refreshHistory(){
  if(typeof command!=='function'||!history.open)return;
  try{
   const data=await command();
   historyList.replaceChildren();
   for(const e of data.commands||[]){
    const p=document.createElement('p');
    const status=e.outcome==='status_confirmed'?'Låsestatus bekreftet':e.outcome==='failed'?'Feil rapportert':e.outcome==='reported'?'Utførelse rapportert av Homey':e.outcome==='unconfirmed'?(e.confirmed_at?'Utført av Homey – låsestatus ikke bekreftet':'Ubekreftet'):e.claimed_at?'Godkjent – venter på resultat':'Venter på godkjenning';
    p.textContent=format(e.requested_at)+' – '+(e.desired_locked?'Lås igjen':'Lås opp')+' – '+status;
    historyList.append(p);
   }
   if(!historyList.childNodes.length)historyList.textContent='Ingen kommandoer.';
  }catch{historyList.textContent='Kunne ikke hente kommandohistorikk.';}
 }
 history.addEventListener('toggle',()=>{if(history.open)void refreshHistory();});
 let current=null, sending=false, blockedUntil=0;
 function updateControl(){
  const fresh=current&&Date.now()-Date.parse(current.receivedAt)<10*60*1000;
  control.disabled=typeof command!=='function'||!fresh||sending||Date.now()<blockedUntil;
  control.textContent=current?(current.locked?'Lås opp':'Lås igjen'):'Låsestyring';
 }
 control.addEventListener('click',async()=>{
  updateControl();if(control.disabled)return;
  const desired=!current.locked;
  if(!window.confirm(desired?'Vil du låse igjen døren?':'Vil du låse opp døren?'))return;
  updateControl();if(control.disabled||!current||desired===current.locked)return;
  sending=true;blockedUntil=Date.now()+120000;updateControl();
  commandMessage.textContent='Sender kommando…';
  try{
   const sentAt=Date.now();
   const result=await command('POST',{action:'start',locked:desired});
   commandMessage.textContent=result.status==='requested'?'Kommando sendt. Venter på låsestatus…':'Ubekreftet kommando. Kontroller låsen.';
   for(let i=0;i<20;i++){
    await new Promise(resolve=>setTimeout(resolve,1500));
    const data=await api();
    if(data.status?.locked===desired&&Date.parse(data.status.receivedAt)>=sentAt){
     commandMessage.textContent=desired?'Låst – rapportert av Homey.':'Ulåst – rapportert av Homey.';
     blockedUntil=Math.max(sentAt+30000,Date.now());break;
    }
    if(i===19)commandMessage.textContent='Ingen bekreftet låsestatus. Kontroller låsen før nytt forsøk.';
   }
  }catch{commandMessage.textContent='Kommando ikke bekreftet. Kontroller låsen før nytt forsøk.';}
  finally{sending=false;updateControl();void refresh();}
 });
 function unknown(){locked.textContent='Ukjent';locked.closest('.gate-metric').dataset.level='unknown';battery.textContent='– %';battery.closest('.gate-metric').dataset.level='unknown';}
 async function refresh(){
  if(busy)return;
  busy=true;
  try{
   const data=await api(), s=data.status;
   current=s;updateControl();
   unknown();
   contact.textContent=s?'('+format(s.receivedAt)+')':'';
   const fresh=s&&Date.now()-Date.parse(s.receivedAt)<15*60*1000;
   summary.textContent=s?(fresh?'Tilkoblet':'Kontakt mistet'):'Ingen status';
   summary.style.color=fresh?'#60b982':s?'#ed7773':'';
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
   
   if(!testing&&message.textContent==='Kunne ikke hente dørlåsstatus.')message.textContent='';
  }catch{current=null;updateControl();unknown();summary.textContent='Ukjent';summary.style.color='';contact.textContent='';if(!testing)message.textContent='Kunne ikke hente dørlåsstatus.';}
  finally{busy=false;}
 }
 more.addEventListener('click',()=>{log.hidden=!log.hidden;more.textContent=log.hidden?'Vis mer':'Vis mindre';});
 button.disabled=typeof probe!=='function';
 button.addEventListener('click',async()=>{
  if(testing)return;
  testing=true;button.disabled=true;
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
  finally{testing=false;button.disabled=false;}
 });
 const visible=()=>!document.hidden&&panel.getClientRects().length>0;
 setInterval(()=>{if(visible()){refresh();void refreshHistory();}},5000);
 if(visible())refresh();
})();