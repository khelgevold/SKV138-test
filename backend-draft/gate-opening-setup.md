# Adminåpning – klargjøring
Ikke aktiver åpning før kontrollert test. Eksisterende SMS-makroer og status/test beholdes.
## Netlify
Servervariabler: SKV138_GATE_OPEN_WEBHOOK_URL (egen HTTPS MacroDroid webhook med navn skv138-open-...), SKV138_GATE_OPEN_ACK_TOKEN (tilfeldig 32-byte hemmelighet, 64 hex-tegn). Ikke legg verdiene i GitHub.
## MacroDroid
Ny separat makro. Webhook mottar request_id. Avvis manglende/ugyldig ID og duplikater. Kontroller lokal 30-sekunderssperre, også ved gjentatt webhook. Ikke kølegg eller gjenta anrop automatisk. Før faktisk anrop må ID og sperre lagres lokalt. Bruk eksisterende verifiserte telefonanropshandling og nummer fra SMS-makroen, uten å endre den. Etter startet anrop send POST til https://skv138.helgevold.no/.netlify/functions/skv138-gate-open med Authorization: Bearer <egen ACK-hemmelighet>, Content-Type: application/json, body {"action":"ack","requestId":"<request_id>","status":"call_started"}. Ved sikkert konstatert feil bruk failed. Ikke bekreft fysisk åpning. Hvis MacroDroid ikke kan bekrefte startet anrop, la status være ubekreftet.
## Før release
- Gjennomgå SQL og API; test samtidige reservasjoner og avvisning av uautorisert bruker.
- Test webhook og callback med ufarlig handling før telefonanrop aktiveres.
- Kontroller duplikater, timeout, feil token, manglende konfigurasjon og ingen automatisk retry.
- Kontroller visning på iPhone og eksisterende SMS/test/status.
- SQL kjøres manuelt etter godkjenning. Netlify publiseres først etter uttrykkelig godkjenning.
- Oversikt-knapp og gjesteåpning er ikke med.
