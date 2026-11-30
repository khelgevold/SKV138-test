/* Calendar inbox stays separate from shared booking state until successful registration. */
(() => {
  const api = window.parent.__SKV138_CALENDAR_API__;
  if (typeof api !== 'function') return;
  let data = { events: [], sources: [], exports: {}, isOwner: false };
  let lastRefresh = 0;
  let loaded = false, opening = false, saving = false, refreshing = false;
  let message = 'Henter kalenderstatus …';
  const style = document.createElement('style');
  style.textContent = `#calendarPending[hidden],#calendarChanges[hidden]{display:none!important}
    #bookinger.v16-booking-detail>#calendarPending,#bookinger.v16-booking-detail>#calendarChanges{display:none!important}
    #calendarPending{margin-bottom:20px}#calendarPending hr{border:0;border-top:1px solid var(--line);margin:24px 0}
    .calendar-source{border-top:1px solid var(--line);padding:16px 0}.calendar-source input[type=url]{width:100%}
    .calendar-source .check{display:flex;align-items:center;gap:8px}.calendar-source .check input{width:auto}
    .calendar-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.calendar-message{white-space:pre-wrap;overflow-wrap:anywhere}
    .calendar-review-row{border-top:1px solid var(--line);padding:12px 0}`;
  document.head.appendChild(style);

  const same = (a, b) => a && b && a.platform === b.platform && a.uid === b.uid;
  const reservation = event => ['reservation', 'cancelled'].includes(event.kind) || event.approved;
  const pending = () => data.events.filter(event => !event.booking_id && !event.ignored &&
    reservation(event) && (!event.reflected || event.approved)).sort((a, b) => a.start.localeCompare(b.start));
  const changed = () => data.events.filter(event => event.booking_id && (() => {
    const booking = state.bookings.find(item => String(item.id) === event.booking_id);
    return booking && !booking.cancelled && Number(booking.calendarImport?.revision) !== Number(event.revision);
  })());
  const when = value => value ? new Date(value).toLocaleString('nb-NO', { timeZone: 'Europe/Oslo' }) : 'Aldri';
  function errorMessage(error) {
    if (error?.code === 'encryption_not_configured') return 'Krypteringsnøkkelen for kalender mangler eller har feil format i Netlify.';
    if (error?.code === 'Calendar storage unavailable') return 'Serveren fikk ikke lagret kalenderen i databasen.';
    if (error?.status === 409) return 'Kalenderen er endret eller opptatt. Oppdater siden og prøv igjen.';
    if (['invalid_source', 'invalid_source_settings'].includes(error?.code)) return 'Kontroller kalenderadressen og innstillingene.';
    if (['invalid_feed', 'incomplete_feed', 'unsupported_date', 'unsupported_recurrence'].includes(error?.code)) return 'Kalenderfilen har et format som krever gjennomgang.';
    if (error?.status === 401) return 'Logg inn på nytt for å hente kalenderen.';
    if (error?.status === 403) return 'Denne handlingen krever eiertilgang.';
    return 'Kalendertjenesten er utilgjengelig. Sist innleste opplysninger beholdes.';
  }

  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    try {
      data = await api('GET');
      loaded = true; lastRefresh = Date.now();
      message = '';
      renderPending();
      renderCalendar();
    } catch (error) { message = errorMessage(error); }
    finally { refreshing = false; renderSettingsStatus(); }
  }

  function renderSettingsStatus() {
    const status = $('calendarSyncStatus');
    if (status) status.textContent = message;
  }

  function settings(force = false) {
    const card = $('v15CalendarSettings');
    if (!card) return;
    let controls = $('calendarSyncControls');
    if (!controls) {
      controls = document.createElement('div'); controls.id = 'calendarSyncControls';
      // Insert inside the existing accordion, retaining the Homey copy control.
      const summary = card.querySelector('summary');
      (summary?.parentElement || card).appendChild(controls);
      const label = document.createElement('h3'); label.textContent = 'Egen iCal til Homey';
      card.querySelector('button')?.before(label);
    }
    if (!force && controls.querySelector('input') && controls.contains(document.activeElement)) return;
    controls.innerHTML = '<p id="calendarSyncStatus" class="hint calendar-message" role="status"></p>' +
      '<p class="hint">' + (data.automaticSyncEnabled ? 'Automatisk synkronisering hver time.' : 'Automatisk synkronisering er ikke aktivert.') + ' Plattformene henter SKV138-kalenderen etter sin egen oppdateringsplan.</p>';
    for (const platform of ['Airbnb', 'Booking.com']) {
      let source = data.sources.find(item => item.platform === platform);
      const group = document.createElement('div'); group.className = 'calendar-source';
      group.innerHTML = '<h3>' + esc(platform) + '</h3><p class="sub">Sist oppdatert ' + esc(when(source?.last_success_at)) +
        (source?.last_error ? ' · Synkronisering feilet' : '') + '</p>';
      if (data.isOwner) {
        const form = document.createElement('form');
        form.noValidate = true;
        form.innerHTML = '<label>Importer kalenderadresse<input type="url" autocomplete="off" placeholder="' +
          (source ? 'Adresse lagret · lim inn for å endre' : 'Lim inn iCal-adresse') + '"></label>' +
          '<label class="check"><input type="checkbox" name="enabled" ' + (source?.enabled ? 'checked' : '') + '> Aktiver import</label>' +
          (platform === 'Booking.com' ? '<label class="check"><input type="checkbox" name="reservationsOnly" ' +
            (source?.reservations_only ? 'checked' : '') + '> Booking.com eksporterer kun datoer som er booket</label>' +
            '<p class="hint">Bekreft dette etter at eksportvalget er endret hos Booking.com.</p>' : '') +
          '<div class="calendar-actions"><button class="primary" type="submit">Lagre</button><button type="button" data-sync>Synkroniser nå</button></div>';
        const status = document.createElement('p');
        status.className = 'hint calendar-message';
        status.setAttribute('role', 'status');
        const sync = form.querySelector('[data-sync]');
        form.querySelector('.calendar-actions').after(status);
        form.onsubmit = async event => {
          event.preventDefault();
          const addressField = form.querySelector('input[type=url]');
          const address = addressField.value.trim();
          const button = form.querySelector('button[type=submit]');
          if ((!address && !source) || (address && !addressField.validity.valid)) {
            status.textContent = 'Lim inn en gyldig iCal-adresse.';
            addressField.focus();
            return;
          }
          button.disabled = true;
          status.textContent = 'Lagrer …';
          try {
            const saved = await api('PUT', { platform, ...(address ? { address } : {}),
              expectedVersion: Number(source?.version || 0), enabled: form.elements.enabled.checked,
              reservationsOnly: platform === 'Booking.com' && form.elements.reservationsOnly.checked });
            source = saved.source;
            data.sources = [...data.sources.filter(item => item.platform !== platform), source];
            addressField.value = '';
            addressField.placeholder = 'Adresse lagret · lim inn for å endre';
            sync.disabled = !source.enabled;
            status.textContent = 'Kalenderinnstillinger lagret.';
          } catch (error) { status.textContent = errorMessage(error); }
          finally { button.disabled = false; }
        };
        sync.disabled = !source?.enabled;
        sync.onclick = async () => {
          sync.disabled = true;
          status.textContent = 'Synkroniserer …';
          try {
            await api('POST', { action: 'sync', platform });
            await refresh();
            group.querySelector('.sub').textContent = 'Sist oppdatert ' + when(
              data.sources.find(item => item.platform === platform)?.last_success_at);
            status.textContent = 'Kalenderen er oppdatert.';
          } catch (error) { status.textContent = errorMessage(error); }
          finally { sync.disabled = !source?.enabled; }
        };
        group.appendChild(form);
        const copy = document.createElement('button'); copy.type = 'button'; copy.textContent = 'Kopier SKV138-kalender til ' + platform;
        copy.disabled = !data.exports[platform];
        copy.onclick = async () => {
          try { await navigator.clipboard.writeText(data.exports[platform]); message = 'Kalenderadresse kopiert.'; }
          catch { message = data.exports[platform]; }
          renderSettingsStatus();
        };
        group.appendChild(copy);
      }
      controls.appendChild(group);
    }
    const review = data.events.filter(event => !event.booking_id && !event.ignored &&
      (!reservation(event) || (event.reflected && !event.approved)));
    if (review.length) {
      const section = document.createElement('details');
      const summary = document.createElement('summary'); summary.textContent = 'Kalenderhendelser til gjennomgang (' + review.length + ')';
      section.appendChild(summary);
      for (const item of review) {
        const row = document.createElement('div'); row.className = 'calendar-review-row';
        row.innerHTML = '<strong>' + esc(item.platform) + '</strong><div class="sub">' + esc(fmt(item.start)) + ' – ' + esc(fmt(item.end)) +
          (item.reflected ? ' · Mulig speiling fra SKV138' : item.missing ? ' · Borte fra kildekalenderen' : ' · Blokkering') + '</div>';
        if (data.isOwner) {
          if (!item.missing && item.kind !== 'cancelled') actionButton(row, 'Dette er en reservasjon', () => reviewEvent(item, 'reservation'));
          actionButton(row, 'Avvis import', () => reviewEvent(item, 'ignore'));
        }
        section.appendChild(row);
      }
      controls.appendChild(section);
    }
    renderSettingsStatus();
  }

  function actionButton(parent, label, action) {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    button.onclick = action; parent.appendChild(button); return button;
  }
  async function reviewEvent(item, decision) {
    if (!confirm(decision === 'ignore' ? 'Avvise denne kalenderhendelsen fra importen?' :
      'Bekrefter du at dette er en ekte reservasjon på ' + item.platform + '?')) return;
    try {
      await api('POST', { action: 'review', decision, platform: item.platform, uid: item.uid, revision: Number(item.revision) });
      await refresh(); settings(true);
    } catch (error) { alert(errorMessage(error)); }
  }

  function renderPending() {
    let group = $('calendarPending');
    if (!group) {
      group = document.createElement('div'); group.id = 'calendarPending';
      ($('bookingTypeFilters') || $('v16BookingPeriod'))?.before(group);
      if (!group.parentNode) $('bookingList').before(group);
    }
    const items = pending();
    group.hidden = !items.length;
    group.replaceChildren();
    if (items.length) {
      const title = document.createElement('h2'); title.textContent = 'Ikke registrert'; group.appendChild(title);
      for (const item of items) {
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = '<div class="row"><strong>' + esc(item.platform) + '</strong><span class="status">Ikke registrert</span></div>' +
          '<p class="sub">' + esc(fmt(item.start)) + ' – ' + esc(fmt(item.end)) + '</p>';
        if (item.missing || item.kind === 'cancelled') {
          const note = document.createElement('p'); note.className = 'notice';
          note.textContent = 'Hendelsen er endret eller borte fra kildekalenderen. Kontroller reservasjonen før datoene frigjøres.';
          card.appendChild(note);
        } else {
          actionButton(card, 'Registrer booking', () => openImport(item));
          const preview = window.parent.__SKV138_CALENDAR_PREVIEW__([item], state.bookings)[0];
          const matches = (preview.candidates || []).map(id => state.bookings.find(booking => booking.id === id));
          for (const booking of matches) actionButton(card, 'Koble til ' + booking.name, () => linkExisting(item, booking));
        }
        if (data.isOwner) actionButton(card, 'Avvis import', () => reviewEvent(item, 'ignore'));
        group.appendChild(card);
      }
      group.appendChild(document.createElement('hr'));
    }
    let changes = $('calendarChanges');
    if (!changes) { changes = document.createElement('div'); changes.id = 'calendarChanges'; group.after(changes); }
    changes.replaceChildren();
    const updates = changed();
    const ambiguous = data.events.filter(event => !event.booking_id && !event.ignored && event.reflected &&
      !event.approved && event.kind === 'reservation' && !event.missing);
    changes.hidden = !updates.length && !ambiguous.length;
    for (const item of ambiguous) {
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML = '<strong>Kalenderimport til gjennomgang</strong><p class="sub">' + esc(item.platform) + ' · ' +
        esc(fmt(item.start)) + ' – ' + esc(fmt(item.end)) + ' · Datoene overlapper med en tidligere SKV138-eksport.</p>';
      if (data.isOwner) {
        actionButton(card, 'Dette er en reservasjon', () => reviewEvent(item, 'reservation'));
        actionButton(card, 'Avvis import', () => reviewEvent(item, 'ignore'));
      }
      changes.appendChild(card);
    }
    for (const item of updates) {
      const booking = state.bookings.find(value => String(value.id) === item.booking_id);
      const card = document.createElement('div'); card.className = 'card';
      card.innerHTML = '<strong>Kalenderendring · ' + esc(booking.name) + '</strong><p class="sub">' +
        (item.missing ? 'Reservasjonen finnes ikke lenger i kildekalenderen.' : item.kind === 'cancelled' ?
          'Kilden melder kansellering.' : 'Kildens datoer er ' + esc(fmt(item.start)) + ' – ' + esc(fmt(item.end))) + '</p>';
      actionButton(card, 'Åpne booking', () => v16OpenBooking(booking.id));
      actionButton(card, 'Behold registrerte opplysninger', () => acknowledge(item, booking));
      changes.appendChild(card);
    }
  }

  function openImport(item) {
    if (saving) return;
    v16BookingOrigin = 'bookinger';
    show('bookinger');
    opening = true;
    selected = null;
    try { bookingForm(null); } finally { opening = false; }
    skvCalendarRegistration = { platform: item.platform, uid: item.uid, revision: Number(item.revision) };
    $('bp').value = item.platform; $('bp').disabled = true;
    $('bs').value = item.start; $('be').value = item.end;
    $('bs').readOnly = true; $('be').readOnly = true;
    $('bookingDate').value = ''; $('bookingDate').required = true;
    $('bg').value = ''; $('bg').required = true;
    $('bookingForm').querySelector('h2').textContent = 'Registrer booking';
    const submit = $('bookingForm').querySelector('.form-actions .primary');
    if (submit) submit.textContent = 'Registrer booking';
  }
  async function afterSaved() {
    await skv138TestBridge.whenIdle();
    if (skv138TestBridge.getStatus().blocked) return false;
    skvCalendarRegistration = null;
    await refresh();
    return true;
  }
  async function linkExisting(item, booking) {
    if (saving || !confirm('Koble importen til den eksisterende bookingen for ' + booking.name + '?')) return;
    saving = true;
    try {
      booking.calendarImport = { platform: item.platform, uid: item.uid, revision: Number(item.revision) };
      if (save() && await afterSaved()) finishRegistration(booking);
    } finally { saving = false; }
  }
  function finishRegistration(booking) {
    selected = null;
    v16BookingPeriod = stamp(booking.end, booking.checkout) < new Date() ? 'past' : 'upcoming';
    bookingTypeFilter = 'rental';
    renderBookings();
    window.scrollTo(0, 0);
  }
  async function acknowledge(item, booking) {
    if (saving || !confirm('Beholde de registrerte opplysningene og markere kalenderendringen som gjennomgått?')) return;
    saving = true;
    try {
      booking.calendarImport.revision = Number(item.revision);
      if (save()) await afterSaved();
      renderBookings();
    } finally { saving = false; }
  }

  const baseSettings = renderSettings;
  renderSettings = function () { baseSettings(); settings(); };
  const baseBookings = renderBookings;
  renderBookings = function () {
    baseBookings();
    if (!$('bookingForm')) { skvCalendarRegistration = null; }
    renderPending();
    if (Date.now() - lastRefresh > 60_000 && !refreshing && !$('bookingForm')) void refresh();
    for (const card of $('bookingList').querySelectorAll('.booking-card')) {
      if (card.querySelector('.registration-status')) continue;
      const status = document.createElement('span'); status.className = 'sub registration-status'; status.textContent = 'Registrert';
      card.appendChild(status);
    }
  };
  const baseForm = bookingForm;
  bookingForm = function (booking) {
    if (!opening) { skvCalendarRegistration = null; }
    baseForm(booking);
  };
  const baseSave = saveBooking;
  saveBooking = async function (id = null) {
    const link = skvCalendarRegistration;
    if (!link) return baseSave(id);
    if (saving) return;
    if (!$('bookingDate').value || !$('bg').value.trim()) {
      alert('Fyll inn bookingdato og brutto leieinntekt før registrering.'); return;
    }
    saving = true;
    const before = state.bookings.length;
    try {
      baseSave(id);
      if (state.bookings.length === before) return;
      const created = state.bookings.find(booking => same(booking.calendarImport, link));
      if (created && await afterSaved()) {
        finishRegistration(created);
      }
    } finally { saving = false; }
  };
  const baseStays = v10Stays;
  v10Stays = function () {
    return [...baseStays(), ...pending().filter(event => !same(event, skvCalendarRegistration)).map(event => ({
      id: 'calendar-' + data.events.indexOf(event), kind: 'calendar', platform: event.platform,
      name: 'Ikke registrert · ' + event.platform, start: event.start, end: event.end,
      checkin: state.settings.checkin, checkout: state.settings.checkout,
    }))];
  };
  const baseOpenStay = openCalendarStay;
  openCalendarStay = function (kind, id) {
    if (kind !== 'calendar') return baseOpenStay(kind, id);
    const item = data.events[Number(String(id).replace('calendar-', ''))];
    if (item) { show('bookinger'); if (!item.missing) openImport(item); }
  };
  const baseNew = newBooking;
  newBooking = function () {
    if (saving) return;
    if (!loaded) { alert('Vent til kalenderopplysningene er hentet før du oppretter en booking.'); return; }
    return baseNew();
  };
  const basePrivate = newPrivateStay;
  newPrivateStay = function (...args) {
    if (saving) return;
    if (!loaded) { alert('Vent til kalenderopplysningene er hentet før du oppretter et opphold.'); return; }
    return basePrivate(...args);
  };
  renderBookings(); renderSettings();
  void refresh().then(settings);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !$('bookingForm')) void refresh().then(settings);
  });
  window.addEventListener('focus', () => {
    if (!$('bookingForm') && !$('calendarSyncControls')?.contains(document.activeElement)) void refresh().then(settings);
  });
})();
