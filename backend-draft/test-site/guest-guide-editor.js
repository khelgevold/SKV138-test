function openGuestGuideEditor() {
  const draft = structuredClone(guestGuideSections(state.settings.guestGuideSections));
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Rediger gjesteportal');
  dialog.style.cssText = 'width:min(94%,680px);max-height:90dvh;overflow:auto;border:1px solid #ccc;border-radius:12px;padding:16px';
  const categories = {guide:'Hyttepermen', winter:'Vinter', summer:'Sommer', 'all-year':'Hele året', extras:'Tillegg'};
  const heading = document.createElement('h2');
  heading.textContent = 'Gjesteportal';
  const list = document.createElement('div');
  const footer = document.createElement('div');
  footer.className = 'form-actions';
  const form = document.createElement('form');
  const action = (label, run) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = run;
    return button;
  };
  function renderSections(openId) {
    list.replaceChildren();
    draft.forEach((section, index) => {
      const row = document.createElement('details');
      row.open = openId === section.id;
      const summary = document.createElement('summary');
      summary.textContent = section.title;
      row.append(summary);
      const field = (label, control) => {
        const wrapper = document.createElement('label');
        wrapper.append(label, control);
        row.append(wrapper);
      };
      const title = document.createElement('input');
      title.value = section.title;
      title.maxLength = 100;
      title.oninput = () => { section.title = title.value; summary.textContent = title.value; };
      field('Tittel', title);
      const body = document.createElement('textarea');
      body.rows = 4;
      body.maxLength = 5000;
      body.value = section.text;
      body.oninput = () => { section.text = body.value; };
      field('Tekst', body);
      function textField(key, label, type = 'text') {
        const input = document.createElement('input');
        input.type = type;
        input.value = section[key] ?? '';
        input.oninput = () => { section[key] = input.value; };
        field(label, input);
      }
      textField('url', 'Ekstern lenke (valgfritt)', 'url');
      textField('imageUrl', 'Bildeadresse (valgfritt)', 'url');
      textField('imageAlt', 'Beskrivelse av bildet');
      textField('attachmentUrl', 'Lenke til vedlegg (valgfritt)', 'url');
      textField('attachmentLabel', 'Navn på vedlegget');
      if (!guestGuideDefaults.some(item => item.id === section.id) || section.category !== 'extras') {
        const category = document.createElement('select');
        Object.entries(categories).filter(([id]) => id !== 'extras').forEach(([id, label]) => category.add(new Option(label, id)));
        category.value = section.category;
        category.onchange = () => { section.category = category.value; };
        field('Vises under', category);
      }
      const hidden = document.createElement('input');
      hidden.type = 'checkbox';
      hidden.checked = section.hidden;
      hidden.onchange = () => { section.hidden = hidden.checked; };
      field('Skjul for gjesten', hidden);
      const move = offset => {
        const target = index + offset;
        [draft[index], draft[target]] = [draft[target], draft[index]];
        renderSections(section.id);
      };
      const up = action('Flytt opp', () => move(-1));
      const down = action('Flytt ned', () => move(1));
      up.disabled = index === 0;
      down.disabled = index === draft.length - 1;
      row.append(up, down);
      list.append(row);
    });
  }
  footer.append(action('Ny seksjon', () => {
    const id = 'guide-' + crypto.randomUUID();
    draft.push({id, category:'guide', title:'Ny seksjon', text:'', url:'', hidden:false});
    renderSections(id);
    list.lastElementChild.scrollIntoView({block:'nearest'});
  }), action('Avbryt', () => dialog.close()));
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'primary';
  submit.textContent = 'Lagre endringer';
  footer.append(submit);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const retry = action('Oppdater oversettelser', syncGuestGuideTranslations);
  function refreshTranslationStatus() {
    const pending = guestGuideTargetLanguages.map(language => {
      const count = guestGuidePending(language).length;
      return count ? guestGuideLanguages[language].name + ' (' + count + ')' : '';
    }).filter(Boolean);
    status.textContent = [guestGuideTranslationNotice, pending.length ? 'Venter: ' + pending.join(', ') : 'Alle språk er oppdatert.'].filter(Boolean).join(' ');
    retry.disabled = Boolean(guestGuideTranslationTask) || !pending.length;
    submit.disabled = Boolean(guestGuideTranslationTask);
  }
  guestGuideTranslationStatus.addEventListener('change', refreshTranslationStatus);
  refreshTranslationStatus();
  form.onsubmit = event => {
    event.preventDefault();
    const sections = draft.map(({title, url, imageUrl, imageAlt, attachmentUrl, attachmentLabel, ...section}) => ({
      ...section, title:title.trim(), url:url?.trim() ?? '', imageUrl:imageUrl?.trim() ?? '',
      imageAlt:imageAlt?.trim() ?? '', attachmentUrl:attachmentUrl?.trim() ?? '',
      attachmentLabel:attachmentLabel?.trim() ?? ''
    }));
    if (sections.some(section => !section.title || [section.url, section.imageUrl, section.attachmentUrl].some(url => url && !guestGuideUrl(url)))) {
      alert('Alle seksjoner må ha en tittel. Bruk HTTPS for lenker, bilder og vedlegg.');
      return;
    }
    const previous = state.settings.guestGuideSections;
    state.settings.guestGuideSections = sections;
    if (save()) {
      refreshTranslationStatus();
      syncGuestGuideTranslations();
    }
    else if (previous === undefined) delete state.settings.guestGuideSections;
    else state.settings.guestGuideSections = previous;
  };
  form.append(list, footer, status, retry);
  dialog.append(heading, form);
  dialog.addEventListener('close', () => {
    guestGuideTranslationStatus.removeEventListener('change', refreshTranslationStatus);
    dialog.remove();
  }, {once:true});
  document.body.append(dialog);
  renderSections();
  dialog.showModal();
}
