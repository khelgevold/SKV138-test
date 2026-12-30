## 30.12.2026 – Samlerelease i prep/guest-details-20261230

Første del bygget fra PROD 9001333. Ikke publisert. Bruker kommer med flere punkter. Fortsett i samme prep-gren og vent med Netlify og produksjon til eksplisitt godkjenning. Booking.com-prisplan og større prosjekt avventer.

Utleiebookinger har fornavn, valgfritt etternavn og valgfri nasjonalitet (landkode). Eksisterende name beholdes som fullt navn for kompatibilitet. Eldre navn foreslås delt ved første mellomrom, kan korrigeres. Ingen automatisk tildeling av land. Flagg på bookingkort og detaljvisning. Meldingsmaler støtter {fornavn}, {etternavn} og eksisterende {gjest} uten flagg. Norge, Nederland, Tyskland og Danmark øverst etter «Ikke oppgitt», deretter skillelinje og øvrige land alfabetisk på norsk. 4/4 gjestetester OK. Ingen SQL. Innlogget mobilkontroll gjenstår. Les utviklingsregler.md.

---

## 28.12.2026 – Prosentgrunnlag og mobiltilpasning publisert

PROD 8096ca821b01a1fa4ee644195412b2fd4bdb2c41, Netlify 6b325f2eeb5cadbff88137eb publisert på https://skv138.helgevold.no. 11/11 målrettede tester og GitHub Actions 52296225879 godkjent på identisk kode i prep. Ingen databaseendring. Bruker informert om å stoppe builds.

Neste steg er brukerkontroll av prosent per produkt i årsvisning og Total samt datofelt og skrift på iPhone. Ikke publiser på nytt. Booking.com og større prosjekt avventer. Les utviklingsregler.md. Prep-notatet nedenfor beskriver nå publisert funksjonalitet.

---

## 28.12.2026 – Oppfølging av tilleggsprodukter i prep/addon-shares-20261228

Klargjort fra 2553fda. Ikke publisert. Be om godkjenning før én samlet deploy. Bruker har vist statistikk og innstillinger i PROD. Nye prosentgrunnlag per produkt fra første gyldige bestilling, bookingdato med ankomst som reserve, samme startdato i alle ankomstår og Total. Ingen grunnlag vises med strek. Estimatlinje og to infotekster fjernet fra statistikk, bookingkortet beholder merking. Kompakt datofelt og justert overskrift. Ingen endring av priser, beløp eller database. 11/11 lokale tester OK, inkludert prisperioder. Mobilvisning må kontrolleres på iPhone etter publisering. Booking.com og større prosjekt avventer.

---

## 28.12.2026 – Tilleggsprodukter publisert i PROD

Bruker godkjente publisering. Funksjonell commit a6d2dfeb5dfb8e42975a39ba22c399a554b9a10f, Netlify 6b3216e4f3d2796f4f5ef301 bekreftet publisert på https://skv138.helgevold.no. GitHub Actions 52252296810 success for 47c8dca med identisk Git-tre (enhetstester, syntaks, bygg og eksport). Ingen SQL eller manuell endring av reelle data. Bruker bedt om å stoppe builds.

Neste steg er innlogget brukerkontroll av priser, automatiske pakker, bookingkort og Brutto/Netto. Ikke publiser på nytt. Booking.com og større prosjekt avventer. Les utviklingsregler.md og kravene i prep-notatet under, som nå er historikk.

---

## 28.12.2026 – Tilleggsprodukter i prep/addons-20261228

Basert på PROD 0a09be9. Kun klargjort, ikke publisert eller brukergodkjent. Neste steg er å kontrollere GitHub Actions, innhente eksplisitt godkjenning, åpne Netlify for én samlet deploy og teste innlogget. Følg utviklingsregler.md. Booking.com og større prosjekt avventer.

Bruker har avklart at bookingdato styrer prisen. Første periode fra 01.02.2026 med stamp 1 000, sengetøy 150 per pakke og elbillading 250 kr. Manglende bookingdato gir merket estimat etter ankomstdato. Ingen pris før første periode uten registrert pris. Tidligere lagrede priser (inkludert eventuell gammel automatisk utfylling) og manuelle pakker beholdes. Ny sentral historikk i settings.addonPeriods. Tomt pakkefelt følger gjester. Bookingkort og statistikk bruker felles beregning, ankomstår, adskilt fra økonomi. Ingen SQL-endring.

9/9 målrettede Node-tester og simulert skjemakontroll OK. Visuell og innlogget kontroll gjenstår. Sjekk innstillinger, pakker og beløp, estimat, statistikk Brutto/Netto. Eldre instrukser nedenfor om å avklare datoer er utgått.

---

# Start neste chat – SKV138 Admin

Fortsett SKV138 Admin i eksisterende GitHub-repo `khelgevold/SKV138-test`, kun PROD-gren `release/skv138-prod` / https://skv138.helgevold.no (Netlify, Neon, Better Auth). Les HELE `utviklingsregler.md`, nyeste status øverst i `project.md`, `fremdriftsplan.md`, `parkeringsplassen.md` og relevant faktisk PROD-kode. Les `SKV138-prisplan-2027.md` når Booking.com-prisplanen tas opp; eldre tabell er kun utkast. 

Siste funksjonelle release `bb0a03d` er publisert, 98/98 automatiske tester og GitHub Actions success. Tester 1, 2 og 4 er godkjent av bruker; test 3 avdekket ønsket forenkling av tilleggsprodukter. Utbetalingsregistrering fungerer – ikke gjenta utsatt test. Ingen øvrige feil rapportert. Start med neste, avgrensede release for sentral prisstyring og sengetøypakker (se kravene nedenfor). Avklar kun reelt manglende beslutninger, spesielt virkningsdato/historiske priser. Jobb selvstendig i prep-gren, test med syntetiske data, ikke endre reelle data eller publiser før min eksplisitte godkjenning. Samle alle endringer i én Netlify-produksjonsdeploy og gi beskjed når Netlify skal åpnes. Større prosjekt og Booking.com-prisplan parkeres til jeg ber om dem.

## Gjeldende status – siste release publisert og brukertestet

**28.12.2026 – PROD-release `bb0a03d9690cd1acc72808f7e73a0db9c8762a34`**, publisert i Netlify deploy `6b31a8c819f67487df193613`. Repo `khelgevold/SKV138-test`, gren `release/skv138-prod`, https://skv138.helgevold.no. GitHub Actions 52192324909 success; 98/98 automatiske tester. Ingen SQL-endring. Én produksjonsdeploy; brukeren ble bedt om å stoppe Netlify-builds etter publisering (ikke særskilt bekreftet).

### Funksjonell godkjenning fra bruker
- Test 1: alle fem kontrollpunkter OK – Bookinger som startside, aktive først, utsjekkede ubetalte deretter, feilaktige kalendervarsler borte, direkte utbetalingsknapp.
- Test 2: bruker bekrefter «Registrer utbetaling fungerer». Ikke gjenta tidligere avventende utbetalingstest. Ingen nye avvik rapportert.
- Test 3: skjermbilder bekrefter produktstatistikk, prisinnstillinger og bookingfelter; bruker ønsker forenkling av prisgrunnlag og pakkeantall (neste release). Ikke hevde at ønsket ny løsning allerede er implementert eller at alle fem delkontroller ble særskilt bekreftet.
- Test 4: sjekklister med flytting, gjennomstreking og angre fungerer, godkjent.
- Ingen øvrige feil rapportert. Oppretthold godkjent funksjonalitet.

### Neste release – avtalt, ikke implementert
1. Sentral prisstyring for tilleggsprodukter under Innstillinger. Utgangspunkt registrert i brukerens skjermbilde: Stamp 1 000 kr per opphold; Sengetøy 150 kr per pakke; Elbillading 250 kr per opphold. Prisversjon med virkningsdato; endringer skal oppdatere prisgrunnlaget fra den aktuelle virkningsdatoen, ikke retroaktivt endre historiske priser. Anbefalt ankomstdato som felles skjæringsdato (ikke særskilt godkjent); avklar startdato for første historiske prisperiode og eventuelle eldre avvik hvis prisene ikke alltid har vært like. Bruk ikke gjetninger om faktisk betalte beløp.
2. Fjern ordinære redigerbare produktprisfelt per booking. Bruk sentral prishistorikk; bevar eventuelle eksisterende eksplisitte registrerte priser/data og håndter migrering bakoverkompatibelt, uten overskriving eller tap. Ingen dobbeltregistrering. Fremtidig beregning er ikke bekreftet betaling, behold korrekt merking.
3. Sengetøy: når valgt, default lik antall gjester (også eksisterende bookinger uten pakkeantall). Manuell overstyring av pakkeantall skal være mulig; behold eksplisitt registrert antall. Ikke endre avhukinger, gjesteantall eller automatisering. Bruker ønsker minst mulig vedlikehold.
4. Vis automatisk beregnet tilleggsbeløp på bookingkortet (uten redigerbare prisfelt). Statistikk viser antall og prosent per produkt, totalt antall sengetøypakker, sum per produkt og samlet tilleggsinntekt. Inkluder kommende i samme år som ankomst, utelat kansellerte og private, samme tall på Brutto og Netto. Ikke legg til sideinntekter i leieinntekt, utbetaling, skatteberegning eller eksisterende økonomitotaler. Uavklart prisgrunnlag merkes presist.
5. Test historiske/kommende bookinger, endring av sentral pris med virkningsdato, pakkeantall/overstyring, brukergrensesnitt, Brutto/Netto, og at økonomi og andre bookingfunksjoner er uendret. Bruk prep-gren fra faktisk nyeste PROD-head, syntetiske data og én samlet release etter eksplisitt godkjenning. Ikke åpne Netlify eller deploy før brukeren godkjenner.

### Prisplan og større arbeid
Se `SKV138-prisplan-2027.md` for siste skjermbildebaserte FINN/Airbnb-priser, gebyrer og eldre anbefalingsgrunnlag. Booking.com-prisplan er parkert til senere denne uken og ikke endelig vedtatt/innlagt. Ikke bland denne prisplanen for utleie med sentral prisstyring av tilleggsprodukter. Større Homey-/sikkerhetsarbeid, gjesteportal og automatisk prisavviksanalyse fortsatt parkert; se fremdriftsplan.md og parkeringsplassen.md. 

---

## 28.12.2026 – små forbedringer i Bookinger, Statistikk og sjekklister (PREP)

