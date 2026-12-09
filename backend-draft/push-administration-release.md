# Pushadministrasjon – releaseplan 09.12.2026

Utviklingsgren: prep/push-administration. PROD: release/skv138-prod.
Ni eksisterende automatiske varslingstyper samles. Eksisterende abonnementer, terskler og duplikatbeskyttelse beholdes. Homey, varme og elbillader er ikke integrert i denne releasen.

## Før merge
- Gjennomgå kode og kjør automatiserte tester; ingen utsending fra preview.
- Eier kjører push-administration.sql i Neon PROD. Additiv migrering; ingen eksisterende data slettes.
- Bekreft migrering og Netlify build. Merge kun etter eksplisitt godkjenning.

## Etter publisering
1. Åpne Innstillinger > Pushvarsler. Bekreft abonnement, ni typer og kategorier.
2. Test redigering, lagring og standardtekst. Kritiske typer kan ikke slås av.
3. Send testvarsel for bom, dørlås, booking og oppgave. Bekreft riktig navigasjon, mottatt og åpnet. Testvarsler må ikke erstatte ordinære varsler.
4. Bekreft ordinære varsler og eksisterende deduplisering. Test manglende kontakt og gjenoppretting under kontrollerte forhold.
5. Bekreft at ikke-eier avvises og ugyldige kvitteringer ikke endrer historikk.
6. Ved feil: stopp merge hvis ikke publisert; etter publisering vurder revert av release. Behold additive tabeller.

## Begrensninger
Sendt betyr akseptert av pushleverandør; mottatt betyr service worker har kvittert etter visning; åpnet betyr klikk. Manglende kvittering er ikke bevis på manglende levering. Historikk viser siste 100 hendelser. Kvitteringsnøkler gyldige i 30 dager. Automatisk historikkopprydding er ikke implementert. Testvarsler teller ikke i ordinære siste-tidspunkter. Deaktiverte ikke-kritiske varsler etterleveres ikke automatisk ved reaktivering. Eksterne Homey-varsler administreres fortsatt i Homey. Praktiske tester gjenstår.
