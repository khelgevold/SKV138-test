## Status 05.12.2026 – fysisk bomåpning bekreftet

Bruker bekrefter at fysisk åpning av bom via MacroDroid ved trykk på Åpne bom i SKV138 Admin fungerer i PROD. Dette bekrefter ende-til-ende-funksjonen, men eksakt sluttkonfigurasjon av claim, lokal duplikatsperre, ACK og logg samt negative tester er ikke særskilt bekreftet i denne meldingen. Kontroller disse før endelig sikkerhetsgodkjenning. Ingen koderelease kreves for denne dokumentasjonsoppdateringen. Gjesteportalen utvikles i egen chat; SKV138 Admin, bom og dørlås videreføres her. Pushnavigasjon avventer reelt varmevarsel. Neste utviklingsområde etter sluttkontroll av bom er Homey-pilot for dørlås hjemme.

---

## Gjeldende status 03.12.2026 – adminåpning før fysisk test
PR #12–18 publisert. Adgang er eneste plassering av bomknappen, design godkjent. API owner-only med origin-kontroll, atomisk reservasjon minst 30 sekunder, kortlivet request_id, serverholdt webhook, ingen automatisk retry. SQL backend-draft/gate-opening.sql og gate-opening-claim.sql samt grants til skv138_app er kjørt i PROD. Claim-funksjonen krever gyldig pending ID yngre enn 20 sekunder, engangsclaim og minst 30 sekunder mellom claims. Rollback-tester rapporterte PASS for reservasjon og claim; cooldown-test for claim brukte ukjent ID og beviser ikke alene cooldown, samtidighet ikke testet. ACK krever claim og gyldig bearer, innen fem minutter. Anrop startet betyr ikke fysisk åpning. Logg uten telefonnummer/SMS-koder.
MacroDroid: separat SKV138 – Åpne bom, webhook skv138-open-admin, lokal dictionary gate_params med request_id, variabel-whitelist. Eksisterende POST ACK til https://skv138.helgevold.no/.netlify/functions/skv138-gate-open med Authorization Bearer (hemmelighet allerede konfigurert), JSON {"action":"ack","requestId":"{lv=gate_params[request_id]}","status":"failed"}. Ingen ringehandling. Før claim ble ACK failed bekreftet i Safari og PWA; etter claim-kravet vil gammel ACK avvises. Netlify SKV138_GATE_OPEN_WEBHOOK_URL og SKV138_GATE_OPEN_ACK_TOKEN konfigurert. Ikke gjengi hemmeligheter.
Helgeplan: les backend-draft/gate-opening-setup.md. Legg inn POST claim før enhver ringehandling, samme endpoint/bearer, JSON {"action":"claim","requestId":"{lv=gate_params[request_id]}"}. Nullstill lokale responsvariabler før HTTP, lagre status/body, fortsett kun ved HTTP 200 og approved true. Stopp ved timeout/ukjent/avslag, ingen retry. Lokal persistent duplikat-/30s-sperre før anrop, lagre ID/tid før anrop. Test først uten ringehandling med ACK failed; test avslag og duplikat. Først deretter kopier ringehandling fra eksisterende SMS-makro uten å endre den. ACK call_started bare når anrop er startet; verifiser fysisk bom separat. Bruk skjermbilder stegvis, ikke anta MacroDroid-menyer.
PWA 403 ble sporet til Netlify-origin i stedet for custom domain, også vanlig bookinglagring feilet. Reinstallasjon fra Safari på custom domain løste test, åpnekommando og lagring; push mottatt. Årsak til originbytte ukjent; manifest har relativ start_url og scope /. Ikke svekk origin-kontroll. Kontaktbrudd/gjenoppretting og ladebrudd bekreftet, batteri under 20 % kun simulert. Gjeste-API senere: bookingvindu fra midnatt ankomstdag til midnatt etter utsjekksdag, kun registrert booking, gjestebryter og misbruksvern. Ingen gjestetilgang til hjemmelås. Eldre status nedenfor er historikk.

---

# Bomservice for SKV138

## Lade- og batterivarsler – publisert

Brukeren har bekreftet at kontaktbrudd og gjenoppretting ga push på iPhone fra produksjonsdeploy `72a6be8`.

