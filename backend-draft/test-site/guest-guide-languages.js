const guestGuideLanguages = {
  nb: {name:'Norsk', labels:['Oppholdet mitt','Hyttepermen','Ting å gjøre','Tillegg','Før ankomst','Under oppholdet','Avreise i dag','Innsjekk kl.','Utsjekk kl.','Veibeskrivelse','Åpne bom','Inkludert','Språk']},
  en: {name:'English', labels:['My stay','Cabin guide','Things to do','Extras','Before arrival','During your stay','Departure day','Check-in at','Check-out at','Directions','Open gate','Included','Language']},
  de: {name:'Deutsch', labels:['Mein Aufenthalt','Hüttenhandbuch','Aktivitäten','Extras','Vor der Anreise','Während des Aufenthalts','Abreisetag','Check-in um','Check-out um','Anfahrt','Schranke öffnen','Inklusive','Sprache']},
  da: {name:'Dansk', labels:['Mit ophold','Hyttemanual','Oplevelser','Tilvalg','Før ankomst','Under opholdet','Afrejsedag','Indtjekning kl.','Udtjekning kl.','Kørselsvejledning','Åbn bommen','Inkluderet','Sprog']},
  fr: {name:'Français', labels:['Mon séjour','Guide du chalet','Activités','Options','Avant l’arrivée','Pendant le séjour','Jour du départ','Arrivée à','Départ à','Itinéraire','Ouvrir la barrière','Inclus','Langue']},
  nl: {name:'Nederlands', labels:['Mijn verblijf','Gids voor het huisje','Activiteiten','Extra’s','Vóór aankomst','Tijdens het verblijf','Dag van vertrek','Inchecken om','Uitchecken om','Routebeschrijving','Slagboom openen','Inbegrepen','Taal']}
};
const guestGuideLabelKeys = ['stay','guide','activities','extras','before','during','departure','checkin','checkout','directions','gate','included','language'];

function supportedGuestGuideLanguage(value) {
  const language = typeof value === 'string' ? value.trim().toLowerCase().split('-')[0] : '';
  const normalized = language === 'no' || language === 'nn' ? 'nb' : language;
  return Object.hasOwn(guestGuideLanguages, normalized) ? normalized : '';
}

function resolveGuestGuideLanguage(choice, bookingLanguage, browserLanguages = []) {
  return supportedGuestGuideLanguage(choice) || supportedGuestGuideLanguage(bookingLanguage) ||
    browserLanguages.map(supportedGuestGuideLanguage).find(Boolean) || 'en';
}

function guestGuideLabel(language, key) {
  return guestGuideLanguages[language].labels[guestGuideLabelKeys.indexOf(key)];
}