Avtalt samlet release, basert på PROD `8bd6a8aa`. Prep-gren `prep/booking-addons-checklists-20261228`. Ingen merge, PROD-deploy, SQL eller endring av reelle bookinger i denne fasen.

- Bookinger åpner som standard ved appstart; pushnavigasjon beholdes. Aktive opphold (også private) vises først, deretter utsjekkede utleiebookinger som avventer utbetaling, så kommende opphold. Utbetalingsknapp på kortet åpner eksisterende registreringsskjema med dato; ingen automatisk utbetaling eller endret beløps-/skatteberegning. Etter registrering ligger bookingen under Tidligere. Periodefilteret heter Aktuelle.
- Kalenderimport: når en koblet reservasjonsdato stemmer med gjennomført booking og hendelsen er borte fra kilden etter utsjekk, skjules det misvisende varselet også for allerede registrerte avvik. Eksplisitt kansellering, avvikende datoer og manglende aktive/fremtidige reservasjoner varsles fortsatt. Ingen automatisk endring i booking, iCal eller økonomi.
- Statistikk: antall bookinger og bookingandel for Stamp/Sengetøy/Elbillading; også registrerte sengetøypakker. Beregnede sideinntekter holdes utenfor leieinntekt, utbetaling og skatt og vises identisk i Brutto/Netto. Hver booking telles én gang etter ankomstår, inkludert kommende, ekskludert private og kansellerte. Standardpriser lagres i Innstillinger for fremtidige opphold; lagrede bookingpriser beholdes. Ukjent historisk pris/antall vises som ukjent, ikke som null eller dagens pris. Fremtidige uregistrerte priser kan estimeres. Nye valgfrie JSON-felt `settings.addonPrices` og `booking.addonDetails` (pris per opphold/pakke og pakkeantall); eksisterende avhukinger for automatikk uendret.
- Sjekklister: uferdige først, ferdige under skillelinje med gjennomstreking, angre tilbake i opprinnelig malrekkefølge. Gjelder eksisterende klargjøring/etterkontroll, ingen ny sjekkliste for privatopphold.

Kontroller: 98/98 lokale Node-tester bestått (inkludert 6 nye regel-/integrasjonskontroller); inline og eksterne endrede JS-filer syntakskontrollert. Lokal Chromium-binær mangler, så full klikk- og mobiltest er ikke utført. GitHub Actions og manuell funksjonstest før endelig godkjenning gjenstår. Ingen reelle data lest/endret. Bruker godkjente tidligere test 3 (5 kontrollpunkter) og 4 (3 kontrollpunkter); test 1–2 (reell utsjekket, ubetalt booking og økonomi før/etter utbetaling) kan nå fullføres når forsvarlig.

Etter eksplisitt godkjenning: én samlet merge/deploy fra PROD, Netlify aktiveres først ved avtalt publisering. Test i app: startfanen, sortering, de to eksisterende falske kalenderendringene, betaling med faktisk mottatt dato (ikke testregistrér en ubetalt booking), brutto/netto og tillegg med korrekte pakker/priser, sjekkliste/angre, og at endringer vedvarer. Booking.com prisplan senere denne uken; prisavviksfunksjon, større Homey-/sikkerhetsprosjekt og gjesteportal parkeres.

---

## Gjeldende overlevering 08.12.2026 – les først

Fortsett SKV138 Admin, ikke gjesteportalen. Repo khelgevold/SKV138-test, branch release/skv138-prod, https://skv138.helgevold.no. Les utviklingsregler.md, project.md, fremdriftsplan.md, parkeringsplassen.md, bomservice.md og kalendersynkronisering.md samt relevant faktisk kode. Nyeste status overstyrer historikk. Kun PROD; prep-gren for kode, ingen merge/deploy uten eksplisitt godkjenning. Bruker har låst jobb-PC, kun nettleser/mobil. Utfør selv tilgjengelig GitHub-arbeid; stopp ved nødvendige brukerhandlinger. Komplett kopierbar SQL, ingen hemmeligheter i chat, ingen nye kostnader uten avklaring.

Følg syv faser i fremdriftsplan.md: adgang, pushregister, Homey-overvåking, kalender/varme, laderintegrasjon, bookingautomatikk, sluttkontroll. Start med å verifisere faktisk dørlåsstatus og gjenstående sikkerhetstester; siste dokumenterte PR22 bekrefter probe, mens nyere prosjektkontekst omtaler fungerende låsekommandoer. Ikke anta eller gjenta arbeid uten å kontrollere. Roter eksponert status-token før neste relevante release. Bom fysisk åpning bekreftet, sikkerhetskontroller gjenstår. Ikke fjern varmeoppgavegenerering før sikkerhetsnett er verifisert; bruker sletter eksisterende oppgaver selv. Private bookinger har elbillading aktivert som standard. Alle nye krav og åpne avklaringer står i fremdriftsplan.md. Presenter kort neste konkrete steg og utfør tilgjengelig arbeid. Oppdater dokumentasjon ved milepæler.

---

## Status 05.12.2026 – fysisk bomåpning bekreftet

Bruker bekrefter at fysisk åpning av bom via MacroDroid ved trykk på Åpne bom i SKV138 Admin fungerer i PROD. Dette bekrefter ende-til-ende-funksjonen, men eksakt sluttkonfigurasjon av claim, lokal duplikatsperre, ACK og logg samt negative tester er ikke særskilt bekreftet i denne meldingen. Kontroller disse før endelig sikkerhetsgodkjenning. Ingen koderelease kreves for denne dokumentasjonsoppdateringen. Gjesteportalen utvikles i egen chat; SKV138 Admin, bom og dørlås videreføres her. Pushnavigasjon avventer reelt varmevarsel. Neste utviklingsområde etter sluttkontroll av bom er Homey-pilot for dørlås hjemme.

---

## Gjeldende overlevering 03.12.2026 – les først
Kun PROD: khelgevold/SKV138-test, release/skv138-prod, https://skv138.helgevold.no, Neon, Better Auth, Netlify. Netlify er deaktivert etter Published av PR #18 (0ba9699). Adgang-design godkjent. Ingen ny release nødvendig nå. Bruker har låst jobb-PC: kun nettleser og mobil, ingen terminal/PowerShell/installasjon. Utfør tilgjengelig arbeid i samme svar; ikke be om gjentatte OK eller lov bakgrunnsarbeid. Bruk prep-gren, eksplisitt godkjenning før merge/deploy. Dokumentasjon alene krever ikke deploy.
Neste økt i helgen: ferdigstill MacroDroid stegvis med skjermbilder, først claim og test uten anrop, deretter fysisk bomtest etter godkjenning. Les bomservice.md og backend-draft/gate-opening-setup.md. SQL for åpning og claim samt rollegrant er allerede kjørt i PROD. Ikke kjør på nytt uten behov. Eksisterende SMS-makroer skal ikke endres. Ingen bomknapp på Oversikt. Pushnavigasjon testes ved reelt varmevarsel om ca. en uke; forvent Oppgaver med aktuell oppgave markert. Kalender: privat opphold blokkerer begge plattformer, sletting/frigjøring gjenstår. Homey-kalender tidligere bekreftet av bruker. Dørlås er kun plassholder; senere Homey-pilot hjemme, se parkeringsplassen.md. Les også project.md, utviklingsregler.md og kalendersynkronisering.md. Eldre status nedenfor er historikk og overstyres ved konflikt.

---

## Gjeldende overlevering 30.11.2026

SKV138 bruker GitHub `khelgevold/SKV138-test`, produksjonsgren `release/skv138-prod`, Netlify, Neon og Better Auth. Kun PROD er aktivt på https://skv138.helgevold.no/. Bruk prep-gren for kode og innhent klarsignal før deploy.

Kalenderimport og plattformspesifikk iCal-eksport er publisert. Automatisk import er konfigurert hvert minutt :07 (Airbnb) og :37 (Booking.com) per time når aktivert. Brukeren har bekreftet at et privat opphold i SKV138 sperrer datoene hos både Booking.com og Airbnb. Det gjenstår å bekrefte at sletting i SKV138 frigjør datoene ved neste innhenting. Plattformreservasjoner kanselleres hos kilden. FINN håndteres manuelt. Vrbo er utenfor omfanget.

Bomtelefonens automatiske status, manuell toveistest i Safari, push ved kontaktbrudd og gjenoppretting og push ved ladebrudd er bekreftet i PROD. Lade- og batterivarsler er publisert i `f440e92`. Batterivarselet under 20 % er bare verifisert med simulerte data. Det sendes ett varsel per ladebrudd etter 15 minutter og ett per periode under 20 %. Toveistesten viste tidligere eiermelding i en annen visning, årsaken er uavklart.

Neste bomsteg er å avklare og teste adminåpning og enkel bomlogg. Bomknappen på Oversikt kommer til slutt med grønn/rød forbindelsesstatus. Gjeste-API og gjesteportal følger senere. Les `utviklingsregler.md`, `bomservice.md`, `kalendersynkronisering.md` og `parkeringsplassen.md`. Eldre status nedenfor er historikk.

## Bomservice 30.11.2026 – Automatisk telefonstatus bekreftet

Automatisk telefonstatus er publisert i `5b3e5a8` og bekreftet i Bominnstillinger. Første verifiserte melding kom 30.11.2026 kl. 10:45:01 norsk tid med 94 % batteri, lader tilkoblet og mobilsignal −98. Makroen står på. Neon PROD fikk nødvendige rettigheter på den nye tabellen, dokumentert i `237e761`.

Den manuelle forbindelsestesten er bekreftet i Safari på produksjonsdomenet. En tidligere visning ga eiermelding ved trykk, selv om telefonstatus og forrige test kunne leses. Nøyaktig årsak til avslaget er uavklart. Varsling og bomknapp kommer i senere steg. Se `bomservice.md`.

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

## Gjeldende arbeid 29.11.2026 – Kalenderimport under implementering

Brukeren har prioritert kalenderintegrasjon før Bomservice. Se `kalendersynkronisering.md` på `prep/skv138-calendar-sync` for gjeldende krav og overgang fra direkte Airbnb/Booking.com-synkronisering til SKV138 som nav. Kalenderinnstillinger samler begge importer, egne plattformeksporter og eksisterende Homey-iCal. Vrbo er utenfor omfanget.

