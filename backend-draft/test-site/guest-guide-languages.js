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

const guestGuideFixedKeys = [
  'gateHelp','gateSms','gatePhone','gateHost','link','attachment','stamp','linen','charger',
  'perStay','perSet','add','quantity','pay','thanks','receipts','receiptWindow','chargeTotal',
  'sample','expired','contact','cancelled','cancelReceiptWindow','summerActivities','winterActivities',
  'preview','season','winter','summer','after','expiryOption','countdown','exampleStay','heroCabin','heroValley','portal'
];
const guestGuideFixedLabels = {
  nb: [
    'Får du ikke opp bommen?','Send SMS med åpnekommandoen til bommens SMS-nummer.','Ring nummeret som står på bommen.','Ring Krister.','Åpne lenke','Åpne vedlegg','Stamp','Sengetøy med håndklær','Elbillading',
    'per opphold','per sett','Legg til','Velg antall','Bestill og betal','Takk for oppholdet','Kvitteringer','Stripe-kvitteringer vises her i 30 dager etter utsjekk.','Totalt ladet',
    'eksempelverdi','Gjestelenken er utløpt','Ta kontakt med verten hvis du har spørsmål om oppholdet.','Oppholdet er kansellert','Eventuelle Stripe-kvitteringer er tilgjengelige i 30 dager etter kansellering.','Se sommeraktiviteter','Se vinteraktiviteter',
    'Forhåndsvisning','Sesong','Vinter','Sommer','Etter utsjekk','Etter 30 dager','5 dager til ankomst','Eksempelopphold','Illustrasjon av fjellhytte i vinterlandskap','Illustrasjon av fjellandskap','Gjesteportal'
  ],
  en: [
    'Trouble opening the gate?','Text the opening command to the gate’s SMS number.','Call the number shown on the gate.','Call Krister.','Open link','Open attachment','Hot tub','Bed linen and towels','EV charging',
    'per stay','per set','Add','Choose quantity','Book and pay','Thank you for staying','Receipts','Stripe receipts are available here for 30 days after checkout.','Total energy charged',
    'example value','Your guest link has expired','Contact your host if you have questions about your stay.','Your stay has been cancelled','Any Stripe receipts are available for 30 days after cancellation.','See summer activities','See winter activities',
    'Preview','Season','Winter','Summer','After checkout','After 30 days','5 days until arrival','Sample stay','Illustration of a mountain cabin in winter','Illustration of a mountain landscape','Guest portal'
  ],
  de: [
    'Die Schranke öffnet sich nicht?','Senden Sie den Öffnungsbefehl per SMS an die Schranke.','Rufen Sie die Nummer an, die an der Schranke steht.','Rufen Sie Krister an.','Link öffnen','Anhang öffnen','Badefass','Bettwäsche und Handtücher','E-Auto laden',
    'pro Aufenthalt','pro Set','Hinzufügen','Anzahl wählen','Buchen und bezahlen','Danke für Ihren Aufenthalt','Belege','Stripe-Belege sind hier 30 Tage nach dem Auschecken verfügbar.','Insgesamt geladen',
    'Beispielwert','Ihr Gästelink ist abgelaufen','Bei Fragen zu Ihrem Aufenthalt wenden Sie sich an Ihren Gastgeber.','Ihr Aufenthalt wurde storniert','Stripe-Belege sind bis zu 30 Tage nach der Stornierung verfügbar.','Sommeraktivitäten ansehen','Winteraktivitäten ansehen',
    'Vorschau','Saison','Winter','Sommer','Nach dem Auschecken','Nach 30 Tagen','Noch 5 Tage bis zur Anreise','Beispielaufenthalt','Illustration einer Berghütte im Winter','Illustration einer Berglandschaft','Gästeportal'
  ],
  da: [
    'Kan du ikke åbne bommen?','Send åbningskommandoen som SMS til bommens SMS-nummer.','Ring til nummeret på bommen.','Ring til Krister.','Åbn link','Åbn vedhæftet fil','Vildmarksbad','Sengetøj og håndklæder','Opladning af elbil',
    'pr. ophold','pr. sæt','Tilføj','Vælg antal','Bestil og betal','Tak for dit ophold','Kvitteringer','Stripe-kvitteringer kan ses her i 30 dage efter udtjekning.','Opladet i alt',
    'eksempelværdi','Dit gæstelink er udløbet','Kontakt værten, hvis du har spørgsmål om opholdet.','Dit ophold er aflyst','Eventuelle Stripe-kvitteringer er tilgængelige i 30 dage efter aflysning.','Se sommeraktiviteter','Se vinteraktiviteter',
    'Forhåndsvisning','Sæson','Vinter','Sommer','Efter udtjekning','Efter 30 dage','5 dage til ankomst','Eksempelophold','Illustration af en fjeldhytte om vinteren','Illustration af et fjeldlandskab','Gæsteportal'
  ],
  fr: [
    'La barrière ne s’ouvre pas ?','Envoyez la commande d’ouverture par SMS au numéro de la barrière.','Appelez le numéro indiqué sur la barrière.','Appelez Krister.','Ouvrir le lien','Ouvrir la pièce jointe','Bain nordique','Draps et serviettes','Recharge de véhicule électrique',
    'par séjour','par lot','Ajouter','Choisir la quantité','Réserver et payer','Merci pour votre séjour','Reçus','Les reçus Stripe sont disponibles ici pendant 30 jours après votre départ.','Énergie totale rechargée',
    'valeur indicative','Votre lien invité a expiré','Contactez votre hôte pour toute question sur votre séjour.','Votre séjour a été annulé','Les éventuels reçus Stripe restent disponibles pendant 30 jours après l’annulation.','Voir les activités estivales','Voir les activités hivernales',
    'Aperçu','Saison','Hiver','Été','Après le départ','Après 30 jours','Arrivée dans 5 jours','Exemple de séjour','Illustration d’un chalet de montagne en hiver','Illustration d’un paysage de montagne','Portail voyageurs'
  ],
  nl: [
    'Gaat de slagboom niet open?','Sms het openingscommando naar het sms-nummer van de slagboom.','Bel het nummer dat op de slagboom staat.','Bel Krister.','Link openen','Bijlage openen','Hottub','Beddengoed en handdoeken','Elektrische auto opladen',
    'per verblijf','per set','Toevoegen','Aantal kiezen','Boeken en betalen','Bedankt voor je verblijf','Betaalbewijzen','Stripe-betaalbewijzen zijn hier 30 dagen na het uitchecken beschikbaar.','Totaal geladen',
    'voorbeeldwaarde','Je gastenlink is verlopen','Neem contact op met je gastheer als je vragen hebt over je verblijf.','Je verblijf is geannuleerd','Eventuele Stripe-betaalbewijzen zijn 30 dagen na annulering beschikbaar.','Bekijk zomeractiviteiten','Bekijk winteractiviteiten',
    'Voorbeeldweergave','Seizoen','Winter','Zomer','Na het uitchecken','Na 30 dagen','Nog 5 dagen tot aankomst','Voorbeeldverblijf','Illustratie van een berghuisje in de winter','Illustratie van een berglandschap','Gastenportaal'
  ]
};

function guestGuideFixedLabel(language, key) {
  return guestGuideFixedLabels[language][guestGuideFixedKeys.indexOf(key)];
}
