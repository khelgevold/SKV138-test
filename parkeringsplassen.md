## Gjeldende parkeringsstatus – 28.12.2026

- Booking.com-prisplan 2027: gjenopptas senere i uken etter brukerens ønske. Se `SKV138-prisplan-2027.md` med siste FINN/Airbnb-oppsett og tidligere Booking.com-utkast.
- Lesing av plattformpriser og prisavvik: senere, ikke del av neste release. Undersøk autorisert integrasjon før bygging; skjermbilder kan brukes som manuelt grunnlag.
- Større Homey-/sikkerhetsprosjekt, dørlås-pilot og gjesteportal fortsatt parkert som tidligere.
- Sentral prisstyring av tilleggsprodukter, sengetøypakker, bookingkort og samlet tilleggsinntekt er flyttet til aktiv neste release, se project.md. Dette er ikke utleieprisplanen.

---

## 28.12.2026 – utsatt

- Booking.com-prisplan 2027: gjenopptas senere i uken (FINN/Airbnb behandlet separat).
- Prisavvik på tvers av plattformene: fremtidig funksjon, ikke del av liten adminrelease.
- Større Homey-/sikkerhetsarbeid og gjesteportal: uendret parkert.

---

## 08.12.2026 – Overført til aktiv fremdriftsplan

Se fremdriftsplan.md for prioriterte leveranser og åpne avklaringer. IcalCalendar har kortet Synkroniseringsfeil oppstod; bruker kan varsle direkte fra Homey. SKV138 skal uavhengig overvåke Homey og Homey-spesifikk kalenderhenting. Homey-varsler kan listes som eksternt administrert; ikke påstå mottak eller redigering uten integrasjon. Tidligere ønsker beholdes.

## 08.12.2026 – Uavhengig Homey-overvåking

Bruker presiserer at all oppvarming styres av Homey, men at det mangler uavhengig varsling hvis Homey er ute av drift. Krav: SKV138 overvåker Homey uten å være avhengig av Homey for å sende feilvarsel. Foreslått separat heartbeat hvert 5. minutt, kontaktbrudd etter 15 min og gjenopprettingsvarsel, kontroll via eksisterende Netlify-jobb (15 min intervall, faktisk varsel normalt 15–30 min etter siste rapport). Skill generell Homey-kontakt fra enhetsstatus og faktisk temperaturkommando; samordne varsler for å unngå duplikater ved felles kontaktbrudd. Inkluder i Innstillinger → Pushvarsler med status, mottak og redigerbar tekst. Ingen kodeendring.

## 08.12.2026 – Elbillading ved private bookinger (avklart)

Bruker beslutter at elbillading skal være aktivert som standard på alle private bookinger. Samme bookingstyrte automatikk som for utleie: aktivering innenfor oppholdet, deaktivering ved avslutning. Manuell overstyring foreslått beholdt. Ingen kodeendring.

## 08.12.2026 – Presisering elbillading

Bruker presiserer at bookingens avhuking for elbillading skal trigge automatikken uansett om administrator registrerer før innsjekk, gjest kjøper via portal, eller administrator huker av etter innsjekk. Før innsjekk planlegges aktivering ved oppholdsstart; under opphold aktiveres umiddelbart. Portalbetaling må verifiseres før avhuking. Felles ønsket tilstand, ikke separate automatikker. Foreslått: deaktivering ved fjernet avhuking eller utsjekk, statusbekreftelse og avviksvarsling. Privat opphold, eksakte tidsvinduer og manuell overstyring avklares. Ingen kodeendring.

## 08.12.2026 – Samlet driftsvarsling og elbillader (bestilt)

Ferdigstill og verifiser eksisterende automatiske pushvarsler. Koble på elbillader og bookingstyrt automatikk; avklar Homey-integrasjon, forhåndsbestilt/kjøpt lading, aktivering/deaktivering, bekreftet status, manuell overstyring og feilvarsling. Innstillinger → Pushvarsler skal liste alle varseltyper med status, sist mottatt og redigerbar pushtekst. Skill faktisk mottaksbekreftelse fra serverens sendetid; ikke vis mottatt uten klientkvittering. Foreslå kategorier Bom, Dørlås, Hyttevarme, Elbillader, Bookinger/kalender og Oppgaver; avklar Homey-varsler for å unngå duplikater. Fjern automatisk generering av oppgaver for varme på/av og bomtest; bruker sletter eksisterende selv. Ingen sletting av historikk. Ingen kodeendring eller publisering i denne dokumentasjonsoppdateringen.

## Status 05.12.2026 – fysisk bomåpning bekreftet

Bruker bekrefter at fysisk åpning av bom via MacroDroid ved trykk på Åpne bom i SKV138 Admin fungerer i PROD. Dette bekrefter ende-til-ende-funksjonen, men eksakt sluttkonfigurasjon av claim, lokal duplikatsperre, ACK og logg samt negative tester er ikke særskilt bekreftet i denne meldingen. Kontroller disse før endelig sikkerhetsgodkjenning. Ingen koderelease kreves for denne dokumentasjonsoppdateringen. Gjesteportalen utvikles i egen chat; SKV138 Admin, bom og dørlås videreføres her. Pushnavigasjon avventer reelt varmevarsel. Neste utviklingsområde etter sluttkontroll av bom er Homey-pilot for dørlås hjemme.