Arbeidsgrenen `prep/skv138-gate-power-alerts` legger til ett varsel når laderen har vært rapportert frakoblet i minst 15 minutter og ett når batteriet er under 20 %. Sjekken går hvert kvarter. En ny periode kan starte etter at telefonen har rapportert tilkoblet lader eller minst 20 % batteri. Det sendes ikke eget varsel ved 10 % eller når strømstatus normaliseres. Ukjent ladetype nullstiller ikke et pågående tilfelle. Status eldre enn 45 minutter brukes ikke til nye strømvarsler.

Kjør `backend-draft/gate-power-alert.sql` i Neon PROD før publisering. Flyt og pushvisning er kontrollert med simulerte data. Brukeren bekreftet 30.11.2026 at ladevarselet kom frem på iPhone i produksjonsversjon `f440e92`. Batterivarsel og gjentakelse på samme ladebrudd er kontrollert med simulerte data.

## Kontaktvarsler – klargjort

Arbeidsgrenen `prep/skv138-gate-contact-alerts` bruker dagens planlagte pushjobb. Jobben sjekker hvert kvarter og varsler eier når siste statusmelding er minst 45 minutter gammel, og én gang når en fersk melding igjen er registrert. Før første melding sendes ingen kontaktvarsel. Jobben registrerer tilstand etter at push-tjenesten har tatt imot varselet. Et avvist forsøk kan prøves igjen ved neste kjøring. Klikk på varselet åpner SKV138.

Kjør `backend-draft/gate-contact-alert.sql` i Neon PROD før publisering etter godkjenning. Varsling, gjenoppretting og vanlige oppgavevarsler er kontrollert med simulerte data. Faktisk push til iPhone gjenstår.

## Gjeldende status 30.11.2026 – Automatisk telefonstatus bekreftet

Automatisk telefonstatus er publisert i `5b3e5a8` og bekreftet i Bominnstillinger. Første verifiserte melding kom 30.11.2026 kl. 10:45:01 norsk tid med 94 % batteri, lader tilkoblet og mobilsignal −98. Makroen står på. Neon PROD fikk nødvendige rettigheter på den nye tabellen, dokumentert i `237e761`.

Den manuelle forbindelsestesten er bekreftet i Safari på produksjonsdomenet. En tidligere visning ga eiermelding ved trykk, selv om telefonstatus og forrige test kunne leses. Nøyaktig årsak til avslaget er uavklart. Varsling og bomknapp kommer i senere steg. Se `bomservice.md`.

Den separate MacroDroid-makroen sender batteriprosent, mobilsignal og ladetype hvert femte minutt til statusmottaket. Mottaket bruker `SKV138_GATE_STATUS_TOKEN`. Visningen henter siste melding når Bominnstillinger åpnes og markerer status som gammel etter 45 minutter uten ny melding.

## Gjeldende status 30.11.2026 – Toveistest bekreftet

Testknappen i Innstillinger → Bominnstillinger er publisert i produksjonsversjon `753103e`. Brukeren bekreftet at testen ble startet kl. 09.51.16 og at SKV138 registrerte svaret kl. 09.51.17, norsk tid, med låst Android-telefon på mobildata. Den separate testmakroen returnerte samme test-ID til SKV138. Tidspunktene er avlest med sekundoppløsning. Testen utførte ingen ringehandling.

Tidligere tester bekreftet mottak med låst skjerm etter 30 minutter på lading, utgående HTTPS og mottak etter omstart på minuttnivå. Neste steg er å kartlegge hvilke statusfelter telefonen kan rapportere og avklare intervall for automatiske statusmeldinger. Ett vellykket forsøk bekrefter at toveiskoblingen virker i denne testen. Automatisk overvåking og varsling gjenstår.

