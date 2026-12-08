# Dørlås – release og akseptansetest
Arbeidsgren: prep/skv138-door-command. Ingen merge eller deploy godkjent.
## Rekkefølge
1. Kjør door-command.sql etter eierens godkjenning.
2. Sett SKV138_DOOR_COMMAND_ENABLED=false. Opprett separat tilfeldig 32-byte token (64 små hex-tegn) og korrekt Homey webhook-URL. Roter tidligere eksponert statustoken.
3. Publiser først etter eksplisitt godkjenning. Homey skal ikke ha fysiske låsekort koblet til kommandoen under API-test.
4. Test avvisning ved manglende/feil token, manglende ID, ukjent ID, deaktivert hovedbryter, ikke-eier og feil origin.
5. Med fysisk handling fortsatt frakoblet: aktiver hovedbryter, test gyldig claim, duplikat, utløpt claim, gammel status og serverens sperre. Test begge eksakte godkjenningssvar.
6. Kontroller historikk, manglende statusbekreftelse og push. Push-jobben kjører hvert 15. minutt. Ett sendeforsøk per avvik.
7. Koble til fysisk handling først etter godkjente negative tester. Test lås opp/lås igjen, separat status og ACK, autolås og kontaktbrudd.
8. Ved avvik: deaktiver hovedbryter og fysisk handling i Homey. Ingen automatisk retry.
## Status
Kun statiske kodekontroller utført. SQL, API, push, UI og fysisk handling er ikke funksjonstestet. Hjemmelås er eierbegrenset; ingen gjestetilgang.
