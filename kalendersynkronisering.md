# Kalendersynkronisering for SKV138

Status 29.11.2026. Brukeren har prioritert denne løsningen foran Bomservice. Krav og teknisk gjennomgang er dokumentert. Implementering og publisering gjenstår. Faktiske Airbnb- og Booking.com-feeder må undersøkes før tolking av reservasjoner og blokkeringer ferdigstilles.

## Bookingflyt

Innstillinger får en sammenleggbar seksjon for kalendersynkronisering med Airbnb og Booking.com som hver sin kilde, siste vellykkede oppdatering, feilmelding, automatisk synkronisering og «Synkroniser nå». Importadresser inneholder adgang til kalenderdata og behandles som hemmeligheter. De lagres på serveren og utelates fra eksport av appdata og logger. En eventuell redigering viser maskert adresse. Bruk autentisert oppsett og servervalidering av støttede HTTPS-verter, omdirigeringer, responstype, tidsgrense og størrelse.

Nye identifiserte reservasjoner får «Til utfylling», plattform, datoer og standard innsjekk/utsjekk dersom kilden bare har datoer. Manglende navn og beløp vises som manglende. Bookingdato settes bare dersom den er kjent. Importtidspunkt lagres separat.

«Til utfylling» vises i Bookinger og kalenderen og blokkerer datoer i overlappskontroll og plattformeksport. Oppholdene inngår først i økonomi, prognoser, beleggstatistikk, oppgaver, varmevarsler, Homey-feed og fremtidig bookingstyrt bomtilgang når brukeren har fylt ut nødvendige felt og bekreftet bookingen. Grensesnittet viser antallet som trenger utfylling og tilbyr åpning i vanlig bookingskjema.

Bekreftelse validerer samme opplysninger som ordinær booking og fullfører lagringen før bruker får kvittering. Bekreftet booking følger vanlig flyt for betaling, kansellering og historikk. Eksisterende bookinger uten nytt statusfelt behandles som vanlige bookinger. «Kommende», «Aktiv» og «Utsjekket» beholdes som tidsbaserte visninger. Betalingsstatus håndteres separat.

## Import og avvik

- Identitet er kilde pluss hendelsens UID. Gjentatt synkronisering er idempotent.
- Første synkronisering forhåndsviser reservasjoner, blokkeringer og mulige treff mot allerede registrerte bookinger. Brukeren kan koble et treff til eksisterende booking. Lik dato alene gir ingen automatisk sammenslåing.
- Faktiske feeder må undersøkes for å skille reservasjoner fra manuelt blokkerte netter og speilede hendelser fra andre kalendere. Ukjente hendelser legges til gjennomgang og kan beholdes som en kalenderblokkering. De får ingen økonomi eller automatiske oppgaver.
- Kjente egne eksport-UID-er gjenkjennes. Kildespesifikk eksport unngår å sende en reservasjon tilbake til opprinnelsesplattformen. Eventuelle omskrevne UID-er og tredjepartsblokkeringer krever gjennomgang. En ukjent blokkering alene skal aldri automatisk bli en bekreftet booking.
- Endringer i importerte datoer vises med tidligere og nye verdier. Bekreftede bookinger krever gjennomgang før datoene endres. Utfylte navn, beløp, tilvalg og betalingsopplysninger bevares. Overlapp vises som konflikt.
- En hendelse som forsvinner fra en vellykket innhentet kalender merkes for gjennomgang. Manglende hendelse kan skyldes eksportens tidsvindu. Automatisk sletting eller kansellering utløses ikke av fravær.
- Nettverksfeil eller ugyldig kalender beholder siste vellykkede data og setter feilstatus.
- Foreslått startintervall er én time, med manuell synkronisering i tillegg. Ett pushvarsel per ny reservasjon etter lagring. Varsel sendes først fra aktivering og gjentas ikke for samme import. Første innlesing viser samlet resultat fremfor mange historiske varsler. Dette er foreslåtte standardvalg.

## Eksport

Dagens Homey-feed i backend-draft/netlify-functions/skv138-calendar.mjs bruker UTC-klokkeslett avledet fra Europe/Oslo og viser plattform eller Privat. Den skal beholde sin funksjon og eksisterende adresse. Opphold til utfylling utelates fra Homey frem til bekreftelse.

