(() => {
  const panel = document.getElementById('skvGateSettings');
  const api = window.parent.__SKV138_GATE_PROBE_API__;
  if (!panel || typeof api !== 'function') return;

  const button = panel.querySelector('[data-gate-test]');
  const status = panel.querySelector('[data-gate-status]');
  const log = panel.querySelector('[data-gate-log]');
  const start = panel.querySelector('[data-gate-start]');
  const received = panel.querySelector('[data-gate-received]');
  const formatTime = new Intl.DateTimeFormat('nb-NO', {
    timeZone: 'Europe/Oslo', dateStyle: 'short', timeStyle: 'medium',
  });
  let timer, busy = false, available = false, cooldownUntil = 0, showResult = false, hideResult;

  function render(test) {
    log.hidden = true;
    if (!test) {
      status.textContent = 'Ingen test er kjørt ennå.';
      return false;
    }
    start.textContent = 'Startet ' + formatTime.format(Date.parse(test.started_at));
    received.textContent = test.received_at
      ? 'Svar mottatt ' + formatTime.format(Date.parse(test.received_at))
      : '';
    if (test.received_at) {
      status.textContent = 'Telefonen svarte på testen.';
      return false;
    }
    const pending = Date.now() < Date.parse(test.expires_at);
    status.textContent = pending ? 'Venter på svar fra telefonen …' : 'Telefonen svarte ikke innen testfristen.';
    return pending;
  }

  async function update(run) {
    clearTimeout(timer);
    if (busy) return;
    busy = true;
    button.disabled = true;
    let again = false;
    try {
      if (run) { showResult = true; clearTimeout(hideResult); status.textContent = 'Sender test til telefonen …'; }
      const { test } = run ? await api('POST', { action: 'start' }) : await api('GET');
      available = true;
      cooldownUntil = test ? Date.parse(test.started_at) + 30_000 : 0;
      again = render(test);
      if (!showResult) status.textContent = '';
      else if (!again) { clearTimeout(hideResult); hideResult = setTimeout(()=>{showResult=false;status.textContent='';},10000); }
    } catch (error) {
      available = error.status !== 401 && error.status !== 403 && error.status !== 503;
      if (error.status === 401 || error.status === 403) {
        status.textContent = 'Bomtesten krever innlogging som eier.';
      } else if (error.code === 'test_webhook_not_configured') {
        status.textContent = 'Testmakroen er ikke koblet til SKV138 ennå.';
      } else if (error.status === 429) {
        cooldownUntil = Date.now() + 2_000;
        again = true;
        status.textContent = 'En test ble nylig startet. Henter status …';
      } else if (error.code === 'test_trigger_unconfirmed') {
        again = true;
        status.textContent = 'Sendingen kunne ikke bekreftes. Sjekker om telefonen svarer …';
      } else {
        status.textContent = 'Kunne ikke hente bomstatus. Gå ut av Adgang og tilbake for å prøve igjen.';
      }
    } finally {
      busy = false;
      const coolingDown = Date.now() < cooldownUntil;
      button.disabled = !available || coolingDown;
      if (panel.open && (again || coolingDown)) {
        timer = setTimeout(() => { if (panel.open) void update(false); },
          again ? 4000 : Math.max(100, cooldownUntil - Date.now()));
      }
    }
  }

  const phone = panel.querySelector('[data-gate-phone]');
  const phoneApi = window.parent.__SKV138_GATE_STATUS_API__;
  if (phone && typeof phoneApi === 'function') {
    const summary = panel.querySelector('[data-gate-phone-summary]');
    const contact = panel.querySelector('[data-gate-contact]');
    const details = phone.querySelector('[data-gate-phone-details]');
    const battery = phone.querySelector('[data-gate-phone-battery]');
    const power = phone.querySelector('[data-gate-phone-power]');
    const signal = phone.querySelector('[data-gate-phone-signal]');

    let readingPhone = false;
    async function updatePhone() {
      if (readingPhone) return;
      readingPhone = true;
      try {
        const { status: reading } = await phoneApi();
        details.hidden = !reading;
        if (!reading) {
          summary.style.color = '';
          summary.textContent = 'Ukjent';
          contact.textContent = '';
          return;
        }
        const date = new Date(reading.receivedAt);
        const day = new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',dateStyle:'short'});
        const time = new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',timeStyle:'short'});
        contact.textContent = '(' + (day.format(date) === day.format(new Date()) ? time.format(date) : formatTime.format(date)) + ')';
        summary.textContent = reading.fresh ? '● Tilkoblet' : '● Frakoblet';
        summary.style.color = reading.fresh ? '#55b980' : '#ed7773';
        battery.textContent = reading.batteryPercent + ' %';
        power.textContent = reading.externalPower === true
          ? 'Tilkoblet' : reading.externalPower === false ? 'Frakoblet' : 'Ukjent';
        const dbm = reading.cellSignalStrength;
        const fill = phone.querySelector('[data-battery-fill]');
        if (fill) fill.setAttribute('width', String(Math.max(0, Math.min(12, Number(reading.batteryPercent) * .12 || 0))));
        const bars = dbm == null ? 0 : dbm >= -85 ? 4 : dbm >= -105 ? 2 : 1;
        phone.querySelectorAll('[data-signal-bar]').forEach((bar,i)=>bar.classList.toggle('filled',i<bars));
        signal.textContent = dbm == null ? 'Ukjent' : dbm >= -85 ? 'God' : dbm >= -105 ? 'Middels' : 'Svak';
        signal.title = dbm == null ? '' : dbm + ' dBm';
        battery.closest('.gate-metric').dataset.level = !reading.fresh ? 'warn' : reading.batteryPercent < 20 ? 'bad' : reading.batteryPercent < 40 ? 'warn' : 'good';
        power.closest('.gate-metric').dataset.level = !reading.fresh ? 'warn' : reading.externalPower === true ? 'good' : reading.externalPower === false ? 'bad' : 'warn';
        signal.closest('.gate-metric').dataset.level = !reading.fresh || dbm == null ? 'warn' : dbm >= -85 ? 'good' : dbm >= -105 ? 'warn' : 'bad';
      } catch (error) {
        details.hidden = true;
        summary.style.color = '';
        summary.textContent = error.status === 401 || error.status === 403
          ? 'Telefonstatus krever innlogging som eier.'
          : 'Kunne ikke hente telefonstatus.';
      } finally {
        readingPhone = false;
      }
    }
    panel.addEventListener('toggle', () => { if (panel.open) void updatePhone(); });
    if (panel.open) void updatePhone();
  }

  panel.addEventListener('toggle', () => {
    if (panel.open) void update(false);
    else clearTimeout(timer);
  });
  button.addEventListener('click', () => void update(true));
  if (panel.open) void update(false);
})();

