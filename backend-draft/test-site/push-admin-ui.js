(() => {
  const card=document.getElementById('skvPushCard');
  if(!card)return;
  const root=document.createElement('div');
  root.style.cssText='display:grid;gap:12px;margin-top:12px;min-width:0';
  card.querySelector('[data-push-controls]').append(root);
  const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;parent?.append(n);return n};
  const date=v=>v?new Date(v).toLocaleString('nb-NO',{timeZone:'Europe/Oslo'}):'Ikke registrert';
  const api=(method,body)=>window.parent.__SKV138_PUSH_ADMIN_API__(method,body);
  let busy=false;
  async function load(){
    if(busy)return;
    busy=true;
    root.replaceChildren();
    el('p','Henter pushvarsler …',root);
    try{
      const data=await api('GET');
      root.replaceChildren();
      el('strong',data.subscription?.updated_at?'Pushabonnement registrert':'Ingen pushabonnement registrert',root);
      el('p',data.sendingEnabled?'Sending aktivert på server':'Sending deaktivert på server',root);
      const refresh=el('button','Oppdater status',root);refresh.onclick=load;
      for(const category of ['Bom','Dørlås','Homey','Hyttevarme','Elbillader','Bookinger og kalender','Oppgaver']){
        const group=el('details',null,root);group.className='settings-accordion';
        el('summary',category,group);
        const types=data.types.filter(t=>t.category===category);
        if(!types.length)el('p',category==='Homey'||category==='Hyttevarme'?'Eventuelle direkte Homey-varsler administreres i Homey. Ingen integrerte varslingstyper ennå.':'Ingen integrerte varslingstyper ennå.',group);
        for(const t of types){
          const d=el('details',null,group);d.style.cssText='padding:10px 0;border-bottom:1px solid #ddd';
          const p=t.preferences||{};
          el('summary',t.title.replace(/^SKV138: /,'')+' · '+(t.critical||p.enabled!==false?'Aktiv':'Av'),d);
          el('p','Sist sendt: '+date(t.latest?.last_sent),d);
          el('p','Sist mottatt: '+date(t.latest?.last_received),d);
          el('p','Sist åpnet: '+date(t.latest?.last_opened),d);
          const enabled=el('input',null,el('label',t.critical?'Kritisk – alltid aktiv ':'Aktiv ',d));enabled.type='checkbox';enabled.checked=t.critical||p.enabled!==false;enabled.disabled=t.critical;enabled.style.width='auto';
          const title=el('input',null,el('label','Tittel',d));title.maxLength=120;title.value=p.title_override??t.title;
          const body=el('textarea',null,el('label','Melding',d));body.maxLength=240;body.rows=3;body.value=p.body_override??t.body;body.style.width='100%';
          if(t.id==='task-reminder')el('small','{taskTitle} erstattes med oppgavenavnet.',d);
          if(t.id==='calendar-new-booking')el('small','{platform} erstattes med bookingplattformen.',d);
          const actions=el('div',null,d);actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
          const msg=el('p','',d);msg.setAttribute('role','status');
          const buttons=[];
          function action(label,fn){const b=el('button',label,actions);buttons.push(b);b.onclick=async()=>{buttons.forEach(x=>x.disabled=true);try{await fn();msg.textContent='OK';}catch(e){msg.textContent='Kunne ikke gjennomføre ('+(e.status||'feil')+').';}finally{buttons.forEach(x=>x.disabled=false)}}}
          action('Lagre',async()=>{await api('POST',{action:'save',typeId:t.id,enabled:enabled.checked,title:title.value===t.title?null:title.value,body:body.value===t.body?null:body.value});d.querySelector('summary').textContent=t.title.replace(/^SKV138: /,'')+' · '+(enabled.checked?'Aktiv':'Av')});
          action('Standardtekst',async()=>{await api('POST',{action:'reset',typeId:t.id});title.value=t.title;body.value=t.body;enabled.checked=true;d.querySelector('summary').textContent=t.title.replace(/^SKV138: /,'')+' · Aktiv'});
          action('Testvarsel',async()=>{await api('POST',{action:'test',typeId:t.id})});
          el('small','Test bruker lagrede innstillinger.',d);
        }
      }
      const history=el('details',null,root);history.className='settings-accordion';el('summary','Varslingshistorikk',history);
      if(!data.history.length)el('p','Ingen registrerte varsler ennå.',history);
      for(const h of data.history){
        const line=el('div',null,history);line.style.cssText='padding:8px 0;border-bottom:1px solid #ddd';
        el('strong',(h.is_test?'TEST · ':'')+(data.types.find(t=>t.id===h.type_id)?.title||h.type_id),line);
        el('p',date(h.created_at)+' · '+(h.opened_at?'Åpnet':h.received_at?'Mottatt':h.failed_at?'Mislykket':h.sent_at?'Sendt':'Uavklart'),line);
      }
    }catch(e){root.replaceChildren();el('p','Pushadministrasjon er ikke tilgjengelig.',root);el('button','Prøv igjen',root).onclick=load;}
    finally{busy=false}
  }
  card.addEventListener('toggle',()=>{if(card.open&&!root.childNodes.length)load()});
  if(card.open)load();
})();