Importerte reservasjoner får «Ikke registrert» og en egen gruppe øverst i Bookinger uavhengig av dato og valgt periode, med skillelinje mot registrerte bookinger. Etter «Registrer booking» flyttes bookingen til ordinær datoplassering når serverlagringen er bekreftet. Økonomi og automatiske oppgaver aktiveres ved registrering. Kalenderparser og forhåndsvisning er klargjort med 17 beståtte kontroller i tilgjengelig JavaScript-miljø. Node-kjøring og full integrasjonstest gjenstår. Importinnboks, frontend, serverlagring, planlagt synkronisering, migrering og plattformeksport gjenstår. Kjøremiljøet var utilgjengelig ved denne milepælen. Neste steg er å gjenoppta integrasjonen i kjøremiljøet og kjøre testene med Node. Publisering krever senere klarsignal.

Booking.coms eksportvalg «Kun datoer som er booket» er bekreftet i brukerens skjermbilde. Feed med dette valget skal kontrolleres etter koordinert overgang. Eksisterende feed og Airbnb-feed er undersøkt. Hemmelige adresser og token ligger utenfor dokumentasjon og kode. Bomservice-utkastet beholdes på egen prep-gren for senere arbeid.

## Gjeldende arbeid 29.11.2026 – Kalendersynkronisering før Bomservice

Brukeren har prioritert import fra Airbnb og Booking.com og tilgjengelighetseksport fra SKV138 før Bomservice. Krav og teknisk gjennomgang ligger i `kalendersynkronisering.md` på `prep/skv138-calendar-sync`. Dokumentasjonen er klargjort. Implementering, migrering, publisering og funksjonell verifisering gjenstår. Neste grunnlag er faktiske ICS-eksempler fra begge plattformer for å skille reservasjoner, blokkeringer og speilede hendelser. Importadresser er hemmelige og skal håndteres i sikkert oppsett.

«Til utfylling» skal blokkere datoer og vises i Bookinger og kalenderen. Beregninger og automatiske oppgaver aktiveres ved bekreftelse. Egne plattformfeeder skal ha generisk innhold og utelate opprinnelige reservasjoner tilbake til samme plattform. Dagens Homey-format beholdes. Se kravfilen for konflikter, kobling til eksisterende bookinger, samtidighet og testplan. Bomservice-utkastet ligger på `prep/skv138-bomservice` og gjenopptas etter kalenderarbeidet. Kun PROD er aktivt miljø. Ingen ny release er publisert.

## Gjeldende beslutning 25.11.2026 kl. 16:01 – Kun PROD

Brukeren bekrefter at siste release fungerer fint. Innlogget sluttkontroll av siste MESK-/Pushvarsler-release (5d1f25c) anses godkjent av brukeren. Aktiv løsning: https://skv138.helgevold.no/ (GitHub khelgevold/SKV138-test, release/skv138-prod). Fra nå av brukes ikke separat TEST-miljø. Tidligere TEST-instrukser nedenfor er historikk og overstyres av denne beslutningen. TEST-gren, database og Netlify-site slettes ikke uten særskilt godkjenning. Bruk midlertidig prep-gren for kode og målrettede kontroller med syntetiske data før samlet PROD-release; ikke et nytt permanent miljø. Behold PROD-data, autentisering, miljøvariabler og eksisterende ID-er. SQL-endringer skal være bakoverkompatible og risikovurderes; backup/rollback ved behov. Ingen PROD-publisering uten eksplisitt godkjenning. Dokumentasjonsendringer alene skal ikke kreve deploy. Homey-import/oppdatering er ikke særskilt bekreftet i denne meldingen; ikke anta at den er testet. Ingen ny funksjonell release avtalt.

## Status 25.11.2026 – Kompakt MESK og lukkbart Pushvarsler-panel publisert

Commit `5d1f25c` er publisert i PROD. Produksjonsdomenet `skv138.helgevold.no` leverer verifisert HTML og MESK-modul samt ny montering av pushkontrollene i appbygget. Posteringer viser faktisk saldo etter hver post. Pushvarsler ligger sist i Innstillinger og kontrollene er plassert i panelets sammenleggbare innhold. Testet med eksempeldata før deploy. Innlogget visuell kontroll gjenstår. Ingen SQL-migrering.

## Status 25.11.2026 – Pushvarsler kan skjules og ligger sist

Pushvarsler bruker samme åpne- og lukkepanel som øvrige innstillinger og ligger sist i Innstillinger. Pushkontrollene monteres inne i panelets innholdsdel. Plassering, skjuleregel og montering ved lasting er kontrollert med testdata. Klargjort sammen med MESK-endringene på `prep/skv138-mesk-compact-cards`.

## Status 25.11.2026 – Kompakte MESK-kort og saldo etter postering

Hyttekonto, Beregnet åremål og Dekning av åremålet har mindre luft. Avkastningsgrunnlaget redigeres med blyant i nøkkeltallet, og prosentsatsen vises i redigeringsfeltet. Knappen for å bruke beregnet åremål og den generelle forklaringsteksten er fjernet. Eksisterende avtalte åremålsbeløp beholdes. Skatteopplysninger åpnes med blyant ved Estimert skatt slik at bekreftet skatt og justering fortsatt kan registreres. Posteringer viser faktisk hyttekontosaldo etter hver post med nyeste dato først. Beregning og skjemaer er kontrollert med eksempeldata. Klargjort på `prep/skv138-mesk-compact-cards`.

## Status 25.11.2026 – Forenklet MESK-oversikt publisert i PROD

Commit `d3fa16c` er publisert, og HTML og MESK-modul er verifisert byte for byte på `skv138.helgevold.no`. Mer-menyen er avrundet. MESK har samlet skatteopplysningene i resultatkortet og fjernet overflødige knapper, restbeløp og Vis beregning. Beregnet skatteoverføring kan fortsatt registreres fra Planlagt. Ingen SQL-migrering. Innlogget visuell kontroll gjenstår.

## Status 25.11.2026 – Forenkle årsplankortet

«Vis beregning» er fjernet fra årsplankortet. Nøkkeltall og informasjon ved manglende årsgrunnlag vises fortsatt. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Avrundede menyvalg under Mer

Statistikk, MESK Økonomi og Innstillinger har avrundede hjørner og jevn avstand under Mer. De tre navigasjonsmålene er kontrollert. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Samle skatteopplysningene i MESK

Den separate skatteoverføringsrammen i Oversikt er fjernet. Resultat og skatt for hytta viser skattegrunnlaget, eventuelt bekreftet beløp og redigering av skatteopplysninger. Skatteoverføringen ligger som før på siste linje under Planlagt, med beløp og retning. For eldre år uten årsplan vises en eventuell bekreftet rest i resultatkortet. Testet fra visning via lagring av bekreftet beløp til oppdatert planpost. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Fjern manuell justering av inngående saldo

Hyttekonto viser automatisk inngående saldo fra foregående år. Knappen «Juster inngående saldo» er fjernet. For år med et tidligere lagret saldobeløp kan «Bruk saldo fra forrige år» fjerne overstyringen. Overgangen fra lagret verdi til automatisk saldo er testet. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Bruk beregnet åremål uten ekstra knapp

«Rediger avtalt åremål» er fjernet. Beregnet åremål brukes som standard. Dersom et avtalt beløp allerede er lagret, beholdes det og kan nullstilles via «Bruk beregnet åremål». Testet med tidligere avtalt beløp og overgang til automatisk beregning. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Forenklet dekning av åremålet

Den nederste boksen «Gjenstår å betale til MESK» er fjernet fra Dekning av åremålet. Åremål, faktisk betalt beløp og de to restfeltene for privat utleie vises fortsatt. Klargjort på `prep/skv138-mesk-coverage`.

## Status 25.11.2026 – Estimert rest i skatteoverføringskortet

Uten bekreftet skatt viser kortet estimert restoverføring fra samme årsplan som Planlagt, etter faktiske og allerede planlagte overføringer. Med bekreftet skatt viser kortet rest etter faktisk bokførte overføringer og betalinger. Bekreftet skatt beholder eget felt. Testet med estimat, delbeløp og bekreftet skatt. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Fjern snarvei for avtalt åremål

«Bruk som avtalt åremål» er fjernet fra beregningskortet. Årsplanen bruker beregnet åremål som standard. Et beløp som faktisk er avtalt, kan fortsatt registreres under Dekning av åremålet. Begge beregningsveier er verifisert. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Flytt MESKs årsvalg til relevante kort

Samlet Årsinnstillinger er erstattet av avgrensede valg. Hyttekonto har Juster inngående saldo. Dekning av åremålet har Rediger avtalt åremål og bruker beregnet årsplan når eget beløp mangler. Skatteoverføring har Rediger skatteopplysninger for sats, justering og bekreftet skatt eller skattebesparelse. Hvert skjema oppdaterer bare sine egne felt og beholder tidligere verdier i øvrige grupper. Testet med separate lagringer og automatisk åremål. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Fjern avdragssnarveien fra lånekortet

«Planlegg avdrag 1. januar» er fjernet fra Heden-kortet. Automatisk avdragsforslag vises i årsplanen. Lånekortet viser fortsatt forventet restgjeld ved årsslutt. Testet med automatiske avdrag i to sammenhengende år. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Fjern manuell Heden-simulator

Den manuelle simulatoren «Simuler ekstra avdrag til Heden» er fjernet fra Lån. Automatisk avdragsforslag beregnes fortsatt fra betalingsevnen i Planlagt. Testet med et årsbudsjett som gir rom for ekstra avdrag. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Oppdater planlagte faste kostnader ved registrering

Når en planlagt driftskostnad i kategorien Forsikring, Vann og avløp eller Renovasjon registreres som faktisk med et annet beløp, får allerede planlagte poster i samme kategori fra og med betalingsåret det nye beløpet. Kategorien må være den samme på faktisk post. Lagrede faktiske poster og tidligere års planer beholdes. Antall terminer, datoer og øvrige opplysninger beholdes. Testet for alle tre kategorier, samme beløp og endret kategori. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Skatteoverføring som siste planlagte post

Beregnet skatteoverføring per 31. desember vises som siste linje i Planlagt med beløp, retning og estimert saldo. Når beløpet er større enn null, kan det registreres som faktisk via trepunktsmenyen. Restbeløpet beregnes etter lagring. Testet fra beregnet linje til faktisk post og avregning. Klargjort på `prep/skv138-mesk-entry-menu`.

## Status 25.11.2026 – Handlingsmeny for MESK-poster

På `prep/skv138-mesk-entry-menu` ligger Rediger, Registrer faktisk og Slett i en meny ved beløp og saldo. Beregnede linjer, inkludert skatteoverføring, kan registreres med faktisk dato og beløp. Rediger og Slett er deaktivert på beregnede linjer. Ved lagring opprettes en faktisk post og prognosen regner på nytt. Testet fra meny til opprettet og avregnet åremål. Klargjort for neste publisering.

