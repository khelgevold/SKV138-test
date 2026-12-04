/* Initial Norwegian content for SKV138, based on the published Google Sites guide. */
const guestGuideDefaults = [
  ['arrival', 'guide', 'Ankomst og parkering', '4443 Tjørhom. Kjør mot Sinnes Fjellstue og fortsett forbi bygget mot hyttefeltet. Se kartet for den siste delen. Maks to biler ved hytta. Bruk fellesparkeringen ved behov.', 'https://sites.google.com/view/skv138/home-back/directions'],
  ['amenities', 'guide', 'Dette finnes på hytta', 'Toalettpapir, kjøkkenhåndklær, badehåndklær, håndsåpe og krydder. Oppvasktabletter ligger i avfallsskuffen.'],
  ['wifi', 'guide', 'Wi-Fi', 'Hvis nettet faller ut, trekk ut strømmen til Nokia-ruteren i vinduskarmen på soverommet i andre etasje, vent ca. 10 sekunder og koble den til igjen.'],
  ['kitchen', 'guide', 'Kjøkken, bad og drikkevann', 'Springvannet kan drikkes. Flytt kaffemaskinen fri fra overskapene før bruk. Vaskemaskin og tørketrommel står i boden i første etasje.'],
  ['equipment', 'guide', 'Oppvarming, bod og utstyr', 'Termostater og panelovner kan justeres manuelt. Ved, grillutstyr, snøskuffer og akematter finnes ved hytta eller i boden. Grillspyd ligger i skapet over platetoppen.'],
  ['safety', 'guide', 'Sikkerhetsutstyr', 'Brannslukningsapparatet står i boden i første etasje. Førstehjelpsutstyr ligger i øverste skuff på badet i første etasje.'],
  ['entertainment', 'guide', 'Underholdning og hund', 'Sonos virker når dere er på hyttas Wi-Fi. PlayStation, Wii og brettspill kan brukes. Logg ut av strømmetjenester før avreise. Hundeskålene kan stå på flisene i gangen.'],
  ['snow', 'guide', 'Brøyting og snørydding', 'Veiene brøytes ved behov. Hold gårdsplassen tilgjengelig. Terrassen måkes av gjestene ved behov.'],
  ['rules', 'guide', 'Husregler', 'Ta hensyn til naboene. Fester og røyking er ikke tillatt. Oppbevar ski ute eller i boden, og bruk alltid sengetøy. Gi verten beskjed hvis noe skades eller mangler.'],
  ['waste', 'guide', 'Avfall og kildesortering', 'Lever sortert avfall på fellesstasjonen, omtrent 350 meter etter bommen på høyre side når dere kjører ut.'],
  ['checkout', 'guide', 'Utsjekksliste', 'Start oppvaskmaskinen på Auto og tørk bort synlig søl.\nTa med matvarer og lever avfall på sorteringsstasjonen.\nLegg brukte håndklær ved vaskemaskinen.\nLukk vinduer og innerdører. Lås ytterdøren, terrassedøren og boden. Løft håndtaket på terrassedøren for å låse.\nSlå av lys og elektriske apparater.\nLegg nøkkelen tilbake i nøkkelboksen, bomåpneren på bordet og lånte heiskort på hyllen.'],
  ['alpine', 'winter', 'Alpint', 'Sirdal Fjellpark (Ålsheia og Tjørhomfjellet), Fidjeland og Ådneram. Lånekort ligger på hyllen mot stua og kjøkkenet.', 'https://fnugg.no/sirdal/'],
  ['ski', 'winter', 'Langrenn og aking', 'Langrennsløypene starter bak hytta. Akematter ligger i boden.'],
  ['trails', 'summer', 'Turer i Sirdal', 'Prøv Røseknuten, Kjerag eller stiene rett utenfor hytta. Det er også muligheter for sykling, bading og fisking.'],
  ['summer-activities', 'summer', 'Sommeraktiviteter', 'Klatrepark, mountain cart, frisbeegolf, golf og fotballgolf.'],
  ['shops', 'all-year', 'Butikker og spisesteder', 'Butikker, kaféer og spisesteder på Sinnes og Tonstad. Nærmeste dagligvare er Joker Sinnes.'],
  ['stamp', 'extras', 'Bruksanvisning for stamp', 'Les infoskrivet i hytta før stampen fylles, varmes opp eller brukes.'],
  ['linen', 'extras', 'Informasjon om sengetøy', 'Legg brukt sengetøy foran vaskemaskinen før avreise.'],
  ['charger', 'extras', 'Informasjon om elbillading', 'Elbilladeren står utenfor hytta.']
].map(([id, category, title, text, url = '']) => ({id, category, title, text, url, hidden:false}));

function guestGuideSections(saved) {
  return Array.isArray(saved) ? saved : guestGuideDefaults;
}

function guestGuideUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return '';
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
}

const guestGuideTranslationFields = ['title', 'text', 'imageAlt', 'attachmentLabel'];
function guestGuideTranslationSource(section) {
  return Object.fromEntries(guestGuideTranslationFields.map(field => [field, section[field] ?? '']));
}
function guestGuideTranslationRevision(section) {
  return JSON.stringify(guestGuideTranslationSource(section));
}
