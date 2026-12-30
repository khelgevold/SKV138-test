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

# Fremdriftsplan – SKV138 Admin – 08.12.2026

## Gjeldende rammer
Kun PROD, release/skv138-prod, skv138.helgevold.no, Neon, Netlify, Better Auth. Gjesteportal i separat chat. Les utviklingsregler.md. Bruk prep-gren, syntetiske tester, additive SQL, eksplisitt godkjenning før merge/deploy. Bruker har kun nettleser/mobil på jobb, ingen terminal. Ingen nye kostnader uten avklaring.

## Status og milepæler
1. Adgang: fysisk bomåpning bekreftet; sluttkontroller claim/lokal sperre/ACK og negative tester gjenstår. Ingen fysisk bomsensor. Kontaktbrudd/gjenoppretting og ladebrudd testet; batteri under 20 % simulert. Dørlås hjemme: status og toveis Homey-probe bekreftet (PR 19–22). Bruker har også rapportert lås opp/lås igjen med oppdatert logg/status i prosjektkontekst, men verifiser faktisk PROD-kode og Homey-konfigurasjon før status erklæres ferdig; siste dokumenterte PR 22 har deaktivert fysisk styring. Ikke gjenta allerede verifisert arbeid. Siste konkrete flow-steg i denne chatten: HTTP-respons og statuskode tilgjengelige som tagger; AND statuskode 200, deretter eksakt svar approved foreslått. Fjern midlertidig manuell trigger før fysisk handling. Eierautorisert, engangsclaim, kort utløp, sperre, ingen automatisk retry ved ukjent resultat, separat faktisk status. Ingen gjestetilgang til hjemmelås. Eksponert status-token må roteres; ikke gjengi hemmeligheter. Dørlåskontaktpush ikke reelt testet. Hjemme og hytte kan ha ulike Homey-sentraler; ikke slå sammen uten verifisering.
2. Pushadministrasjon: register over alle typer, status, sist sendt, sist mottatt (klientkvittering, ikke antatt fra sendesuksess), redigerbar tittel og tekst, testvarsel, standardtekst, historikk. Kategorier Bom, Dørlås, Homey, Hyttevarme, Elbillader, Bookinger/kalender, Oppgaver. Gjenbruk eksisterende sender og abonnement. Kritiske varsler beskyttes mot utilsiktet deaktivering. Eksterne Homey-varsler merkes Administreres i Homey; redigering og mottakshistorikk ikke tilgjengelig uten integrasjon. Dedupliser per feilperiode. Faktiske eksisterende typer: bomkontakt 45 min + gjenoppretting, ladebrudd 15 min, batteri <20 %, dørlåskontakt 15 min + gjenoppretting, oppgave nærmer seg, nye importerte reservasjoner etter første import (verifiser faktisk kode). Jobb hvert 15. minutt. Pushnavigasjon til Adgang/Bookinger/Oppgaver implementert, reell test gjenstår.
3. Homey: all varme styres av Homey. Uavhengig heartbeat foreslått hvert 5. minutt, varsel etter 15 min uten rapport (15–30 min med dagens jobb), gjenoppretting. Samordne enhetsvarsler ved samme sentralbrudd, sjekk enheter etter recovery. Heartbeat beviser ikke fysisk enhetsstatus.
4. Kalender/varme: IcalCalendar har WHEN Synkroniseringsfeil oppstod (skjermbilde bekreftet); bruker kan konfigurere direkte Homey-push, ikke bekreftet gjort. Temperaturfeil håndteres i Homey, verifiser faktisk flow og reell automatisk temperaturendring. SKV138 overvåker Homey-spesifikk kalenderhenting, foreslått 45 min terskel etter bekreftet intervall; identifiser Homey separat fra andre klienter, ikke logg hemmelig URL. HTTP-suksess beviser ikke at kalender er tolket; undersøk mulighet for rapportert neste booking/synkstatus. Ikke legg inn falske bookinghendelser som kan trigge varme. Fjern automatisk generering av varme på/av og bomtest når sikkerhetsnett verifisert; bruker sletter eksisterende selv, behold historikk og manuell styring.
5. Elbillader: avklar modell, Homey-kort, faktisk status, styring og sikker fallback. Statuskort med sist rapportert, logg, manuell overstyring, kontakt/kommandoavvik. Ingen antakelse om fysisk støtte før inspeksjon.
6. Bookingautomatikk: bookingens avhuking for elbillading styrer ønsket tilstand. Privat booking default aktivert, utleie default av. Admin avhuking før innsjekk aktiverer ved start, etter innsjekk umiddelbart; portalbetaling verifisert før samme avhuking oppdateres, ingen dobbeltkjøp. Foreslått deaktivering ved utsjekk/fjernet avhuking, ingen aktiv booking = sperret, manuell overstyring. Avklar tidsvinduer, overlapp/tilstøtende bookinger, sletting/endring/refusjon og override-varighet; avstem ønsket/faktisk status ved recovery, ingen blind retry. Push ved mislykket aktivering/deaktivering og kontaktbrudd/gjenoppretting. Portal separat, sikkert API.
7. Helhetlig test: kalenderfrigjøring etter sletting (privat blokkering begge plattformer bekreftet), importvarsler, pushnavigasjon, feil/recovery, autentisering, databevaring. Eventuell kodeopprydding kun etter inspeksjon og avgrenset godkjenning. Øvrige parkerte ønsker beholdes.