(() => {
  const panel=document.getElementById('skvGateSettings');
  const api=window.parent.__SKV138_GATE_OPEN_API__;
  if (!panel || typeof api!=='function') return;
  const button=panel.querySelector('[data-gate-open]');
  const status=panel.querySelector('[data-gate-open-status]');
  const log=panel.querySelector('[data-gate-open-log]');
  const count=panel.querySelector('[data-gate-open-count]');
  const more=panel.querySelector('[data-gate-open-more]');
  const fmt=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',dateStyle:'short',timeStyle:'short'});
  const dayFmt=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',dateStyle:'short'});
  const timeFmt=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',timeStyle:'short'});
  const labels={requested:'Forespurt',call_started:'Anrop startet – fysisk åpning ubekreftet',failed:'Feilet',unconfirmed:'Ubekreftet'};
  let busy=false, expanded=false, timer, rows=[], sendError='', queued=false, configured=false, healthy=false, countdown;
  function render(){
    log.replaceChildren();
    for(const entry of rows.slice(0,100)){
      const p=document.createElement('p');
      const date=new Date(entry.requested_at);
      p.textContent=(dayFmt.format(date)===dayFmt.format(new Date())?timeFmt.format(date):fmt.format(date))+' · '+(entry.source==='admin'?'Admin':'Gjest')+' · '+(labels[entry.status]||'Ukjent');
      log.append(p);
    }
    if(!rows.length)log.textContent='Ingen forespørsler registrert.';
    log.hidden=!expanded;
    more.textContent=expanded?'Vis mindre':'Vis mer';
  }
  async function refresh(start=false){
    clearTimeout(timer);
    if(busy){if(start){queued=true;button.disabled=true;}return;}
    busy=true;if(start)button.disabled=true;
    let enabled=false;
    try{
      if(start){
        sendError='';status.textContent='Sender åpneforespørsel …';
        try{await api('POST',{action:'start'});}
        catch(e){sendError=e.status===429?'Vent minst 30 sekunder mellom forespørsler.':'Åpneforespørselen feilet (HTTP '+(Number(e.status)||'ukjent')+'). Ikke gjenta automatisk.';}
      }
      const result=await api('GET');
      rows=result.requests||[];
      count.textContent='· '+result.today+' i dag';
      render();
      const last=rows[0];
      configured=result.configured; healthy=true;
      const cooling=remainingSeconds()>0;
      enabled=result.configured&&!cooling;
      if(!result.configured)status.textContent='Åpnemakroen er ikke konfigurert.';
      else if(sendError)status.textContent=sendError;
      else status.textContent='';
    }catch{healthy=false;status.textContent='Kunne ikke hente bomloggen. Åpning er deaktivert.';}
    finally{
      busy=false;button.disabled=!enabled;
      if(queued){queued=false;if(enabled&&panel.open){void refresh(true);return;}}
      if(panel.open)timer=setTimeout(()=>void refresh(),5000);
    }
  }
  function remainingSeconds(){
    const latest=Math.max(0,...rows.map(r=>Math.max(Date.parse(r.requested_at)||0,Date.parse(r.claimed_at)||0)));
    return Math.max(0,Math.ceil((latest+30000-Date.now())/1000));
  }
  function tick(){
    const remaining=remainingSeconds();
    button.textContent=remaining?'Vent '+remaining+' sekunder':'Åpne bom';
    if(remaining)button.disabled=true;
    else if(!busy&&healthy&&configured)button.disabled=false;
  }
  panel.addEventListener('toggle',()=>{clearInterval(countdown);if(panel.open){tick();countdown=setInterval(tick,1000);}});
  if(panel.open)countdown=setInterval(tick,1000);
  more.addEventListener('click',()=>{expanded=!expanded;render();});
  button.addEventListener('click',()=>void refresh(true));
  panel.addEventListener('toggle',()=>{if(panel.open)void refresh();else clearTimeout(timer);});
  if(panel.open)void refresh();
})();