## Status 25.11.2026 – MESK-planhorisont til og med 2033

Årsvelger, årsprognose, kopiering av planlagte poster og lånesimulering stopper ved utgangen av 2033. Aktuelt kalenderår blir tilgjengelig for faktiske posteringer når det kommer. Grensen er testet for årsplan og lånesimulering. Klargjort på `prep/skv138-mesk-cost-refund`.

## Status 25.11.2026 – Løpende saldo i MESK Planlagt

Planlagte og beregnede poster viser estimert saldo etter hver linje. Beløpet etter skatteoverføringen ved årsslutt vises nederst. Planlagt åremål har egen posttype; eksisterende inntektsposter med notatet «Innbetaling av åremål» regnes som åremål, slik at en registrert innbetaling avregnes mot automatisk åremålsinntekt. Testet med flere poster samme dato, beregnede renter og skatteavstemming. Klargjort for neste publisering.

## Status 25.11.2026 – Automatisk årsplan i MESK

Planlagt viser åremål, avdrag og Heden-renter med 1. januar som beregningsdato for fremtidige år. Avtalt åremål, eksisterende avdrag og manuelt planlagte Heden-renter brukes når de finnes. Forslaget er største ekstraavdrag i trinn på 50 000 kr som gir positiv saldo etter årets driftskostnader, renter og skatt. Innlagte fremtidige avdrag respekteres. Utgående saldo føres videre som neste års inngående saldo med mindre egen inngående saldo er satt. Ufullstendig årsbudsjett gir ingen automatisk avdragsanbefaling. Nederst på Planlagt vises beregnet skatteoverføring per 31. desember, justert etter posteringer og planlagte overføringer. En bekreftet skattebesparelse kan gi motsatt retning. Beregnede linjer er prognoser og lagres ikke som posteringer. Testet med sammenhengende år, manuelt avdrag, endret kostnad og delvis skatteoverføring. Klargjort på `prep/skv138-mesk-cost-refund`.

## Status 25.11.2026 – Kreditnota som kostnadsreduksjon i MESK

På `prep/skv138-mesk-cost-refund` kan en refusjon registreres med valget «Refusjon reduserer kostnaden». Beløpet vises som innbetaling på hyttekontoen, reduserer registrerte kostnader og inngår i resultat og skatteestimat. Eksisterende refusjoner beholder sin valgte behandling. Kontrollert med kreditnota på driftskostnad og separat refusjon fra kjøpsoppgjør. Klargjort for neste publisering.

## Status 25.11.2026 – MESK-renter og skatteoverføring publisert i PROD

Commit `e9657e2` er publisert på `skv138.helgevold.no`. Produksjonsdomenet leverer den verifiserte MESK-modulen med nyeste postering først, tydeligere årsresultat, oppgjorte renter per lån og årsoversikt for skatteoverføring i begge retninger. Beregningene og sorteringen er testet med eksempeldata. Innlogget funksjonstest av de nye valgene gjenstår. Ingen SQL-migrering.

## Status 25.11.2026 – Årsoversikt for skatteoverføring

På `prep/skv138-mesk-posting-results` viser Skatteoverføring beregnet skatt eller mulig skattebesparelse fra registrerte poster. Brukeren registrerer faktisk bekreftet skatt som positivt beløp eller faktisk brukt skattebesparelse som negativt beløp per skatteår. Kortet viser restbeløpet og retningen etter registrerte skatteoverføringer og eventuell skatt betalt direkte fra hyttekontoen. Ny posttype «Skattebesparelse til hyttekonto» dekker innbetaling fra hovedkonto. Oppgjøret knyttes til skatteåret, mens saldo følger bokføringsdato. Testet med underskudd, overskudd, deloppgjør og betaling året etter. Klargjort for neste publisering.

## Status 25.11.2026 – Nyeste MESK-postering øverst

På `prep/skv138-mesk-posting-results` sorteres faktiske posteringer med nyeste dato øverst. På samme dato vises sist registrerte post først. Planlagte poster vises fortsatt etter forfall, med udaterte poster sist. Sorteringen er testet og klargjort for neste publisering.

## Status 25.11.2026 – Skatteavsetning til hovedkonto

På `prep/skv138-mesk-posting-results` kan overføring fra hyttekonto til hovedkonto registreres med eget skatteår, som faktisk eller planlagt post. Betalt skatt kan registreres med hyttekonto eller hovedkonto som betalingskonto. Betaling fra hovedkonto påvirker betalt skatt for inntektsåret, mens hyttekontoens kontantstrøm fanger opp overføringen. Resultatet før skatt og skatteestimatet bygger på de samme inntektene og kostnadene som før. Eldre skattebetalinger behandles som trekk på hyttekontoen. Verifisert med fiktive poster og betaling i etterfølgende kalenderår. Klargjort for neste publisering.

## Status 25.11.2026 – Oppgjorte renter per lån og år

På `prep/skv138-mesk-posting-results` kan årets renter markeres som ferdig oppgjort separat for privatlånet og Heden Holding. Saldo-, resultat- og skatteprognose samt åremålsforslag bruker da registrerte renter for lånet i det året. Eventuelle planlagte renteposter beholdes og merkes som holdt utenfor prognosen. Innstillingen påvirker bare valgt lån og år. Testet med avviket på 154 kr og scenarier for begge lån og påfølgende år. Klargjort for neste publisering.

## Status 25.11.2026 – MESK-resultat per år

Brukeren meldte at registrerte inntekter og kostnader viser null selv om postene er registrert. År, datoer og posttyper i PROD er ikke bekreftet. På `prep/skv138-mesk-posting-results` viser resultatkortet valgt år og en forklaring når årets faktiske poster gir null registrert inntekt og kostnad. Postlisten viser posttypen også når en egen kategori er satt. Kontrollert med fiktive data for tre år og ulike posttyper. Beregningen og lagrede data er uendret. Endringen er klargjort for en senere publisering.

## Status 25.11.2026 – MESK-rettelser og eget PROD-domene

Commit `7677d78` er publisert. `skv138.helgevold.no` leverer nytt MESK-skjema og viser «lagret» etter bekreftelse fra serveren. Skjemaet skiller skattegrunnlag fra valget om å ta med kostnaden i åremålsforslaget. Brukeren satte `SKV138_APP_ORIGIN` til `https://skv138.helgevold.no` før deploy. Produksjonsbygget er verifisert med Auth på dette domenet. Det forrige `Origin denied`-avviket ble omgått ved å registrere posteringene via Netlify-adressen, og brukeren bekreftet at de vises på begge adresser. Innlogget lagring og kontroll etter ny innlasting på eget domene gjenstår etter denne deployen. Ingen SQL-migrering.

## Status 25.11.2026 – MESK-oppdatering publisert i PROD

Commit `fb46109` samler beregnet åremål, flerårig simulering av ekstra avdrag til Heden i trinn på 50 000 kr og avhuking for hva som inngår i åremålet. Produksjonsdomenet `skv138.helgevold.no` leverer versjonen fra committen. Appens HTML laster modulen. Testet med fiktive data før publisering. Innlogget funksjonstest i PROD gjenstår. Ingen databasemigrering.

## Status 25.11.2026 – Valg av kostnader i åremålet

På klargjøringsgrenen `prep/skv138-mesk-annual-rent` har faktiske og planlagte drifts- og renteposter valget «Inngår i beregning av åremål». Valget er på som standard, også for eldre poster. Det endrer bare beregnet åremål. Under Lån kan simulerte rentevirkninger tas med i åremålet eller holdes utenfor mens restgjeld og rentebesparelse fortsatt vises. Beregningstestene er bestått. Publisering og innlogget funksjonstest gjenstår.

## Status 25.11.2026 – Simulering av ekstra avdrag til Heden

Under MESK Økonomi → Lån kan brukeren simulere ekstra avdrag i inntil ti år. Årsrammen rundes ned til trinn på 50 000 kr innenfor restgjelden og med plass til allerede registrerte eller planlagte avdrag. Simuleringen tar utgangspunkt i 1. januar og viser avdrag, restgjeld, renter, rentebesparelse mot registrert plan og beregnet åremål per år. Simuleringen lagrer ingen posteringer eller endringer i avtalt åremål. Rente ved registrert avdrag beregnes etter registrert betalingsdato. Beregningene er testet med fiktive data. Klargjort på `prep/skv138-mesk-annual-rent`, publisering og innlogget funksjonstest gjenstår.

## Status 25.11.2026 – Beregnet åremål for MESK

På klargjøringsgrenen `prep/skv138-mesk-annual-rent` beregnes forslag til åremål fra egenkapital brukt ved kjøpet × årlig avkastningskrav (standard 4,8 %), pluss renter og driftskostnader for valgt år. Brukeren registrerer egenkapitalen i appen. Avdrag inngår i kontantstrøm og reduserer renteberegningen fra betalingsdatoen. Åremålet som er avtalt, oppdateres ved eget valg. Beregningen er testet lokalt. Publisering og innlogget funksjonstest gjenstår.

## Status 24.11.2026 – MESK Økonomi i SKV138

Brukeren godkjente implementering og publisering i PROD. Under Mer ligger MESK Økonomi med årsvisning for hyttekonto, resultat og estimert skatt, dekning av åremål, faktiske og planlagte poster, og to redigerbare lån. Planlagte poster kan bekreftes med faktisk dato og beløp. Faste planer kan kopieres til neste år. Heden-lånet har snarvei for avdrag 1. januar og forslag til justert åremål basert på rentebesparelse. Forslaget må bekreftes av brukeren. Første oppsett skjer i appen: faktiske tall og låneopplysninger er ikke forhåndslastet. Funksjonen lagres som et eget felt i eksisterende Neon-payload; ingen SQL-migrering. Lokal test av UI, lagring, prognose, skatt og avdrag besto med fiktive data. Kontroll med faktiske tall i den innloggede PROD-appen gjenstår.

## Status 24.11.2026 – Samlet PROD-release for innstillinger og statistikk

Commit `5e63f32` utløste publisering. PROD-domenet leverte samme HTML som besto lokal DOM-kontroll. Kontroll på fysisk iPhone gjenstår.

