const guestGuideTargetLanguages = Object.keys(guestGuideLanguages).filter(language => language !== 'nb');
let guestGuideTranslationTask = null;
let guestGuideTranslationNotice = '';
const guestGuideTranslationStatus = new EventTarget();

function guestGuidePending(language) {
  const saved = state.settings.guestGuideTranslations?.[language];
  return guestGuideSections(state.settings.guestGuideSections).filter(section => !section.hidden &&
    saved?.[section.id]?.revision !== guestGuideTranslationRevision(section));
}

function syncGuestGuideTranslations() {
  if (guestGuideTranslationTask) return guestGuideTranslationTask;
  guestGuideTranslationNotice = 'Oppdaterer oversettelser …';
  guestGuideTranslationTask = runGuestGuideTranslations().then(failed => {
    guestGuideTranslationNotice = failed ? 'Noen oversettelser venter. Prøv igjen etter at oversettelsestjenesten er tilgjengelig.' : 'Oversettelser oppdatert.';
  }, () => {
    guestGuideTranslationNotice = 'Oversettelser kunne ikke oppdateres. Du kan prøve igjen.';
  }).finally(() => {
    guestGuideTranslationTask = null;
    guestGuideTranslationStatus.dispatchEvent(new Event('change'));
  });
  guestGuideTranslationStatus.dispatchEvent(new Event('change'));
  return guestGuideTranslationTask;
}

async function runGuestGuideTranslations() {
  if (guestGuideTargetLanguages.every(language => !guestGuidePending(language).length)) return false;
  await skv138TestBridge.whenIdle();
  if (skv138TestBridge.getStatus().blocked) return true;
  const translate = window.parent.__SKV138_GUEST_TRANSLATE_API__;
  if (!translate) return true;

  const results = await Promise.all(guestGuideTargetLanguages.map(async language => {
    const pending = guestGuidePending(language);
    for (let offset = 0; offset < pending.length; offset += 4) {
      const batch = pending.slice(offset, offset + 4).map(section => ({
        id:section.id, revision:guestGuideTranslationRevision(section), ...guestGuideTranslationSource(section)
      }));
      let translated;
      try {
        ({translated} = await translate({target:language, sections:batch.map(({revision, ...section}) => section)}));
      } catch {
        return true;
      }
      const current = new Map(guestGuideSections(state.settings.guestGuideSections).map(section => [section.id, section]));
      const updates = {};
      for (const result of translated ?? []) {
        const original = batch.find(section => section.id === result.id);
        const latest = current.get(result.id);
        if (!original || !latest || guestGuideTranslationRevision(latest) !== original.revision) continue;
        updates[result.id] = {revision:original.revision, values:result.values};
      }
      if (!Object.keys(updates).length) continue;
      const previous = state.settings.guestGuideTranslations;
      state.settings.guestGuideTranslations = {
        ...previous, [language]:{...previous?.[language], ...updates}
      };
      if (!save()) {
        state.settings.guestGuideTranslations = previous;
        return true;
      }
      await skv138TestBridge.whenIdle();
      if (skv138TestBridge.getStatus().blocked) return true;
      guestGuideTranslationStatus.dispatchEvent(new Event('change'));
    }
    return false;
  }));
  return results.some(Boolean) || guestGuideTargetLanguages.some(language => guestGuidePending(language).length);
}
