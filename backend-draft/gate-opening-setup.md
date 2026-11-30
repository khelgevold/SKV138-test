# Adminåpning – klargjøring
Ikke aktiver åpning før kontrollert test. Eksisterende SMS-makroer og status/test beholdes.
## Netlify
Servervariabler: SKV138_GATE_OPEN_WEBHOOK_URL (egen HTTPS MacroDroid webhook med navn skv138-open-...), SKV138_GATE_OPEN_ACK_TOKEN (tilfeldig 32-byte hemmelighet, 64 hex-tegn). Ikke legg verdiene i GitHub.
## MacroDroid
Ny separat makro. Webhook mottar request_id. Avvis manglende/ugyldig ID og duplikater. Kontroller lokal 30-sekunderssperre, også ved gjentatt webhook. Ikke kølegg eller gjenta anrop automatisk. Før faktisk anrop må ID og sperre lagres lokalt. Send først POST til samme API som callback, med samme Bearer-token og JSON {"action":"claim","requestId":"<request_id>"}. Fortsett kun ved HTTP 200 og approved=true. Ved timeout, manglende svar eller annen status: avslutt uten anrop eller retry. Serveren godkjenner ID atomisk én gang innen 20 sekunder, med minst 30 sekunder mellom godkjenninger. Callback krever godkjent ID. Test først med ufarlig handling og status failed, uten oppringning. Bruk eksisterende verifiserte telefonanropshandling og nummer fra SMS-makroen, uten å endre den. Etter startet anrop send POST til https://skv138.helgevold.no/.netlify/functions/skv138-gate-open med Authorization: Bearer <egen ACK-hemmelighet>, Content-Type: application/json, body {"action":"ack","requestId":"<request_id>","status":"call_started"}. Ved sikkert konstatert feil bruk failed. Ikke bekreft fysisk åpning. Hvis MacroDroid ikke kan bekrefte startet anrop, la status være ubekreftet.
## Før release
- Gjennomgå SQL og API; test samtidige reservasjoner og avvisning av uautorisert bruker.
- Test webhook og callback med ufarlig handling før telefonanrop aktiveres.
- Kontroller duplikater, timeout, feil token, manglende konfigurasjon og ingen automatisk retry.
- Kontroller visning på iPhone og eksisterende SMS/test/status.
- SQL kjøres manuelt etter godkjenning. Netlify publiseres først etter uttrykkelig godkjenning.
- Oversikt-knapp utgår etter eiers beslutning; Adgang er eneste admininngang. Gjesteåpning er ikke med.

## Status 30.11.2026
Additiv migrasjon gate-opening-claim.sql kjørt i PROD. Eier bekreftet fem PASS i sekvensiell rollback-test; samtidighet og API/telefon er ikke testet. Nytt design og nedtelling er klargjort, ikke visuelt verifisert. Eksisterende telefonmakro må oppdateres før den nye callbacken vil fungere. Fysisk test planlagt til helgen. Ingen oppringning aktiveres før claim og lokal sperre er verifisert.