Releasen samler tre knapper på én linje i Lager, fjerner den gamle Varsler-siden og Testdata-panelet, og ordner Innstillinger i avtalt rekkefølge med mer luft rundt Pushvarsler og Plasseringer. Kalenderintegrasjon har kortere tittel. Statistikk viser prosentfordeling og en dynamisk Total-visning med skatt per år. Sjekklistemaler støtter Hund, og oppgaveregler samt planlagt push støtter Alle inkl. privat. Velkomstmeldingen kan kopieres med eller uten salgstekst fra ett av sju konfigurerbare scenarioer. Avhukingene for utvask fungerer igjen. Kalkulatoren viser leietakergebyr i gjestens total, mens bookinggebyr bare bruker utleiergebyr. Eksakt FINN-sats og salgstekster konfigureres i innstillingene. Ingen SQL-migrering. Lokal DOM-kontroll og målrettede beregningstester besto. Test navigasjon og layout på iPhone, valg av salgsmal på en booking, og at leietakergebyr kun legges på gjestens pris i kalkulatoren.

## Status 24.11.2026 – Automatisk push bekreftet i PROD

Brukeren bekreftet at automatisk push planlagt kl. 20.40 kom kl. 20.45 med iPhone-appen helt lukket. PROD-deploy `417e986` aktiverte automatisk utsending. Netlify-funksjonen er konfigurert til å kjøre på hvert hele kvarter (`*/15 * * * *`). Både manuelt og automatisk pushvarsel er funksjonelt bekreftet i PROD. iPhone kunne åpne PROD-feeden og forhåndsvise 24 hendelser. En Booking.com-hendelse viste innsjekk kl. 16.00 og utsjekk kl. 12.00 i norsk sommertid. Homey-import og oppdatering gjenstår, med eksisterende kalender som reserve. Overgangen til ett produksjonsmiljø vurderes etter en stabil driftsperiode.

## Status 24.11.2026 – Manuell push bekreftet i PROD

Brukeren bekreftet mottak av manuelt pushvarsel på iPhone etter oppdatering av abonnementet. PROD-deploy `d95d2f1` tok i bruk det nye VAPID-nøkkelparet. Automatisk utsending står fortsatt av. Neste steg er aktivering og én automatisk PROD-test med helt lukket app. Homey gjenstår.

## Status 24.11.2026 – Oppfølgingsrelease publisert i PROD

Commit `a8a0111` er publisert ifølge brukeren og bekreftet levert på PROD-domenet. Bekreftede kommende inntekter utelater nå bookinger etter utsjekk. Før publisering korrigerte brukeren eier-ID-en i Netlify til én ID uten JSON-innpakning. Sjekk i PROD at inntektskortet viser forventet beløp, at Pushvarsler vises på iPhone og at manuelt testvarsel mottas. Automatisk utsending står av inntil manuelt pushvarsel er verifisert. Homey testes separat i PROD.

## Status 24.11.2026 – Samlet release publisert i PROD

PROD-kandidaten ligger på `prep/skv138-prod-2026-11-24` med utgangspunkt i publisert PROD-gren `release/skv138-prod` ved `3173833`. Den overfører godkjente TEST-endringer for bookinger, gebyrer, økonomikort, oppgaver, handleliste, iCal og push. Eksisterende PROD-byggekommando, Netlify-konfigurasjon, Neon Auth-proxy, PWA-manifest og ikon er beholdt. Ingen TEST-data overføres. Netlify bekreftet Published kl. 19.30 for `dfb1247`, deploy `6b05d7de7eec04d1c419b4fa`. Live på `skv138.helgevold.no`: ny app og service worker svarte 200, og push-endepunkt uten innlogging svarte 401 som forventet. Innlogging, eksisterende bookinger, manuelt pushvarsel på iPhone og Homey gjenstår å bekrefte som innlogget bruker. Brukeren bekreftet at den additive pushmigreringen i Neon PROD ble kjørt med suksess.

TEST er funksjonelt brukergodkjent, inklusive Bookingdato og automatisk push med 0 og 1 times ledetid med lukket iPhone-app. PROD-autentiseringspakken er bygget lokalt med en fiktiv Neon Auth-adresse. Build sjekket generert redirect og at TEST-adressen ikke er med. Syntakskontroll og fem push-planleggingstester besto, og de tre nye Netlify-funksjonsmodulene kunne lastes lokalt. Dette verifiserer ikke faktiske Netlify-innstillinger, Neon-tilgang eller mottak i PROD.

Før publisering:
1. Fullført: `backend-draft/push-migration-prod.sql` er kjørt i SKV138 PROD ifølge brukeren. Migreringen oppretter to pushtabeller og gir den dokumenterte runtime-rollen `skv138_app` de nødvendige rettighetene. Brukeren har lagt inn eierens PROD-ID som `SKV138_PUSH_OWNER_USER_ID` og satt `SKV138_PUSH_SENDING_ENABLED=false` i Netlify PROD.
2. Fullført ifølge brukeren: PROD-verdier for VAPID og iCal er lagt inn i Netlify, og database-URL, privat VAPID-nøkkel og iCal-token er merket som hemmelige. `SKV138_PUSH_SENDING_ENABLED=false` inntil manuelt PROD-varsel er verifisert. Kalenderadressen gis kun til den autoriserte eierkontoen, og funksjonen krever gyldig token.
3. Klarsignal gitt og release publisert. Ved behov kan forrige PROD-deploy gjenpubliseres fra Netlify. Etter publisering kontrolleres eksisterende bookingdata, iPhone-innlogging, push på PROD-domenet og iCal i Homey. Eksisterende Homey-kalender beholdes som reserve under testen.

# Start neste chat – SKV138 etter produksjonssetting

Vi fortsetter SKV138 etter produksjonssettingen.

GitHub: `khelgevold/SKV138-test`
TEST-gren: `feature/neon-test-integration`
PROD-gren: `release/skv138-prod`
TEST: https://skv138-neon-test.netlify.app
PROD: https://skv138-prod.netlify.app

Les `project.md`, `startnestechat.md`, `utviklingsregler.md`, `parkeringsplassen.md` og hele `innlogging-og-pwa.md` på `release/skv138-prod` først. Nyeste status står øverst. Les relevant kode på TEST-grenen før endringer.

PROD er publisert med separat Neon-database og Better Auth. Ingen TEST-data er overført. Innlogging på PC, Chrome på iPhone og installert iPhone-webapp er bekreftet. Første ekte booking og innlogget sesjon besto F5. Jeg tester videre i vanlig bruk.

Punkter før videre live-erfaring:
1. Nye bookinger skal foreslå to netter. Brukeren skal kunne endre til én natt, og datoene skal lagres riktig.
2. Sett opp egen PROD-konto for Melinda med e-post og passord hun selv velger. Bruk appens registrering og gi tilgang via `skv138_access`. Kontroller godkjent fremgangsmåte i innloggingsdokumentet.
3. Legg inn headerbilder øverst i appen og på nettsiden. Avklar bilder og plassering før endringen.
4. Legg inn et SKV138-ikon for den installerte iPhone-webappen, og kontroller ikonet på hjemskjermen.
5. Legg til «Logg ut». Sjekk at F5 ikke gjenoppretter den avsluttede økten, og at ny innlogging fungerer.
6. Endre Chrome-fanens tittel fra dagens TEST-tittel til «SKV138».

Start med å spørre om jeg har funn fra live-bruken som skal inn i listen. Lag så en kort milepælsplan med omtrentlig fremdrift. Bruk TEST for kodeendringer, behold fungerende Neon Auth og same-origin-proxy, og samle avtalte endringer før Netlify-deploy. Ta Melindas PROD-tilgang som et eget steg etter avtale. Gjør GitHub-arbeidet selv og be om én nødvendig brukerhandling om gangen. Ingen endring i `main` eller PROD-publisering uten godkjenning.

---

# Gjeldende overlevering – 19.11.2026

SKV138 PROD er publisert og brukeren har avsluttet produksjonsrunden. Brukeren følger opp i vanlig bruk. Les prosjektets dokumenter på release/skv138-prod for PROD-status og innloggingserfaringer. Siste deploy med oppryddede tekster viste Published, innloggingsteksten ble ikke visuelt kontrollert på grunn av automatisk innlogging. Når brukeren ønsker en Logg ut-knapp, start i TEST på feature/neon-test-integration og verifiser før eventuell godkjent PROD-publisering.

---

# PROD-status – 19.11.2026

PROD er publisert på https://skv138-prod.netlify.app fra `release/skv138-prod`. Separat Neon-prosjekt i Frankfurt, tom oppstart med standardoppsett, ingen TEST-data. Netlify bruker den begrensede databaserollen `skv138_app`. Neon localhost er av og PROD-origin er registrert som trusted domain. Netlify Visitor access står på Private / Previews only. Med Private / Production and previews fikk det autentiserte funksjonskallet 401 i ren tekst. Etter endringen svarte appens backend med JSON.

Den faktiske PROD-tokenutstederen er Neon Auth-origin uten /neondb/auth. `NEON_AUTH_ISSUER` bruker origin alene, mens `SKV138_NEON_AUTH_UPSTREAM` bruker hele Auth URL. Første bruker ble registrert fra appen med e-post og passord, fikk forventet avslag før innføring i `skv138_access` og fikk deretter tilgang.

Brukeren bekreftet innlogging på PC, i Chrome på iPhone og i installert iPhone-PWA. Safari-kontroll utgår fordi brukeren benytter Chrome. Første ekte booking og sesjon overlevde F5. Neon viser seks timers gjenopprettingshistorikk, ingen snapshots eller planlagte sikkerhetskopier. Ved behov forhåndsvis data fra ønsket tidspunkt før eventuell godkjent gjenoppretting. Ved en kodefeil kan forrige fungerende Netlify-deploy republiseres etter godkjenning.

Synlige TEST-tekster og «Lokal testprototype» er ryddet i releasegrenen. Endringen avventer én eksplisitt godkjent deploy og visuell kontroll. `main` og TEST-grenen er urørt.

---

# PROD-releasekandidat – 19.11.2026