Den eksisterende SMS-testmakroen bruker `{battery}` for batterinivå og `{cell_signal_strength}` for mobil signalstyrke. Gjenbruk disse verdiene i statusrapporten. Registrer et eksempel på rå signalverdi før vi velger enhet og visning. Laderstatus skal bety om telefonen har ekstern strøm, også når batteriet er fullt. Med laderen tilkoblet rapporterte SMS-testen 90 prosent batteri, rå signalverdi −104, ladetype AC og ladeeffekt 4,327 W. Uten lader rapporterte SMS-testen 91 prosent batteri, signalverdi −104, ladetype `None` og ladeeffekt 0 W. Bruk `AC` som tilkoblet og `None` som frakoblet for oppsettet som ble testet. Andre verdier må tolkes ut fra måling eller vises som ukjent. Ladeeffekten er tilleggsinformasjon. Batteri, ladestatus og mobil signalstyrke er verifisert på telefonen via SMS. Automatisk rapportering til SKV138 er neste utviklingssteg.

Eldre statusnotater nedenfor beskriver arbeidet før den publiserte toveistesten.

Status 30.11.2026. Utkastet er klart for gjennomgang. Fase 0 er i gang. Implementering og publisering følger etter test og avklaring av resultatene.

## Mål og rammer

SKV138 skal oppdage tekniske avvik på den dedikerte Android-telefonen, varsle administrator og etter hvert tilby bomåpning og bomlogg. Eksisterende SMS-åpning gjelder gjennom hele utviklingen. Kameratens egen SMS-kode fungerer uavhengig av bookinger og gjestetilgang. Endringer i eksisterende SMS-makroer krever særskilt godkjenning. Administratorens iPhone-app er en selvstendig reserve.

PROD er eneste aktive miljø. Følg utviklingsreglene i repoet. Gjesteportalen bygges separat. Twilio, AI og automatisering av iPhone-appen inngår ikke.

## Overvåking og varsling

- En separat MacroDroid-makro sender status til et endepunkt med egen autentisering. SKV138 bruker serverens mottakstid. Utgangspunktet for prøvekjøring er hvert femte minutt. Endelig intervall bestemmes etter fase 0.
- Batterinivå, lading, Wi-Fi og mobilnett prioriteres. Signalstyrke, siste omstart og siste utførte bommakro inngår der data er pålitelige og tilgjengelige. SMS-makroene beholdes urørt i fase 0.
- En separat toveistest med unik test-ID kjøres automatisk hvert kvarter som utgangspunkt. «Test forbindelse» kjører samme test manuelt. Bare en gyldig bekreftelse med riktig ID teller som svar. Responstiden måles på serveren. Testmakroen inneholder ingen ringehandling.
- Målet er push innen omtrent én time ved kontaktbrudd, også uten aktiv booking. Forslaget er sjekk i dagens kvartersjobb og varsel ved minst 45 minutter siden sist mottatte status, normalt 45–60 minutter etter siste statusmelding. Før første mottatte status vises «Venter på første status».
- Foreslått varsel ved to mislykkede automatiske toveistester på rad dersom statusmeldingene fortsatt kommer inn. Ved samlet kontaktbrudd sendes ett kontaktvarsel. Vellykket test og fersk status brukes for å avgjøre hva som er gjenopprettet.
- Foreslåtte øvrige varsler er batteri under 20 prosent, kritisk batteri under 10 prosent, lader frakoblet i mer enn 15 minutter, rapportert bommakrofeil og rapportert omstart. Varsle ved endring og ved normal drift igjen. Ordinære vellykkede åpneforespørsler sender ingen push.

## Innstillinger, Oversikt og historikk

«Bomservice» vises sammenfoldet som standard under Innstillinger. Panelet viser driftsstatus, batteri, lading, tilgjengelig nettstatus, siste statusmelding, siste vellykkede toveistest, responstid, siste bomforespørsel, antall i dag og gjestetilgang når den funksjonen er tilgjengelig. Testknapp, adminknapp, bomlogg og statistikk kommer med tilhørende release. Oversikt viser bare advarsel ved avvik.

Bomloggen skal skille mellom forespørsel, eventuell bekreftet start på anrop og utfall som er ukjent. Fysisk bomstilling krever separat tilbakemelding fra bommen. Rapporter digital tilgjengelighet, registrert nedetid, feil, åpneforespørsler, kilder, gjennomsnittlig responstid og statushistorikk. Vis 7, 30 og 90 dager for tilgjengelighet. Perioder uten målegrunnlag vises som ukjente. Tekniske tester holdes utenfor antall åpneforespørsler.

