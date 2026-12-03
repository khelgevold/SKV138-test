## Gjeldende status 03.12.2026 – publisert i PROD
Kalenderimport og plattformspesifikk eksport er publisert. Bruker bekreftet at privat opphold i SKV138 sperrer datoene på Airbnb og Booking.com. Sletting og frigjøring ved neste plattforminnhenting er fortsatt ikke bekreftet. Homey-kalender tidligere bekreftet av bruker. Automatisk import konfigurert hver time :07 Airbnb og :37 Booking.com når aktivert. Plattformreservasjoner kanselleres hos kilden; FINN manuelt, Vrbo utenfor omfang. Bookinger har nå Liste/Kalender som faner, Liste standard. PR #18 legger til pushnavigasjon til Bookinger (konkret booking når ID finnes); faktisk navigasjon ikke verifisert. Eldre klargjøringsstatus nedenfor er historikk.

---

## Gjeldende status 29.11.2026 – Kalenderrelease klargjort

Kalenderintegrasjon er implementert på `prep/skv138-calendar-sync` og lokalt kontrollert. Produksjonsgrenen og databasen er ennå på tidligere godkjent versjon. Kjøremiljøet kom tilbake og er brukt til å fullføre integrasjonen. Bomservice tas etter denne releasen.

Innstillinger → Kalenderinnstillinger samler krypterte importadresser for Airbnb og Booking.com, kildeaktivering, eksportmodusbekreftelse, status, manuell synkronisering, separate SKV138-eksportlenker og eksisterende Homey-lenke. Eierkontoen fra eksisterende pushoppsett administrerer kildene. Andre godkjente brukere kan se importinnboksen og registrere bookinger gjennom vanlig autorisert state-lagring.

Ikke registrerte reservasjoner vises i egen gruppe over filtrene i Bookinger, uavhengig av dato. Tom gruppe skjuler både overskrift og skillelinje. Etter utfylling og bekreftet lagring flyttes oppholdet til riktig datoperiode. Eksisterende bookinger kan kobles til en import. Importinnboksen er separat fra shared state, så uregistrerte opphold utelates fra økonomi, statistikk, oppgaver, varmevarsler, Homey og MESK-utleiedekning. De vises i kalenderen, blokkerer overlapp og inngår i plattformeksport. Serveren kontrollerer også overlapp mot uregistrerte reservasjoner ved nye og endrede opphold. Utleie kan registreres med én natt, med tidligere standardforslag beholdt.

Plattformeksportene deler bare opptatte netter med stabile UID-er. En reservasjon sendes til andre plattformer og utelates fra opprinnelsesplattformens eksport. Eksportloggen gjør at mulige speilinger og sammenslåtte tilbakeførte perioder krever gjennomgang. Manglende og kansellerte uregistrerte hendelser holder datoene blokkert frem til gjennomgang. Endringer i allerede registrerte opphold varsles i Bookinger og endrer ikke oppholdet automatisk. Gamle koblinger beholdes for å unngå gjenimport av slettede/kansellerte bookinger.

Automatisk innhenting er klargjort hver time, med Airbnb på minutt 7 og Booking.com på minutt 37. `SKV138_CALENDAR_SYNC_ENABLED=true` aktiverer dette. Funksjonene er forskjøvet og har korte tidsgrenser og tidsbudsjett for push. Kildebryterne må også være aktivert. Første import sender ingen gamle bookingvarsler. Senere nye reservasjoner bruker eksisterende pushabonnement, ett sendeforsøk per kilde/UID, og åpner Bookinger ved trykk. Manuell synkronisering bruker samme lagring og låsing som automatisk innhenting.

### Kontroller som er bestått

- `npm test` med 87 tester, inkludert 44 kalendertester.
- Produksjonsbygget med syntetisk upstream og faktisk offentlig app-origin. Samme-origin autentisering og nye klientmetoder er med i bygget. Genererte upstream-verdier er ikke endret i kildekoden.
- Modullasting av alle aktuelle Netlify-funksjoner og `git diff --check`.
- Lokal PostgreSQL-motor via PGlite med migrering, versjonssjekk, gjentatt import, kobling, endrede datoer, manglende hendelser og manuell klassifisering.
- Signerte syntetiske JWT-er og lokal HTTPS/JWKS mot faktiske serverhandlere, inkludert eier/annen godkjent bruker, kryptert lagring, registreringstransaksjon, avvisning av foreldet eller dobbel registrering og plattformavgrensede eksporttoken.
- Faktisk app-HTML i jsdom med gruppeplassering, filtre, tom skillelinje, økonomi før/etter registrering, én natt, ny redigering og venting på serverbekreftelse.
- Innhenting og push med syntetiske feeder og simulert pushleveranse mot lokal PostgreSQL. Første import er stille, ny UID varsles én gang, gjentatt innhenting lager ingen ny varsling og leverandørfeil beholder siste snapshot.