Airbnb og Booking.com får egne beskyttede eksportadresser med generisk tekst «Opptatt», stabile UID-er og datoer med eksklusiv sluttdato. De inkluderer faktiske private opphold, FINN, direktebookinger, relevante importerte reservasjoner og gjennomgåtte blokkeringer. Eksport til Airbnb utelater opprinnelige Airbnb-reservasjoner, og eksport til Booking.com utelater opprinnelige Booking.com-reservasjoner. Dette reduserer tilbakesynkronisering. Full håndtering av speilede hendelser verifiseres med faktiske feeder.

Feedene inneholder bare tilgjengelighet. Gjestenavn, beløp og kontaktinformasjon utelates. Kansellerte opphold ekskluderes. Adresser skal kunne tilbakekalles. Oppdateringsforsinkelser hos plattformene vises i hjelpeteksten uten å love sanntid.

## FINN

FINN-bookinger og private opphold registreres manuelt og inngår i eksport til Airbnb og Booking.com. Oppdatering av FINNs kalender gjøres manuelt. E-postimport og eventuell godkjent FINN-integrasjon vurderes senere.

## Teknisk gjennomgang

Gjeldende backend lagrer delt JSON-state i skv138_data med historikk, transaksjon, radlås og expectedVersion. Appen stopper ved skrivekonflikt. Automatisk synkronisering må utformes slik at et åpent appvindu ikke mister brukerens redigering eller overskriver importerte opplysninger.

Før implementering velges konkret lagringsmodell. Foretrukket vurderingsretning er egne tabeller for kilder og importhendelser og eksplisitt, transaksjonell kobling til booking ved import/bekreftelse. Eventuelle endringer i delt state beholder versjonskontroll, historikk og sikker oppdatering av klienten. Ingen fjerning av eksisterende konfliktbeskyttelse. En synkroniseringslås per kilde og unik UID hindrer parallelle duplikater.

Gjennomgå alle normale innganger som bruker bookingene, inkludert bookingAmounts, årstall, prognose, oppgaver, kalender, overlappskontroll, statistikk, Homey, pushplanlegging og MESK-utleiedekning. Status skal gi samme effekt fra disse inngangene.

## Arbeidsrekkefølge og kontroll

1. Undersøk en faktisk ICS-fil fra hver plattform, med reservasjon og eventuelt blokkert periode. Registrer felt og klassifiseringsregler uten persondata eller hemmelige adresser i GitHub.
2. Avslutt lagringsmodell og lag bakoverkompatibel migrering. Implementer parser, import, duplikatkontroll og sikker lagring med syntetiske data.
3. Implementer «Til utfylling», bekreftelse, kalenderblokkering og filtrering i alle beregninger og automatiske handlinger.
4. Legg til egne eksportfeeder, innstillinger og planlagt synkronisering. Kontroller rundtur med egne hendelser og speilede blokkeringer.
5. Kontroller dateringer, skuddår, sommertid, eksklusiv sluttdato, gjentatt import, første import, endret dato, avbrutt innhenting, manglende hendelse, eksisterende manuell booking og samtidige lagringer. Sjekk at eksisterende bekreftede bookinger oppfører seg som før.
6. Klargjør samlet release og nødvendige miljøverdier. Bruker godkjenner publisering. Deretter legges kalenderadresser inn via sikkert oppsett, og funksjonen kontrolleres med reelle kalendere.

## Gjenstående grunnlag

Faktiske ICS-eksempler fra Airbnb og Booking.com er nødvendig for å ferdigstille tolkingen. Private abonnementsadresser skal håndteres i det sikre oppsettet. Netlify trenger først å åpnes når release er klar. Bomservice gjenopptas etter kalenderarbeidet, med tidligere utkast på prep/skv138-bomservice.

## Faktisk kontroll av Booking.com-feed 29.11.2026

Brukerens oppgitte eksportadresse ble hentet med HTTP 200 og text/calendar. Adressen og tokenet er utelatt fra dokumentasjon og kode. Kalenderen inneholdt 22 hendelser. Samtlige hadde SUMMARY med teksten «CLOSED - Not available». Feltene var DTSTAMP, DTSTART, DTEND, UID, SUMMARY og ORGANIZER. DTSTART og DTEND brukte VALUE=DATE og inneholdt ingen klokkeslett. Ingen gjestenavn, beløp eller eksplisitte reservasjonsdetaljer ble observert.

Denne feeden gir per kontrolltidspunktet bare grunnlag for å importere utilgjengelige perioder. Plattformen som leverer feeden skal lagres som kilde og er alene utilstrekkelig grunnlag for å tilordne utleieplattform til en booking. Brukeren må avklare om kalenderen nå inneholder en faktisk Booking.com-reservasjon eller bare egne/synkroniserte blokkeringer. Dersom en kjent reservasjon også vises med samme generiske tekst, kreves manuell klassifisering eller annen reservasjonskilde før automatisk opprettelse av bookinger kan aktiveres. Ukjente perioder vises til gjennomgang og skal unngå å bli sendt tilbake som varige blokkeringer uten avklaring av opprinnelse og fjerning. Airbnb-eksempel gjenstår.