---

## Gjeldende prioritering 03.12.2026
Aktivt: fysisk bomtest i helgen, reelt varmevarsel om ca. en uke for pushnavigasjon, kalenderfrigjøring ved sletting. Adgang-design og separat deaktivert dørlåskort gjennomført i PR #18. Ingen bomknapp på Oversikt.
Neste etter bom: Homey-pilot med egen dørlås hjemme før kjøp til hytta. Foreslått én Advanced Flow med fire innganger: lås opp, lås, hent status, og status-/batteriendring tilbake til SKV138. Kontroller faktisk låsestatus før handling, returner faktisk status, sikker claim før handling; ingen gjestetilgang til hjemmelås. Dynamisk knapp: låst grønn Lås opp, ulåst oransje Lås, ukjent deaktivert. Dørsensor separat hvis tilgjengelig. Ikke implementert. Verifiser støtte for PIN-administrasjon i Homey før kjøp. Fremtidig unike tidsavgrensede booking-PIN-er, automatisk oppretting/endring/sletting ved utsjekk/kansellering, meldingsmal og gjesteportal, permanente familiekoder og manuelle koder for håndverkere/vask, varsel ved feil. Gjesteportal eget senere prosjekt. Øvrige åpne ønsker: egen konto til Melinda (ikke bekreftet), headerbilder. Eldre status nedenfor er historikk.

---

## Gjeldende oversikt 30.11.2026

Åpent i SKV138: egen produksjonskonto til Melinda (status ikke bekreftet) og headerbilder. Ikke registrerte kalenderbookinger, én natt, Logg ut, fanetittel «SKV138» og iPhone-ikon er implementert. Installert ikon og eventuell sluttkontroll av utlogging kan verifiseres ved behov.

Bomservice og kalendersynk er aktive arbeidsområder. Se `startnestechat.md`. Gjesteportalen er et eget senere prosjekt.

## Prioritering 29.11.2026

Kalenderimport og tilgjengelighetseksport er klargjort for neste release. Bomservice gjenopptas etter denne releasen. Utkast og fase 0 ligger på `prep/skv138-bomservice` i `bomservice.md`.

## Gjeldende beslutning 25.11.2026 kl. 16:01 – Kun PROD

Brukeren bekrefter at siste release fungerer fint. Innlogget sluttkontroll av siste MESK-/Pushvarsler-release (5d1f25c) anses godkjent av brukeren. Aktiv løsning: https://skv138.helgevold.no/ (GitHub khelgevold/SKV138-test, release/skv138-prod). Fra nå av brukes ikke separat TEST-miljø. Tidligere TEST-instrukser nedenfor er historikk og overstyres av denne beslutningen. TEST-gren, database og Netlify-site slettes ikke uten særskilt godkjenning. Bruk midlertidig prep-gren for kode og målrettede kontroller med syntetiske data før samlet PROD-release; ikke et nytt permanent miljø. Behold PROD-data, autentisering, miljøvariabler og eksisterende ID-er. SQL-endringer skal være bakoverkompatible og risikovurderes; backup/rollback ved behov. Ingen PROD-publisering uten eksplisitt godkjenning. Dokumentasjonsendringer alene skal ikke kreve deploy. Homey-import/oppdatering er ikke særskilt bekreftet i denne meldingen; ikke anta at den er testet. Ingen ny funksjonell release avtalt.

# Parkeringsplassen – SKV138
Opprettet: 2026-11-18.

Her registreres utviklingsønsker som er diskutert og avtalt utsatt. Dette er ikke en liste over feil i godkjent V16.23.

| Ønske | Status | Kommentar |
|---|---|---|
| Pushvarsler | Gjennomført | Publisert i PROD; siste panelendring godkjent. |
| Dynamisk iCal-abonnementsfeed for Homey | Implementert; Homey-verifisering ikke særskilt bekreftet | Kontroller kun ved behov. |

## Neste utviklingsrunde

1. Nye bookinger skal foreslå to netter. Brukeren skal kunne endre til én natt, og datoene skal lagres riktig.
2. Sett opp egen PROD-konto for Melinda med e-post og passord hun selv velger. Bruk appens registrering og gi tilgang via `skv138_access`. Kontroller godkjent fremgangsmåte i innloggingsdokumentet.
3. Legg inn headerbilder øverst i appen og på nettsiden. Avklar bilder og plassering før endringen.
4. Legg inn et SKV138-ikon for den installerte iPhone-webappen, og kontroller ikonet på hjemskjermen.
5. Legg til «Logg ut». Sjekk at F5 ikke gjenoppretter den avsluttede økten, og at ny innlogging fungerer.
6. Endre Chrome-fanens tittel fra dagens TEST-tittel til «SKV138».

Legg kun til ønsker som brukeren har godkjent for senere vurdering. Fjern eller merk som gjennomført når de implementeres.