Kontrollene er lokale med eksempeldata. Faktisk Netlify-kjøring, Neon PROD, pushmottak, oppdatert Booking.com-feed etter modusbytte og iPhone-visning gjenstår etter publisering.

### Nødvendige handlinger før publisering

1. Brukeren kjører hele `backend-draft/calendar-migration-prod.sql` i Neon PROD som databaseeier. Migreringen legger til tre tabeller og runtime-rettigheter og kan kjøres igjen. Den endrer ingen eksisterende bookingdata. Appen forblir på gammel release inntil publisering. Bekreft kjøringen før ny kode tas i bruk.
2. Sett `SKV138_CALENDAR_ENCRYPTION_KEY` som hemmelig runtime-verdi i Netlify PROD. Verdien skal være 32 tilfeldige byte kodet som base64, og må beholdes på senere deploys. Opprett og overfør gjennom sikker innstillingsflyt. Ikke legg den i chat eller GitHub. Sett `SKV138_CALENDAR_SYNC_ENABLED=true`. Eksisterende database-, auth-, iCal- og pushverdier gjenbrukes.
3. Brukeren gir klarsignal til én samlet PROD-publisering. Ta med bare klargjort kalenderkode og dokumentasjon. Den genererte nettleserpakken lages av eksisterende produksjonsbyggekommando.
4. Kontroller innlogging og gamle bookinger. Sett opp importadresser fra eierkontoen. Første innlesing gir en gjennomgang av eksisterende opphold som kan kobles til importene.

### Overgang av plattformkoblinger

SKV138 blir navet. Behold dagens direkte synkronisering og Booking.coms eksport av bookede og stengte datoer til de nye SKV138-feedene er tilgjengelige og riktige opptatte perioder kan kontrolleres. Nye eksportlenker legges hos begge plattformer. Verifiser FINN/private opphold fra eksisterende SKV138-data og Airbnb-opphold før direkte Airbnb/Booking.com-koblinger fjernes. Endre deretter Booking.com til «Kun datoer som er booket», bekreft dette i Kalenderinnstillinger og hent feeden på nytt. Kontroller særlig en kjent reservasjon som tidligere var slått sammen med stengte netter. Vrbo inngår ikke. Hold gamle koblingsopplysninger tilgjengelige under overgangen slik at oppsettet kan gjenopprettes ved behov.

Eksisterende Homey-adresse og dens klokkeslettformat er beholdt. Kalenderadressene fra samtalen er ikke lagt i GitHub eller fylt inn i produksjonsdatabasen. Publisering og plattformomlegging gjenstår.

Tidligere notater nedenfor er historikk der de avviker fra denne statusen.

## Gjeldende arbeid 29.11.2026 – Kalenderlagring og serverendepunkt klargjort

Arbeidsgren er `prep/skv138-calendar-sync`. Kalenderparser/forhåndsvisning er fulgt opp med kryptert lagring av importadresser, en additiv SQL-migrering, lagringsmodul og et autorisert endepunkt for kildeoppsett, status, importinnboks og manuell synkronisering. Innstillinger og synkronisering er avgrenset til samme eierkonto som push. Eksisterende JWT- og tilgangslistekontroll gjenbrukes. Kalenderadressene hentes bare fra de undersøkte Airbnb/Booking.com-endepunktene, med tids- og størrelsesgrense og avvisning av omdirigering.

Importtabellene er separate fra delt state. Importlagring bruker transaksjon, en kortvarig sperre per kilde og kontroll av kildeversjonen etter nettverksinnhenting. Manglende hendelser flagges for gjennomgang. Bookingregistrering kobler hendelsen til bookingen i eksisterende shared-state-transaksjon. En utdatert eller allerede brukt hendelse gir konflikt. Vanlige bookinger uten importkobling krever ingen kalenderdatabasespørringer.

13 nye kontroller av lagringsflyten besto i tilgjengelig JavaScript-miljø med simulerte databasesvar, i tillegg til de 17 tidligere parserkontrollene. Syntaks i servermodulene er kontrollert. Node-spesifikke tester for AES-GCM, URL-validering og HTTP-innhenting er skrevet, men gjenstår å kjøre med Node. Reell PostgreSQL-kontroll, migrering og full apptest gjenstår. Kjøremiljøet var fortsatt utilgjengelig.

Neste del er integrasjon i Kalenderinnstillinger og Bookinger, separate tilgjengelighetsfeeder, kalender/overlapp, automatisk kjøring og importvarsling. Følg kravfilen. Node- og databasekontroll av klargjort serverdel må gjennomføres før publisering. Migreringen er bare lagret i GitHub, og skal først kjøres når releasen er klar og godkjent. Ny serverhemmelighet `SKV138_CALENDAR_ENCRYPTION_KEY` skal være 32 tilfeldige byte kodet som base64 og settes gjennom sikker runtime-konfigurasjon ved release. Behold nøkkelen ved senere deploys, siden den brukes til å dekryptere lagrede kilder. Ingen ekte kalenderadresser, token eller reservasjonsdata er lagt i kildekoden.