Behold siste status, relevante statusendringer og nødvendige statistikkdata. Telefonnumre, SMS-koder og SMS-innhold lagres ikke i bomloggen. Kilder er admin, fremtidig gjesteportal og eventuelt de to SMS-makroene etter særskilt godkjenning. Tekniske tester får sin egen kategori.

## Åpne bommen

Når overvåking og adminåpning er verifisert, legges en bomknapp med bomikon på Oversikt. Grønt betyr at forbindelsen er bekreftet og at serveren tillater en åpneforespørsel. Rødt betyr at forbindelsen mangler eller er for gammel, og knappen er da sperret for åpning. Vis forklarende status ved siden av ikonet. Farge er et signal om forbindelsen, siden fysisk bomstilling ikke kan bekreftes uten tilbakemelding fra bommen. Serveren kontrollerer eiertilgang, status og sperre mellom åpneforespørsler ved trykk.


Admin kan åpne fra SKV138 uavhengig av booking. Autorisasjon kontrolleres på serveren. Makroens webhook og hemmeligheter holdes på serveren. Åpneforespørsler via API deler en atomisk sperre med minst 30 sekunder mellom godkjente forespørsler. Ved usikkert utfall sender systemet ingen automatisk ny åpnekommando. SMS-reserven er uavhengig av denne sperren.

## Gjeste-API og reserve

I en senere release kan gjesteportalen vise «OPEN GATE» uten innlogging eller personlig lenke, forutsatt at dette er forenlig med grunneiers tilgangsregler. Serveren verifiserer gjestebryteren og minst ett gyldig privatopphold eller én registrert, ikke-kansellert utleiebooking ved hver forespørsel. Uregistrerte kalenderimporter og rene tilgjengelighetsblokker gir ingen bomtilgang. Vinduet er fra kl. 00.00 på ankomstdagen til kl. 00.00 dagen etter utsjekkdagen, med sluttidspunktet ekskludert, i Europe/Oslo. API-et avviser åpning når bookingstatus ikke kan verifiseres og returnerer ingen bookingdetaljer. Admin kan slå av gjestetilgangen umiddelbart. API-et må begrense automatisert misbruk.

Reserve i ankomstinformasjonen er eksisterende SMS og kontakt med administrator. Reservenummeret på bommen settes mellom disse bare hvis grunneier godkjenner ordinær bruk. Dersom det er et nødnummer, holdes det utenfor den ordinære rekkefølgen. Eventuell bookingbegrensning av gjestenes SMS-kode vurderes separat. Dagens SMS-reserve og kameratens uavhengige tilgang er førende for den avklaringen.

## Fase 0

Registrer telefonmodell, Android-versjon og MacroDroid-versjon. Bruk en separat testmakro med teknisk bekreftelse og uten ringehandling. Ingen eksisterende SMS-makro endres. Registrer observert resultat og om telefonen kom tilbake av seg selv.

| Kontroll | Hva vi registrerer |
|---|---|
| Telefon våken og skjermen låst | Statusmelding og gyldig svar med samme test-ID. |
| Lengre inaktivitet | Ved behov, observer intervall mellom statusmeldinger og om toveistesten fortsatt svarer. |
| Wi-Fi og mobildata | Hvert nett for seg og overgang mellom dem. Registrer tid til gjenopprettet kontakt. |
| Omstart | Kontroller før første opplåsing og igjen etter opplåsing. Dokumenter eventuell nødvendig manuell handling. |
| Lading og bakgrunn | Hvilke statusfelt som er tilgjengelige. Gjennomgå batterioptimalisering, oppstart, bakgrunnsaktivitet og strømsparing på denne modellen. |
| Forbruk | Sjekk faktisk Netlify- og Neon-abonnement og anslå funksjonskjøring. Vurder om hyppige statusoppdateringer holder Neon aktiv, og velg lagringsmåte og intervaller deretter. |

### Testresultater 30.11.2026