Kandidaten ligger i `release/skv138-prod` fra godkjent TEST-gren. `netlify.toml` velger PROD-bygget. Sett `SKV138_APP_ORIGIN` til eksakt PROD-origin for både bygg og funksjoner, og `SKV138_NEON_AUTH_UPSTREAM` til den offentlige Neon PROD Auth-URL-en for bygget. Bygget genererer same-origin Auth-URL og full /neondb/auth/*-rewrite. Database- og JWT-variabler settes for funksjoner. Ingen PROD-ressurser er opprettet. Neste godkjenningspunkt er separat Neon PROD med tomme appdata og egen Auth. Publisering krever egen godkjenning.

---

# START NESTE CHAT – SKV138 PROD-FORBEREDELSE – 19.11.2026

Vi fortsetter SKV138. GitHub: `khelgevold/SKV138-test`; arbeidsgren: `feature/neon-test-integration`. TEST: https://skv138-neon-test.netlify.app. `main` inneholder godkjent V16.23 og skal ikke endres uten eksplisitt godkjenning. Eget PROD-miljø finnes ennå ikke.

**Første handling:** Les direkte fra GitHub `project.md`, `startnestechat.md`, `utviklingsregler.md`, `parkeringsplassen.md` og **`innlogging-og-pwa.md`**. Nyeste status øverst i dokumentene gjelder. Særlig viktig: Les hele `innlogging-og-pwa.md` før du planlegger eller endrer auth/PWA.

**Godkjent status:** Alle seks QA-funn F01–F06 og tre avsluttende funksjonstester er brukerbekreftet godkjent 19.11.2026. PC og installert iPhone PWA logger inn, sesjon overlever F5, booking og kansellering lagres og økonomitall stemmer; iPhone-statuslinjen er mørk. Ikke gjenta TEST-QA uten grunn. Same-origin Neon Auth-proxy var nøkkelen til å få installert iPhone PWA til å fungere. Behold JWT-verifisering og server-allowlist.

**Ny beslutning:** **PROD skal starte med tom database. Ingen TEST-data migreres.** Eget PROD-miljø må planlegges og godkjennes. Opprettelse av PROD, database, Auth og deploy krever brukerens eksplisitte samtykke. `main` V16.23 er urørt.

**Oppgave:** Presenter en kort, milepælsbasert plan for PROD med separat Neon database/Auth, korrekt app-origin og same-origin auth-proxy, miljøvariabler, bruker-/tilgangsoppsett, nødvendig skjema/seed uten TEST-data, backup/rollback, begrenset PROD-røykprøve på PC og installert iPhone PWA, samt rydding av TEST-diagnostikk. Les relevant kode og avklar reelle nødvendige valg før endringer. Vurder om TEST-branch skal være releasegrunnlag uten å overskrive `main` for tidlig. Ikke gjør unødvendige kontroller eller Netlify-builds. ChatGPT utfører GitHub-arbeid selv og ber om én nødvendig brukerhandling av gangen. Hold `project.md` og `startnestechat.md` oppdatert.

Utsatt: pushvarsler og dynamisk iCal. Ingen manuell ICS-eksport er avtalt.

---

# AKTIV OVERLEVERING – 19.11.2026 – SKV138 TEST FUNKSJONELT GODKJENT

Vi fortsetter SKV138. GitHub `khelgevold/SKV138-test`, aktiv gren `feature/neon-test-integration`; TEST https://skv138-neon-test.netlify.app. Les først `project.md`, `startnestechat.md`, `utviklingsregler.md` og `parkeringsplassen.md` direkte fra GitHub. **Nyeste status øverst gjelder; eldre tekst er historikk.**

Brukeren har godkjent **alle F01–F06** og **alle 3 avsluttende funksjonstester**: booking overlever F5, utlogging/innlogging beholder data, kansellering overlever F5 og gir korrekte økonomitall. Installert iPhone PWA og mørk statuslinje er godkjent. Neon Auth same-origin proxy er publisert. Godkjent V16.23 i `main` er urørt; eget PROD-miljø finnes ikke. Funksjonell TEST er godkjent, men ikke PROD.

En foreløpig statisk sikkerhetsgjennomgang av `backend-draft/skv138-state.mjs`, `client-adapter.mjs` og `test-site/_redirects` viser JWT-verifisering, server-allowlist, payload-validering, origin-kontroll og versjonskonfliktvern. Dette er **ikke** full sikkerhetsrevisjon. TEST-diagnostikk og gamle kodekommentarer må vurderes før PROD.

**Neste oppgave:** Presenter kort PROD-forberedelsesplan, undersøk bare nødvendig faktisk kode og konfigurasjon, avklar om testdata skal migreres eller PROD starte tomt, og avtal separat PROD-miljø, secrets, tilgang, backup og reverseringsplan. Ingen PROD-opprettelse eller deploy uten eksplisitt godkjenning. Ikke repeter godkjente funksjonstester. Utfør alt mulig GitHub-arbeid selv og be om én nødvendig brukerhandling om gangen. Pushvarsler og dynamisk iCal er utsatt. Ingen manuell ICS-eksport i planen.

---

# AKTIV OVERLEVERING – 19.11.2026 – SKV138 QA og feilretting

Les `project.md`, `utviklingsregler.md`, `parkeringsplassen.md` og denne filen direkte fra GitHub. Aktiv gren `feature/neon-test-integration` i `khelgevold/SKV138-test`. TEST: https://skv138-neon-test.netlify.app. Netlify TEST Stopped builds bekreftet. Eget PROD-miljø finnes ikke; `main` V16.23 urørt.

Første QA-runde: 25 godkjente tester/kontroller, fem feil F01–F05. Se øverste `project.md` for presise feil, kodeendringer og utestede forhold. F01 visning/fane delvis rettet, F04/F05 kodeendret i `2724130`; F02 PWA-tokenfeil og F03 409 ved kansellering har ukjent rotårsak. GitHub Actions var grønn etter `1592b48`, men status etter `2724130` er ikke bekreftet. Ingen ny TEST-publisering av disse rettingene. Ikke påstå at feilene er godkjent.

Neste: verifiser siste GitHub Actions, avtal én kontrollert TEST-deploy, test F01/F04/F05 og samle nødvendig diagnostikk for F02/F03. Én brukerhandling om gangen, ikke omgå serverauth eller versjonskontroll. Behold Netlify stoppet mellom kontroller. Ingen unødvendig retesting. Ingen manuell ICS-eksport. Ikke rør main.

---

# START NESTE CHAT – 19.11.2026 – systematisk TEST av SKV138

Vi fortsetter utviklingen av **SKV138**.

**GitHub:** `khelgevold/SKV138-test`
**Gren:** `feature/neon-test-integration`
**TEST:** https://skv138-neon-test.netlify.app
**PROD:** Godkjent V16.23 i `main` – skal ikke endres.

**Første handling:** Les `project.md`, `startnestechat.md`, `utviklingsregler.md` og `parkeringsplassen.md` direkte fra GitHub. Nyeste status øverst overstyrer eldre historikk. Les bare relevant faktisk kode hvis nødvendig for å lage en presis testplan.

**Bekreftet status 19.11:** Neon TEST-innlogging på PC fungerer etter retting av JWT-tokenhenting (`/token`-fallback), og hytteappen åpnes. Jeg har opprettet en TEST-booking og bekreftet at den **fortsatt finnes etter F5/refresh**. Dette er en godkjent deltest av Neon-persistens. Vi har **ikke** bekreftet at sesjonen beholdes etter refresh, eller at innlogging fungerer i installert iPhone PWA. PC-/mobil-layout og resten av den samlede endringspakken er ikke ferdig funksjonstestet. Netlify TEST ble tidligere stoppet for å unngå credits; ikke anta at siste stopp er bekreftet etter siste deploy.

**Oppgaven i denne chatten:** Start med å presentere en **komplett, prioritert og nummerert testliste i fornuftig rekkefølge** for hele den nåværende TEST-versjonen. Bruk de 11 avtalte endringspunktene i `project.md`, samt kritiske auth-/lagringsflyter, layout, booking/kansellering, privatopphold og oppgaver, økonomi/skatt, plattformgebyrer, innstillinger og relevante tilgangskontroller. Merk hva som allerede er godkjent og hva som gjenstår; ikke gjenta bekreftet bookingpersistenstest. Gi korte forventede resultater og hvilken enhet (PC, mobil Safari, installert PWA) hver test krever. Identifiser eventuelle blokkere og grupper testene slik at vi unngår unødvendig arbeid.

**Etter at testlisten er presentert:** Gjennomfør testene **én nødvendig brukerhandling av gangen**. Noter resultatene i `project.md` ved naturlige milepæler, og samle feil til en rettingspakke. Ikke start med kodeendringer, nye deploys, databaseuttrekk eller unødvendige kontroller. Følg `utviklingsregler.md`: ChatGPT gjør alt mulig GitHub-arbeid selv; begrens Netlify-builds; gi kort fremdriftsplan og omtrentlig prosent ved milepæler. Ingen PROD-endring uten eksplisitt godkjenning.

**Utsatt:** Pushvarsler (prioritet 1) og dynamisk iCal (prioritet 2) først etter at øvrig TEST er godkjent. PROD-migrering diskuteres separat.

---

# STATUS – 19.11.2026 – private oppgaver og Neon-kodegjennomgang

Commit `505ddda` beholder fullførte historiske private oppgaver, men ikke ufullførte oppgaver fra avsluttede privatopphold. `v1623-state-bridge.mjs` er gjennomgått statisk: server-state valideres før visning, endringer kølegges. Persistens ved refresh og iPhone PWA-auth er **ikke** funksjonstestet. Netlify TEST er satt til Stopped builds på grunn av 30–40 jobber/time; IKKE be bruker aktivere før samlet kandidat er klar. Neste: gjennomgå lagringskø og iframe-kobling, deretter kontrollert TEST-publisering med brukerens godkjenning. Se `project.md` og `utviklingsregler.md`.

---
# STATUS – 19.11.2026 – neste milepæl

Kodegjennomgang viser at `TEST_DIAG_TOKEN_EXCEPTION` kommer fra `authClient.token()` før backend-GET. Underliggende årsak på installert iPhone-webapp må undersøkes i faktisk PWA-miljø; ingen auth-omgåelse. Commit `29e5858` sikrer kanselleringsskjema ved manglende handlingsrad. Øvrig samlepakke ligger i `feature/neon-test-integration`, ikke funksjonstestet eller publisert. Se øverste `project.md` for komplett omfang og siste commits. Neste milepæl er samlet TEST-publisering etter avklaring, så én målrettet brukerhandling om gangen for iPhone/refresh og sentrale dataflyter. Ikke rør main/PROD. Push og iCal er utsatt.

---

# STATUS – 19.11.2026 – fortsatt TEST-utvikling

Siste commits: `80934c9` retter fullføringskontroll for private sjekkliste-oppgaver; `b0d5dc4` fjerner uverifisert JWT-dekoding fra login-UI. iPhone PWA `TEST_DIAG_TOKEN_EXCEPTION` er **fortsatt åpen**; klientens øvrige TEST-diagnostikk må først fjernes når feilen er diagnostisert og verifisert løst. Les topp i `project.md` og `utviklingsregler.md`. Ikke publiser eller endre PROD uten godkjenning. Prioriter samlet TEST-verifisering av auth/refresh, lagring, private oppgaver, kansellering og skatt. Push/iCal fortsatt utsatt.

---

# AKTIV STATUS – 19.11.2026 – samlet TEST-pakke under arbeid

Brukeren har godkjent begge listene i `project.md`. Arbeid på `feature/neon-test-integration` i `khelgevold/SKV138-test`. Nyeste kodearbeid: `de69d47` serialiserer gjenopprettet sesjon/manuell innlogging for å unngå dobbel state-bridge; `104bae4` beholder historiske private oppgaver og krever utfylte oppgjørsbeløp. Tidligere commits for bookingkort, innstillinger, skatt, gebyrer, kansellering og private oppgaveregler er dokumentert i `project.md`. **Ikke funksjonstestet eller godkjent**, og iOS PWA-tokenfeilen er fortsatt uavklart. Før PROD: målrettet verifikasjon av iPhone installert app, refresh, lagring, kansellering, økonomi og private oppgaver. Ikke utelat diagnostikk-opprydding. Push og iCal først etter godkjent TEST. Ikke endre main/PROD eller publiser uten særskilt godkjenning. Les også `utviklingsregler.md` og `parkeringsplassen.md`.

---

# START HER – 19.11.2026 – samlet versjonspakke påbegynt

Brukeren godkjente **samtlige punkter i begge listene** og ba ChatGPT starte utviklingen. Les øverste seksjon i `project.md` for komplett omfang (11 punkter) før arbeid, samt `utviklingsregler.md`, `parkeringsplassen.md` og faktisk kode. Jobb i `khelgevold/SKV138-test`, `feature/neon-test-integration`; `main` V16.23 og PROD urørt. Ikke utelat noen av de tidligere avtalte oversikt-/booking-/oppgaveforbedringene. iPhone PWA-innlogging og refresh-sesjon er to åpne blokkere. Brukeren vil ha samlet TEST-kandidat med minst mulig deploys, og én nødvendig handling om gangen. Push/iCal utsettes til godkjent øvrig TEST. Dokumenter konkret fremdrift, ikke påstå at en samlet pakke er ferdig før alle punktene er gjennomført og verifisert.

---

# START HER – SKV138, oppdatert 18.11.2026 kl. 21:20

## Kritiske innloggingsfeil – 19.11.2026 (må løses før PROD)
**To separate bekreftede brukeropplevelser i Neon TEST:**
1. **Nettleser:** Brukeren blir logget ut ved hver sideoppdatering/refresh. Forventning: aktiv innloggingssesjon skal beholdes etter refresh.
2. **iPhone installert webapp/PWA:** Innlogging feiler, mens vanlig Safari på samme telefon fungerer. Tidligere observert `TEST_DIAG_TOKEN_EXCEPTION`, også etter manuelt passord.

**Begge er blokkerende feil for PROD**, ikke ordinære forbedringsønsker. Undersøk målrettet når øvrige testfunn samles til neste rettingspakke; ikke anta at de har samme årsak. Unngå unødvendige tester og deploys. Pushvarsler (prioritet 1) og iCal (prioritet 2) skal vente til øvrig TEST er visuelt og funksjonelt godkjent.


## Ny prioritering – 19.11.2026
Brukeren vil først ferdigstille alle andre visuelle og funksjonelle forhold i Neon TEST og samle forbedringslisten for felles diskusjon. **Pushvarsler prioritet 1, iCal prioritet 2**, men ingen av dem skal påbegynnes før øvrig TEST er godkjent. Brukeren vurderer migrering av data til fremtidig PROD; dette er teknisk mulig, men migreringsomfang og valg mot ren oppstart avklares senere. Ikke kopier testdata ukritisk. Se øverste status i project.md. Ingen kode, DB-endring eller deploy nå.


Vi fortsetter SKV138 i GitHub `khelgevold/SKV138-test`, aktiv gren `feature/neon-test-integration`. Les først **øverste status i `project.md`**, deretter `utviklingsregler.md`, `parkeringsplassen.md` og relevant kode. Nyeste status overstyrer eldre historikk i dokumentene. ChatGPT gjør GitHub-arbeid selv, minimerer unødvendige Netlify-deploys og ber om kun én nødvendig brukerhandling av gangen.

**Nåværende status:** Neon TEST på https://skv138-neon-test.netlify.app fungerer i Safari på iPhone og PC. Innlogging, Neon GET/PUT og privat booking fungerer. Utleiebooking fungerte ikke pga. rekursiv `saveBooking`/hoisting, rettet i `backend-draft/test-site/app.html` commit `39709cc`; brukeren bekreftet at vanlig utleiebooking nå kan lagres. Netlify `SKV138_APP_ORIGIN` er korrigert (fjernet avsluttende skråstrek). PC-bunnmeny er gjort fast i TEST-koden. Godkjent V16.23 i `main` er urørt; ingen PROD.

**Brukeren tester nå hele appen** (booking, utbetaling, kansellering, oppgaver/sjekklister, lager, statistikk og innstillinger). Ikke avbryt med unødvendige tester. Hvis et problem hindrer videre testing, undersøk og rett målrettet. Ellers samle funn til en samlet kodepakke. Sjekk ved anledning at lagret utleiebooking finnes etter refresh (ikke eksplisitt bekreftet). **Åpen feil:** iPhone installert webapp/PWA får `TEST_DIAG_TOKEN_EXCEPTION` ved innlogging, mens Safari fungerer; må utredes før PROD. Midlertidig auth-diagnostikk skal fjernes før produksjon.

**Arbeidsregler:** Ingen endringer i `main`, Neon-data eller PROD uten avtale. Unngå ekstra CI-tester og Netlify-publiseringer uten behov. Oppdater `project.md` og `startnestechat.md` ved milepæler; `parkeringsplassen.md` kun for avtalte utsatte ønsker. Ikke forveksle gammel historikk under denne toppseksjonen med gjeldende status.

---

# START HER – ny chat SKV138 (18.11.2026 kl. 20:15)

Vi fortsetter SKV138 i GitHub `khelgevold/SKV138-test`, gren `feature/neon-test-integration`. Les gjeldende toppseksjon i `project.md`, `utviklingsregler.md`, `parkeringsplassen.md`, og relevant faktisk kode i `backend-draft/`. **Nyeste status overstyrer eldre historiske tekster lenger ned i dokumentene.** ChatGPT gjør alt mulig GitHub-arbeid selv; brukeren skal kun gjøre nødvendige UI-tester. Ikke gjør mer enn nødvendig; minimer Netlify-deploys og repetisjon.

**Faktisk status:** Neon TEST på https://skv138-neon-test.netlify.app er live. Neon Auth + backend allowlist + initialisert `shared`-tilstand er bekreftet. Brukeren har vist skjermbilde hvor hele V16-hytteappen vises etter innlogging, uten eksempelbookinger. GitHub Actions for nyeste commit `6e45109` er grønne. V16.23 i `main/index.html` er urørt; ingen PROD. TEST-appen er i `backend-draft/test-site/app.html`, innloggingsskallet i `backend-draft/test-site/index.html`; Neon-broen og serialisert lagring er i `backend-draft/v1623-state-bridge.mjs` og `legacy-save-queue.mjs`. SQL-seed er allerede kjørt. **Neon PUT/persistens er IKKE manuelt testet.**

**Første handling i ny chat:** Be brukeren, etter PC-omstart, opprette én testbooking i TEST, oppdatere siden og bekrefte at bookingen fortsatt finnes. Dette er eneste nødvendige test nå. Ikke start med ny kode eller gjentatte kontroller. Hvis lagring feiler, undersøk konkret feil før retting. Hvis den fungerer, avklar konkret PC-layout-avvik og deretter mobilvisning. Brukeren sier layouten ser feil ut; tidligere assistent konstaterte at PC-navigasjonens plassering følger eksisterende V16 CSS og ikke nødvendigvis er Neon-feil. Ikke redesign på spekulasjon. Teksten «V16 · Lokal testprototype» er fortsatt synlig. Ikke endre `main` uten avtale. Senere kan midlertidig JWT-diagnostikk ryddes i samlet release.

Brukeren ba om dokumentasjon og ny chat fordi PC skal restartes. Svar kort, uten å gjenta status i hver melding. Les `project.md` og `utviklingsregler.md` før arbeid.

---

## 18.11.2026 – Bekreftet etter TEST-seed
- Brukeren kjørte initialiserings-SQL og viste skjermbilde med «Tilgang bekreftet». Hele innloggings-, tilgangs- og database-GET-kjeden er bekreftet i live TEST. Ingen grunn til å gjenta auth-feilsøking.
- **Neste arbeid:** implementer V16.23-integrasjon med eksisterende `createSkv138Client`, GET før visning og sikker PUT/409-håndtering i `feature/neon-test-integration`. Undersøk eksisterende `index.html` `save()`/localStorage-mønster før endring; behold `main` uendret. Samle kodeendringer og tester før én planlagt TEST-deploy. Fjern midlertidig JWT-diagnostikk når integrasjonen er ferdig.

# Start neste chat – SKV138
Oppdatert: 2026-11-18


## 18.11.2026 – NYESTE STATUS: backend verifisert, seed klar
- **Overstyrer eldre 401-blokker:** JWT, allowlist og databaseforbindelse fungerer i live Neon/Netlify TEST. Feilen var en ekstra `/` på slutten av `NEON_AUTH_ISSUER` i Netlify; rettet. Forventet melding er nå «SKV138 TEST er ikke klargjort med data ennå» (HTTP 404 fordi `shared` mangler).
- V16.23 inneholder kun eksempeldata. Brukeren godkjente ren oppstart uten eksempelbookinger/-varer, med standardinnstillinger, oppgavemaler og lagerplasseringer.
- **Neste handling:** Be brukeren kjøre kopierbar `database/seed-neon-test.sql` i Neon **TEST** SQL Editor (idempotent, skriver kun dersom `shared` ikke finnes). SQL er lagret i GitHub, men **ikke kjørt**. Deretter bekreft at innlogging går til «Tilgang bekreftet».
- Fortsett deretter GitHub-arbeid i `feature/neon-test-integration` for å koble godkjent V16.23 UI til felles GET/PUT, uten å endre `main`. Begrens deploys, behold sikker autorisasjon og fjern midlertidig diagnostikk før ferdigstilling.

## GJELDENDE OVERLEVERING 18.11.2026 – LES DENNE FØRST
**Denne seksjonen overstyrer alle eldre «neste steg» og opplysninger om manglende TEST-deploy nedenfor.** Hent oppdatert `project.md`, `utviklingsregler.md`, `neon-backend-plan.md` og relevante backend-filer fra GitHub før nye endringer.

Vi jobber i `khelgevold/SKV138-test`, **kun** `feature/neon-test-integration`. Godkjent V16.23 i `main` er urørt; ingen SKV138 PROD finnes. Separat TEST-side: https://skv138-neon-test.netlify.app. Neon TEST ID `lively-block-14962279`; Neons interne `production`-gren er ikke app-PROD.

Ferdig: Neon Auth registrering og innlogging med e-post/passord; TEST-bruker allowlistet i `public.skv138_access`; SQL-tabeller `skv138_access`, `skv138_data`, `skv138_data_history`; runtime DB-rolle `skv138_runtime` med avgrensede grants og tilordnet `skv138_app_test`; hemmelig passord tilbakestilt; fire TEST Netlify env-vars (`DATABASE_URL`, `NEON_AUTH_JWKS_URL`, `NEON_AUTH_ISSUER`, `SKV138_APP_ORIGIN`); TEST Netlify-funksjon publisert. Ingen appdata er importert. TEST-nettstedet måtte settes til **Public** i Netlify Project visibility for at Netlify skulle slutte å svare med sin egen 401 `text/plain`; appens egen innlogging/autorisasjon er fortsatt påkrevd.

**Nåværende blokker:** Etter vellykket Neon-innlogging får klienten backend HTTP 401 JSON (JWT avvises). Backend i `backend-draft/skv138-state.mjs` verifiserer signatur via JWKS, eksakt issuer og **kun EdDSA**. Uverifisert JWT-issuer diagnostisert som `https://ep-twilight-sea-b979zblt.neonauth.c-7.eu-central-1.aws.neon.tech`. Siste kodeendring viser JWT-headerens ufarlige `alg` som `TEST JWT alg:` på innloggingsskjermen. **Vent på Netlify TEST-deploy og be brukeren oppgi kun algoritmen etter én innlogging.** Hvis algoritmen avviker, undersøk korrekt Neon-støttet signaturverifisering; hvis lik, kontroller JWKS/issuer/token-type uten å svekke sikkerhet. Ikke be om token, Authorization-header, passord eller connection string.

Når JWT er løst: verifiser allowlist/database; forvent `404 Not initialized` fordi `skv138_data` er tom; planlegg trygg initialisering/import og TEST-verifikasjon. Fjern midlertidig TEST-diagnostikk etterpå. Ikke anta at databaseforbindelsen er testet – 401 oppstår før DB-tilkobling.

Arbeidsregler: gjør alle mulige GitHub-endringer selv, unngå gjentatt manuell testing og Netlify-deploys, én brukerhandling av gangen, kort milepælplan/prosent, kopierbar SQL ved behov, dokumenter ved milepæler. Ingen PROD/main-endringer uten godkjenning. Oppdatert anslag: ca. 85 % for delmålet TEST-innlogging/backend-tilgang, ikke hele SKV138.

Kopier teksten under inn i ny ChatGPT-chat:

Vi fortsetter SKV138 i GitHub-repo `khelgevold/SKV138-test`. Hent og les `utviklingsregler.md`, `project.md`, `parkeringsplassen.md` og denne `startnestechat.md` direkte fra GitHub. Ved behov les også historiske `PROJECT.md`, `ARBEIDSREGLER.md` og `NY_CHAT_PROMPT.md`. Bruk nyeste status fremfor eldre loggnotater.

V16.23 er godkjent av brukeren på iPhone for alle faner (Oversikt, Bookinger, Kalender, Oppgaver, Lager Utleie/Privat, Statistikk og Innstillinger). Ingen kjente avtalte V16-UI-feil gjenstår. Dette er fortsatt en localStorage-basert prototype, ikke en sikker flerbrukerproduksjonsapp. Ikke endre godkjent funksjonalitet uten avtale.

Vi beholder ChatGPT → GitHub → Netlify og samler endringer for å spare Netlify-credits. Supabase Pro er vurdert for dyrt. Neon er valgt foreløpig som databaseplattform. Neon gratisprosjekt `SKV138-TEST` i Frankfurt er opprettet, prosjekt-ID `lively-block-14962279`. PostgreSQL og Better Auth er aktivert. Standardgren heter `production`, men er bare Neons standard grennavn og IKKE SKV138 PROD. Ingen brukere, appdatatabeller, appintegrasjon eller PROD-miljø er opprettet.

Neon Better Auth advarer om at alle på nettet kan registrere seg. Appen skal kun brukes av to godkjente personer (brukeren og Melinda). Sikker autorisasjon er et absolutt krav. Ingen hemmelige tilkoblingsstrenger i chat eller offentlig kode.

Neste konkrete steg: Be brukeren åpne `Better Auth → Configure Auth` i Neon TEST og sende skjermbilde. Kontroller innstillingene før endringer. Deretter planlegg datamodell, trygg nettlesertilgang, datamigrering og backup. Jobb selvstendig innenfor avtalte rammer, presenter kort plan og milepæler/prosent, og be bare om nødvendige brukerhandlinger. Ikke endre appkode eller publiser uten avtale.

## Oppdatert overlevering 18.11.2026 (overstyrer eldre status over)
- Neon TEST SQL-migrering med tre skv138-tabeller er kjørt vellykket av brukeren; ingen appdata migrert. Én Better Auth-bruker er opprettet i dashboard uten passord. Ikke be om å gjenta dette.
- Les [neon-backend-plan.md](neon-backend-plan.md) for API- og sikkerhetsplan.
- Neste: avklar faktisk Neon Better Auth-token/sesjonsverifisering og trygg passordflyt, bygg deretter API med eksplisitt tilgangsliste og atomisk versjonering. Ikke endre V16.23 eller deploy uten godkjenning. Følg utviklingsregler.md.

## 18.11.2026 – Backend-utkast i GitHub
- `backend-draft/skv138-state.mjs` og `backend-draft/README.md` er lagret, men ikke aktivert eller deployet. Les README for blokkere og sikkerhetspunkter. Ikke beskriv dette som ferdig API.
- Neste: verifiser Neon JWT-tokenflyt og issuer, opprett begrenset runtime-rolle/GRANT, bygg frontend-innlogging og migreringsflyt; samlet TEST-deploy først etter avklaring. V16.23 urørt.

## 18.11.2026 – Siste milepæl
- Les `backend-draft/state-contract.mjs`: V16.23 datakontrakt og skrivefri importforhåndsvisning er kodet, men ikke testet/aktivert.
- Neste: TEST-verifisering av Neon Auth, begrenset DB-login, trygg initialisering/import med godkjenning og frontend-integrasjon. Ingen deploy; V16.23 urørt.

## Siste kodearbeid
- `backend-draft/client-adapter.mjs` opprettet som inaktiv klientmodul. Neste: verifiser faktisk Neon Auth-token, fullfør innloggings-UI, opprett begrenset DB-login og trygg initialisering/import før TEST-deploy.

## 18.11.2026 – Gjeldende overlevering (overstyrer eldre «neste steg»)
- Arbeid i `feature/neon-test-integration`, ikke `main`. V16.23 i `main/index.html` er godkjent og skal ikke endres uten eksplisitt avtale. Ingen Netlify/PROD-deploy.
- Neon TEST SQL-tabeller er opprettet; én bruker opprettet i Neon-dashboard har credential uten passord. Ikke be om Configure Auth-skjermbilder igjen. Ingen allowlist-rader, runtime DB-rolle eller importert appdata.
- Les `backend-draft/README.md`, `backend-draft/test-site/index.html`, `backend-draft/neon-test-entry.mjs`, `backend-draft/skv138-state.mjs`, `backend-draft/netlify.template.toml` og `package.json`. En isolert TEST-side har innlogging, passordresettskjema og backend-tilgangskontroll. En draft Netlify-funksjon finnes, men ingen deploy.
- GitHub Actions var grønn etter rettet Neon Auth-pakke/import. Nyere endringer må kontrolleres. Verifiser live Neon Auth-metoder (inkl. token, reset og issuer/JWKS), sett opp minsteprivilegert DB-rolle, og klargjør samlet TEST-deploy med eksplisitt godkjenning. Ikke kall løsningen ferdig før faktisk autentisering og autorisasjon er testet.
- Gjør mest mulig samlet i GitHub, minimer manuelle steg, og oppdater dokumentasjon. Ingen hemmelige nøkler i kode eller chat.

## Sikkerhetsretting 18.11.2026
- `backend-draft/skv138-state.mjs` krever nå eksplisitt `NEON_AUTH_ISSUER` (ikke antatt hostname-origin). Bekreft eksakt verdi fra Neon Auth før TEST-deploy, sammen med JWKS og tokenmetode. Ikke svekk JWT-verifiseringen. Ingen live-test eller deploy utført.

## 18.11 – neste handling
- `redirectTo` for passordreset er koblet til isolert TEST-side; tilhørende test lagt til, ikke deployet. Neon TEST har Shared email provider. Avklar eksisterende/separat Netlify TEST-site og URL før deploy, og bekreft Auth trusted domain, eksakt JWT issuer/JWKS, runtime DB role, allowlist. Ingen PROD/V16.23-endringer. Ikke be om nye skjermbilder av tidligere viste Neon Auth-innstillinger.

## 18.11 – TEST Auth: registrering uten å slette eksisterende bruker
- Undersøkt Better Auth: serverbasert `setPassword` krever autentisert sesjon; passordreset-e-post er ikke mottatt. Vi sletter ikke eksisterende Neon-bruker eller endrer `neon_auth` direkte.
- Egen `Opprett TEST-bruker`-visning er nå lagt til i `backend-draft/test-site/index.html` på utviklingsgrenen. Bruker kan registrere med en annen e-postadresse som vedkommende kontrollerer og eget passord. Registrering gir ikke automatisk tilgang til SKV138-data; `skv138_access` håndheves i backend.
- Endringen er ikke bekreftet i CI eller publisert. TEST Netlify-site er separat; neste trinn: kontrollere GitHub Actions og foreta én bevisst TEST-deploy, så registrere bruker og verifisere autentisering.