## Gjeldende avklaringer 29.11.2026 – Kalenderinnstillinger og registrering

Kalendersynkronisering prioriteres før Bomservice. All kalenderintegrasjon samles i Innstillinger → Kalenderinnstillinger i én sammenleggbar ramme. Her vises Airbnb-import, Booking.com-import, siste synkronisering/feil, «Synkroniser nå», egne eksportlenker til hver plattform og dagens egen iCal til Homey. Vrbo inngår ikke.

Nye importerte reservasjoner vises som «Ikke registrert» i en egen gruppe øverst under Bookinger. Gruppen vises uavhengig av dato, valgt periode og vanlige bookingfiltre og har skillelinje mot ordinære bookinger. Når gruppen er tom, skjules både gruppens overskrift og skillelinjen. Skillelinjen vises bare når listen inneholder minst én ikke registrert booking. Innen gruppen foreslås sortering etter ankomstdato. Registreringshandlingen heter «Registrer booking». Når nødvendige opplysninger er lagret og bekreftet av serveren, får bookingen registreringsstatus «Registrert» og flyttes til ordinær plass i dato- og periodevisningen. Eksisterende bookinger regnes som registrerte. Kommende/Aktiv/Utsjekket og betalingsstatus forblir separate opplysninger. Dersom en registrert booking havner utenfor valgt periode, gis en kort lagringskvittering med hvor den finnes.

Ikke registrerte reservasjoner blokkerer datoer og inngår i tilgjengelighetseksport. Beregninger, statistikk over utleie, oppgaver, varmevarsler, Homey og fremtidig gjestetilgang aktiveres ved registrering. Uklare kalenderblokkeringer behandles til gjennomgang og blir aldri automatisk bookinger.

Brukerens skjermbilde bekrefter at Booking.com tilbyr «Datoer som er booket og stengt» og «Kun datoer som er booket». Dagens første valg gjelder alle tilkoblinger. Planlagt import bruker siste valg, etter kontroll av faktisk feed. Overgang skjer når SKV138-eksporten er klar og kan overta blokkeringene for FINN og privat hos Airbnb og Booking.com. Først kontrolleres eksport og opptatte netter. Deretter byttes importkoblingene, direkte synkronisering mellom plattformene avvikles og Booking.com settes til kun bookede datoer. Eksisterende Vrbo-tilkobling kan brukeren håndtere separat. Sluttkontroll omfatter både opptatte og frigjorte datoer. SKV138 er navet.

### Implementeringsstatus

Kalenderparser og forhåndsvisning er klargjort i backend-draft/calendar-import.mjs med målrettede tester i calendar-import.test.mjs. 17 kontroller av faktisk kildekode og testtilfeller er kjørt i tilgjengelig JavaScript-miljø og besto. Vanlig Node-kjøring og full apptest gjenstår fordi kjøremiljøet var utilgjengelig. Funksjonaliteten er under implementering. Parseren er foreløpig frikoblet fra app og database.

Neste del er innboks og integrasjon i Bookinger/Kalenderinnstillinger, beskyttet lagring og synkronisering samt egne plattformfeeder. Importinndata må lagres adskilt fra delt app-state, slik at automatisk synkronisering ikke endrer shared-versjonen mens brukeren redigerer. Ved eksplisitt registrering kobles importhendelse og booking transaksjonelt med versjonskontroll. Lagringsmodell og migrering ferdigstilles før dette kobles inn.

Notatene nedenfor viser tidligere undersøkelser og gjelder der de samsvarer med denne gjeldende avklaringen.

# Kalendersynkronisering for SKV138

Status 29.11.2026. Brukeren har prioritert denne løsningen foran Bomservice. Krav og teknisk gjennomgang er dokumentert. Implementering og publisering gjenstår. Faktiske Airbnb- og Booking.com-feeder må undersøkes før tolking av reservasjoner og blokkeringer ferdigstilles.

## Bookingflyt

Innstillinger får en sammenleggbar seksjon for kalendersynkronisering med Airbnb og Booking.com som hver sin kilde, siste vellykkede oppdatering, feilmelding, automatisk synkronisering og «Synkroniser nå». Importadresser inneholder adgang til kalenderdata og behandles som hemmeligheter. De lagres på serveren og utelates fra eksport av appdata og logger. En eventuell redigering viser maskert adresse. Bruk autentisert oppsett og servervalidering av støttede HTTPS-verter, omdirigeringer, responstype, tidsgrense og størrelse.