- Ulåst Android-telefon. Forespørselen fra nettleseren på Android ga «OK», og testmakroen skrev en ny linje i User Log.
- Låst Android-telefon med avslått skjerm. Forespørselen fra Safari på iPhone ga en ny linje i User Log. Dette bekrefter mottak og kjøring av testmakroen med låst skjerm.
- På lading med låst skjerm og skjermen av i 30 minutter. Brukeren bekrefter at testmakroen fortsatt ble utløst fra iPhone.
- Alle testene hittil gikk over mobildata. Telefonen var ikke koblet til Wi-Fi. Mobildata er dermed bekreftet også etter 30 minutter på lading med låst skjerm.
- Etter omstart over mobildata. Safari på iPhone svarte «OK» kl. 09.16 før første opplåsing. Brukeren fant testlinjen i MacroDroids User Log med samme klokkeslett etter å ha låst opp. Tidspunktene er sammenlignet på minuttnivå.
- Brukeren har brukt telefonen til SMS-basert bomåpning i omtrent seks måneder mens den har stått på lading. Sammen med mottakstesten etter 30 minutter gir dette grunnlag for å gå videre uten å vente på en separat overnattingstest. Langtidstest av nettfunksjonen kan kjøres parallelt senere.
- Utgående HTTPS over mobildata med låst skjerm er bekreftet. Webhook fra iPhone utløste testmakroen. MacroDroid hentet den offentlige SKV138-manifestfilen og logget HTTP 200. Den eksisterende bommakroen ble ikke endret.
- En serverbekreftelse med unik test-ID gjenstår. SKV138 må opprette en kortlivet test-ID, sende den med forespørselen og registrere mottakstidspunktet når testmakroen returnerer samme ID til et autentisert testendepunkt. En forespørsel om manifestfilen gir bare lokal bekreftelse. Wi-Fi og nettbytte kan testes separat dersom Wi-Fi skal brukes i drift.

### Første testøkt

1. Registrer telefonmodell, Android-versjon og MacroDroid-versjon. Sjekk om telefonen vanligvis bruker både Wi-Fi og mobildata.
2. Bruk en separat testmakro som bare bekrefter en teknisk testforespørsel. Start med én test mens telefonen er våken og én med låst skjerm. Kontroller at begge svarene kan knyttes til riktig forespørsel og at ingen anrop startes.
3. Gjenta etter lengre inaktivitet og på hvert nett. Ta omstartstesten til slutt når telefonen er fysisk tilgjengelig for opplåsing og det passer for dagens SMS-tjeneste.
4. Dokumenter hvilke statusfelt som kan leses og hvordan telefonen henter seg inn. Bruk resultatet og faktisk abonnement til å velge intervall og lagring.

Fase 0 er gjennomført når testene er dokumentert og vi har valgt intervaller og akseptert eventuell begrensning før første opplåsing. Modellspesifikke innstillinger og hvilke statusfelt som kan brukes i første release står åpne frem til testen. Grunneiers avklaringer gjelder gjestereleasen og reservenummeret.

## Testendepunkt på arbeidsgren

Prøven bruker ett kortlivet test-ID som sendes til den separate testmakroen under navnet `test_id`. Telefonen returnerer ID-en i JSON med handlingen `ack`. Tjenesten lagrer bare et hash av ID-en og tidsstemplene for start, utløp og mottak. Eier må være innlogget for å starte eller se resultatet. En bekreftelse kan bare registreres én gang innen fem minutter. Tjenesten kan starte makroen tidligst 30 sekunder etter forrige test. Den bruker den eksisterende eierkontrollen fra SKV138.

Før fysisk test må vi konfigurere den separate webhook-lenken i Netlify og opprette testtabellen. Testvisningen er lagt i det sammenleggbare panelet Bominnstillinger under Innstillinger. Den viser start, status og tidspunkt for svar for siste test. MacroDroid må få inn og returnere test-ID-et. Arbeidet ligger på `prep/skv138-bomservice-phase-0`. Publisering kommer etter kontroll.

## Rekkefølge

1. Godkjenn utviklingsplanen og gjennomfør fase 0.
2. Release 1 gir sikkert statusendepunkt, lagring og visning i Innstillinger.
3. Release 2 gir toveistest, overvåking, push og avviksvisning på Oversikt.
4. Release 3 gir adminåpning, bomlogg, kilder og statistikk. Test sammen med kameraten der det er relevant.
5. Release 4 gir gjeste-API med bookingkontroll og gjestebryter. Gjesteportalens frontend håndteres i eget prosjekt.