## Faktisk kontroll av Airbnb-feed 29.11.2026

Brukerens eksportadresse svarte HTTP 200 med text/calendar. Adressen og tokenet er utelatt fra dokumentasjon og kode. Fem hendelser ble observert. Én hadde SUMMARY «Reserved» og fire hadde «Airbnb (Not available)». Alle hadde DTSTAMP, DTSTART, DTEND, SUMMARY og UID. DTSTART og DTEND brukte VALUE=DATE. Reservasjonen hadde også DESCRIPTION med lenke til reservasjonen og et telefonrelatert felt. Beskrivelsens innhold er utelatt her.

Dette eksemplet støtter at «Reserved» kan opprette en Airbnb-booking til utfylling, mens «Airbnb (Not available)» behandles som blokkering som må vurderes for speiling. Datoene kommer uten klokkeslett, så bookingens standard innsjekk/utsjekk brukes. DESCRIPTION behandles som upålitelig tekst og vises aldri som rå HTML. Bare nødvendige og validerte reservasjonsopplysninger vurderes importert. Telefonopplysninger inngår ikke i tilgjengelighetseksporten.

Booking.com-avklaringen om kjente faktiske reservasjoner gjenstår. Plattformspesifikk klassifisering baseres på observerte hendelser og kontrolleres med syntetiske eksempler før publisering.

## Avklart av brukeren 29.11.2026 – Speiling fra Booking.com til Airbnb

Brukeren bekrefter at de fire «Airbnb (Not available)»-hendelsene i det undersøkte eksemplet er automatisk hentet fra Booking.com. Disse hendelsene representerer tilgjengelighet som allerede leveres av Booking.com-kilden og skal ikke opprette egne Airbnb-bookinger. Importen beholder kildedata og kan registrere koblingen som speilet tilgjengelighet uten ekstra kalenderoppføring eller dobbel eksport.

Denne avklaringen gjelder hendelsene i eksemplet. Fremtidige generiske Airbnb-blokkeringer kan også ha andre opphav og krever kildevurdering. Matchende datoer alene skal ikke gjøre en blokkering til en reservasjon. Eksisterende direkte synkronisering mellom plattformene må kartlegges før SKV138-eksport kobles til begge. Rundturstesten skal kontrollere at en blokkering kan fjernes ved kilden uten at speilingen holder datoene stengt.

Det er fortsatt uavklart om Booking.com-kalenderen inneholder faktiske reservasjoner. Dens «CLOSED - Not available» gir foreløpig bare grunnlag for utilgjengelige perioder. Bekreft en kjent reservasjon før klassifisering av Booking.com-reservasjoner ferdigstilles.

## Bekreftet med reservasjonsoversikt 29.11.2026 – Booking.com

Brukerens skjermbilde bekrefter faktiske Booking.com-reservasjoner. De to viste sommeroppholdene samsvarer med datoer i feeden, mens et desemberopphold med tre netter ligger inne i feeden som en lengre sammenhengende utilgjengelig periode på åtte netter. Alle disse feedhendelsene har den generiske teksten «CLOSED - Not available». Gjestenavn og eksakte personrelaterte data gjengis ikke her.

Dette erstatter tidligere åpent spørsmål om faktiske Booking.com-reservasjoner finnes. Feedens tilgjengelighetsperioder kan omfatte mer enn selve oppholdet. Den undersøkte feeden kan derfor ikke alene opprette Booking.com-bookinger med pålitelige inn- og utsjekksdatoer. Årsaken til den lengre perioden er ikke fastslått.

Revidert førsteversjon bruker Airbnb «Reserved» som booking til utfylling og Booking.com-feeden som utilgjengelighet til gjennomgang, med tydelig kilde og uten automatisk tilordnet opphold. Booking.com-reservasjoner registreres manuelt inntil eksportinnstilling for bare reservasjoner eller annen egnet reservasjonskilde er verifisert. Mulig e-postimport vurderes etter undersøkelse av en faktisk bookingbekreftelse. Plattformspesifikk eksport og opprinnelsessporing må håndtere generiske tilbakeførte blokkeringer uten å gjøre dem til nye opphold eller holde dem permanent stengt etter kansellering.