Nye identifiserte reservasjoner får «Ikke registrert», plattform, datoer og standard innsjekk/utsjekk dersom kilden bare har datoer. Manglende navn og beløp vises som manglende. Bookingdato settes bare dersom den er kjent. Importtidspunkt lagres separat.

«Ikke registrert» vises i Bookinger og kalenderen og blokkerer datoer i overlappskontroll og plattformeksport. Oppholdene inngår først i økonomi, prognoser, beleggstatistikk, oppgaver, varmevarsler, Homey-feed og fremtidig bookingstyrt bomtilgang når brukeren har fylt ut nødvendige felt og bekreftet bookingen. Grensesnittet viser antallet som trenger utfylling og tilbyr åpning i vanlig bookingskjema.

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

Dagens Homey-feed i backend-draft/netlify-functions/skv138-calendar.mjs bruker UTC-klokkeslett avledet fra Europe/Oslo og viser plattform eller Privat. Den skal beholde sin funksjon og eksisterende adresse. Opphold ikke registrert utelates fra Homey frem til bekreftelse.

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
3. Implementer «Ikke registrert», bekreftelse, kalenderblokkering og filtrering i alle beregninger og automatiske handlinger.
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

Dette eksemplet støtter at «Reserved» kan opprette en Airbnb-booking ikke registrert, mens «Airbnb (Not available)» behandles som blokkering som må vurderes for speiling. Datoene kommer uten klokkeslett, så bookingens standard innsjekk/utsjekk brukes. DESCRIPTION behandles som upålitelig tekst og vises aldri som rå HTML. Bare nødvendige og validerte reservasjonsopplysninger vurderes importert. Telefonopplysninger inngår ikke i tilgjengelighetseksporten.

Booking.com-avklaringen om kjente faktiske reservasjoner gjenstår. Plattformspesifikk klassifisering baseres på observerte hendelser og kontrolleres med syntetiske eksempler før publisering.

## Avklart av brukeren 29.11.2026 – Speiling fra Booking.com til Airbnb

Brukeren bekrefter at de fire «Airbnb (Not available)»-hendelsene i det undersøkte eksemplet er automatisk hentet fra Booking.com. Disse hendelsene representerer tilgjengelighet som allerede leveres av Booking.com-kilden og skal ikke opprette egne Airbnb-bookinger. Importen beholder kildedata og kan registrere koblingen som speilet tilgjengelighet uten ekstra kalenderoppføring eller dobbel eksport.

Denne avklaringen gjelder hendelsene i eksemplet. Fremtidige generiske Airbnb-blokkeringer kan også ha andre opphav og krever kildevurdering. Matchende datoer alene skal ikke gjøre en blokkering til en reservasjon. Eksisterende direkte synkronisering mellom plattformene må kartlegges før SKV138-eksport kobles til begge. Rundturstesten skal kontrollere at en blokkering kan fjernes ved kilden uten at speilingen holder datoene stengt.

Det er fortsatt uavklart om Booking.com-kalenderen inneholder faktiske reservasjoner. Dens «CLOSED - Not available» gir foreløpig bare grunnlag for utilgjengelige perioder. Bekreft en kjent reservasjon før klassifisering av Booking.com-reservasjoner ferdigstilles.

## Bekreftet med reservasjonsoversikt 29.11.2026 – Booking.com

Brukerens skjermbilde bekrefter faktiske Booking.com-reservasjoner. De to viste sommeroppholdene samsvarer med datoer i feeden, mens et desemberopphold med tre netter ligger inne i feeden som en lengre sammenhengende utilgjengelig periode på åtte netter. Alle disse feedhendelsene har den generiske teksten «CLOSED - Not available». Gjestenavn og eksakte personrelaterte data gjengis ikke her.

Dette erstatter tidligere åpent spørsmål om faktiske Booking.com-reservasjoner finnes. Feedens tilgjengelighetsperioder kan omfatte mer enn selve oppholdet. Den undersøkte feeden kan derfor ikke alene opprette Booking.com-bookinger med pålitelige inn- og utsjekksdatoer. Årsaken til den lengre perioden er ikke fastslått.

Revidert førsteversjon bruker Airbnb «Reserved» som booking ikke registrert og Booking.com-feeden som utilgjengelighet til gjennomgang, med tydelig kilde og uten automatisk tilordnet opphold. Booking.com-reservasjoner registreres manuelt inntil eksportinnstilling for bare reservasjoner eller annen egnet reservasjonskilde er verifisert. Mulig e-postimport vurderes etter undersøkelse av en faktisk bookingbekreftelse. Plattformspesifikk eksport og opprinnelsessporing må håndtere generiske tilbakeførte blokkeringer uten å gjøre dem til nye opphold eller holde dem permanent stengt etter kansellering.