## Neste konkrete handling
Les dokumenter og faktisk PROD-kode for dørlås, sjekk om senere release finnes og avklar kun reelt manglende Homey-steg. Deretter ferdigstill adgang før felles pushregister. Ikke kjør tidligere migreringer om igjen uten behov. Planen er foreslått rekkefølge, ikke godkjenning av deploy. Ingen produksjonskode endret ved overlevering.


## Oppdatering 15.12.2026 – booking, økonomi og push
Prep-gren `prep/booking-messages-tax-ui`: flervalg av plattformer med bakoverkompatibel mapping, komplette meldingsmaler med tilvalgsbetingelser, manuell forhåndsvisning og valg ved tvetydighet. Eldre sales-masker tolkes foreløpig som velkomstgruppe; kontroller mot faktiske Finn-maler før bruk. Skatteestimat fordeles kronologisk per overnattingsdato og kanselleringsdato; skattemessig tidfesting må avklares, ikke bruk som fasit for skattemelding. Fire økonomibokser; faktisk utbetalingsavstemming uendret. Kompakt pushredigering og historikkoppdatering etter test; mottakskvittering fortsatt ikke bekreftet. Ingen forventet SQL-migrering. GitHub Actions #205 bestått på d164f386; funksjonstester med eksisterende data gjenstår. Ingen merge/deploy uten eksplisitt godkjenning. Deretter gjenopptas Homey-heartbeat, kalenderkontroll, varme og elbillader.


### Godkjenning 15.12.2026 – PR 26
Merget 2e17df55864fc0f7d1590e6424ca30919f794378; Netlify Published bekreftet av bruker. Alle seks praktiske funksjonstester godkjent: økonomibokser, oppgaveregler, meldingsmaler, automatisk meldingsvalg, Booking.com-meldinger, pushadministrasjon. Første automatiske Finn-valg feilet, fungerte ved ny åpning; årsak ikke bekreftet. Push-mottakskvittering ikke særskilt bekreftet. Foreslått senere UI-endring: Brukes ved → Meldingsgruppe. Skattemessig tidfesting fortsatt uavklart. Neste hovedløp: uavhengig Homey-overvåking, kalender, varme og elbillader. Ingen SQL utført for PR 26.


## 16.12.2026 – Mindre release PR #27
- Merget til PROD: `2657fdc4091b0b7d0a926fe8c2616fde4c3fc319`. Netlify Published bekreftet av bruker.
- Utsjekkede ubetalte utleiebookinger beholdes under aktuelle bookinger, med egen gruppe; bekreftet inntekt inkluderer ubetalte avsluttede opphold. Avbestillingsregler og årsfordeling beholdt.
- Meldingsdialog: avstander, scrollbar og Meldingsgruppe.
- Automatiske tester #207: success. Ingen SQL.
- Praktisk test 3 (meldingsdialog, fem punkter) og test 4 (meldingsmaler, tre punkter) godkjent av bruker.
- Test 1 (utbetalingskø) og test 2 (økonomi før/etter registrert utbetaling) utsatt til reell utsjekket ubetalt booking foreligger. Ikke endelig funksjonsgodkjent. Ingen kunstige PROD-bookinger.
- Hovedprosjekt kan fortsette med uavhengig Homey-overvåking. Årsfordeling ved utbetaling over årsskifte og skattemessig tidfesting er ikke endret eller avklart i denne releasen.

