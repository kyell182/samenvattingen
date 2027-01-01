# Les 8: Reverse proxies

Hoe publiceer je meerdere webapplicaties via een gecontroleerde ingang? Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 8 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch8). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 8](../samenvattingen/Hoofdstuk%208%20-%20Reverse%20proxies%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- een forward en een reverse proxy onderscheiden;
- een request volgen van naam tot backend;
- host-based en path-based routing kiezen;
- entrypoint, router, middleware en service uitleggen;
- TLS termination, re-encryption en passthrough vergelijken;
- backends afschermen en dat bewijzen;
- methodisch zoeken waar een request strandt.

## De route door deze les

```mermaid
flowchart TD
    A[1. Wat is een reverse proxy] --> B[2. Namen en routing] --> C[3. Traefik] --> D[4. Poorten en TLS]
    D --> E[5. Forwarded headers] --> F[6. DMZ en afscherming] --> G[7. Headers, limieten en beschikbaarheid] --> H[8. Logs, troubleshooting en testen]
```

## 1. Wat is een reverse proxy?

Stel dat Vandaele drie webapplicaties heeft: een intranet, een helpdesk en een statuspagina, elk op een eigen interne server. Een **proxy** is een tussenpersoon die verzoeken aanneemt en namens iemand anders doorstuurt. Een **reverse proxy** staat vóór de servers: hij ontvangt alle webverzoeken, kiest de juiste applicatie, stuurt het verzoek daarheen en geeft het antwoord terug aan de client. De client praat alleen met de proxy. De server erachter die het echte werk doet, heet de **backend**.

| | Forward proxy | Reverse proxy |
| --- | --- | --- |
| werkt namens | de clients | de servers |
| richting | meestal uitgaand | meestal inkomend |
| vraag | welke sites mag je bezoeken? | welke applicatie krijgt dit? |
| voorbeeld | webfilter op school | een IP voor intranet, helpdesk en status |

```mermaid
flowchart LR
    C[Client] --> P[Reverse proxy]
    P --> I[Intranet]
    P --> H[Helpdesk]
    P --> S[Status]
```

Het verschil zit dus in **wiens belang** de proxy dient. De webfilter op school staat bij de gebruikers en bepaalt wat ze op het internet mogen: **forward**. De ingang voor de eigen applicaties staat bij de servers: **reverse**. Een VPN-tunnel naar kantoor is **geen van beide**: die geeft een netwerkpad, maar kiest geen applicatie.

Een reverse proxy begrijpt vooral **HTTP** (het protocol van het web) en **HTTPS** (hetzelfde, versleuteld). Hij kijkt in het verzoek zelf: welke naam, welk pad. Daarom werkt hij op **laag 7**, de applicatielaag. Hij geeft geen algemene toegang tot SSH (beheer op afstand), RDP (extern bureaublad), SMB (bestandsdeling) of een heel subnet.

### Waarom niet alles rechtstreeks publiceren?

**Publiceren** betekent: bereikbaar maken voor wie buiten het servernetwerk zit, typisch met een NAT- en firewallregel.

| Probleem bij rechtstreeks | Met een proxy |
| --- | --- |
| per app een NAT- en firewallregel | een publicatiepunt |
| overal losse certificaten | **TLS** (de versleuteling achter HTTPS) centraal |
| logs verspreid | requests samen |
| interne poorten zichtbaar | alleen herkenbare namen |
| zwakste app bepaalt het risico | gedeelde beveiliging ervoor |

Met vijf applicaties heb je zonder proxy vijf openingen in de firewall, vijf certificaten om te vernieuwen en vijf logbestanden om te doorzoeken. Met een proxy is er een opening (poort 443), en daarachter verdeelt de proxy.

### Wat het niet doet

Een reverse proxy maakt een applicatie **niet vanzelf veilig**. Heeft de helpdesksoftware een lek, dan komt het kwaadaardige verzoek netjes via de proxy bij haar aan. Dat interne adressen onzichtbaar zijn, is ook geen beveiliging op zich (dat heet *security by obscurity*, veiligheid door verstoppen): een adres kan geraden of uitgelekt zijn. De echte grens komt van firewalls, segmentatie (het netwerk opdelen in zones), patching en toegangscontrole.

### Test jezelf

<details>
<summary>Namens wie werkt een reverse proxy?</summary>

- [ ] Namens de DNS-server
- [x] Namens de servers of applicaties
- [ ] Namens de clients

De forward proxy werkt namens clients.

</details>

<details>
<summary>Een school filtert uitgaand webverkeer: welk soort proxy?</summary>

- [ ] Geen proxy
- [x] Forward proxy
- [ ] Reverse proxy

Ze handelt namens de clients.

</details>

<details>
<summary>Welke protocollen behandelt een klassieke reverse proxy vooral?</summary>

- [ ] SMB en RDP
- [ ] OSPF
- [x] HTTP en HTTPS

Geen algemene netwerktoegang.

</details>

<details>
<summary>Wat is een voordeel van een publicatiepunt?</summary>

- [ ] Backends hoeven niet gepatcht
- [x] Centraal TLS-beheer en logging
- [ ] Geen firewall nodig

Minder verspreid beheer.

</details>

<details>
<summary>Maakt een reverse proxy een app vanzelf veilig?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen met DNS

De app moet zelf veilig zijn.

</details>

<details>
<summary>Waarom is verbergen niet genoeg?</summary>

- [ ] Verbergen is verboden
- [ ] DNS stopt dan
- [x] Echte grenzen komen van regels en toegangscontrole

Obscurity is geen model.

</details>

<details>
<summary>Wat stuurt de client als doel?</summary>

- [x] De proxy
- [ ] De databank
- [ ] Rechtstreeks de backend

De proxy stuurt door.

</details>

<details>
<summary>Een VPN-tunnel naar kantoor is welke proxy?</summary>

- [ ] Reverse proxy
- [ ] Forward proxy
- [x] Geen van beide

Het is een netwerkpad.

</details>

<details>
<summary>Wat is een nadeel van per app publiceren?</summary>

- [ ] Geen logging mogelijk
- [ ] Te weinig poorten
- [x] Meer openingen en verspreid beheer

Elke app is rechtstreeks blootgesteld.

</details>

<details>
<summary>Wat kan de proxy op een IP aanbieden?</summary>

- [ ] Alleen een
- [ ] Alleen SSH
- [x] Meerdere webapplicaties

Op basis van naam of pad.

</details>

## 2. Namen en routing

### DNS en de Host-header

**DNS** vertaalt een naam naar een IP-adres. Bij een reverse proxy wijzen **alle** applicatienamen naar hetzelfde adres: dat van de proxy. DNS brengt de client dus tot aan de voordeur, maar kiest geen applicatie.

Die keuze maakt de proxy aan de hand van de **Host-header**. Een HTTP-verzoek bestaat uit een eerste regel en daaronder **headers**: regels met extra informatie in de vorm `naam: waarde`. De browser zet er altijd in welke hostnaam je intikte.

```http
GET / HTTP/1.1
Host: intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `GET / HTTP/1.1` | vraagt de startpagina (`/`) op |
| `Host: ...` | zegt **welke** site bedoeld is; zo delen meerdere sites een IP en poort |

Meerdere sites op hetzelfde IP-adres en dezelfde poort heet **virtual hosting**.

Testen zonder DNS kan met `curl`, een programma dat vanaf de opdrachtregel webverzoeken stuurt:

```text
curl -H "Host: intranet.vandaele.internal" http://203.0.113.10
```

| Regel | Wat doet het? |
| --- | --- |
| `curl ... http://203.0.113.10` | verbindt rechtstreeks met dat IP, zonder DNS te raadplegen |
| `-H "Host: ..."` | zet zelf de header, zodat de proxy toch weet welke site je wil |

Dat toont meteen dat een naam niet in DNS zetten niets beschermt: wie het IP van de proxy kent, kan de header zelf meesturen. Ook omgekeerd let je op: stuurt iemand een **onbekende** hostnaam, dan hoort hij geen interne applicatie te krijgen. Een regel die alles opvangt wat nergens anders past (een *catch-all*), mag dus niet toevallig naar het intranet wijzen.

Wijst het DNS-record van de helpdesk rechtstreeks naar de helpdeskserver in plaats van naar de proxy, dan wordt de proxy **omzeild**: zijn logs, headers en latere aanmelding gelden niet.

### Host of pad

Kiezen de routes op de hostnaam, dan is het **host-based routing**. Kiezen ze op het pad (het stuk van de URL na de naam, zoals `/helpdesk`), dan is het **path-based routing**.

| | Host-based | Path-based |
| --- | --- | --- |
| voorbeeld | `helpdesk.vandaele.internal` | `apps.vandaele.internal/helpdesk` |
| app moet subpaden begrijpen | nauwelijks | ja, anders breken links en CSS |
| cookies | per naam gescheiden | gedeeld |
| DNS | een record per app | een gedeelde naam |

Waarom breken links bij path-based? De helpdesk denkt dat ze op de wortel `/` draait en verwijst naar `/style.css` (CSS is het bestand met de opmaak). De browser vraagt dan `apps.vandaele.internal/style.css`, zonder `/helpdesk`, en dat verzoek komt nergens of bij de verkeerde app uit.

Een **cookie** is een klein gegeven dat de browser bewaart en meestuurt, onder meer om te onthouden dat je aangemeld bent. De browser houdt gegevens gescheiden per **origin**: protocol, hostnaam en poort samen. Twee hostnamen zijn twee origins; twee paden onder een naam niet.

Host-based is daarom meestal eenvoudiger.

### Test jezelf

<details>
<summary>Wat doet DNS bij een reverse proxy?</summary>

- [ ] De backend kiezen
- [ ] Het certificaat ondertekenen
- [x] De client naar het IP van de proxy brengen

De proxy kiest daarna.

</details>

<details>
<summary>Welke header kiest de site bij host-based routing?</summary>

- [x] Host
- [ ] Cookie
- [ ] Referer

Ze bevat de bedoelde naam.

</details>

<details>
<summary>Wat doet curl -H Host?</summary>

- [ ] Het certificaat negeren
- [ ] De DNS wissen
- [x] De header zelf zetten bij verbinden op IP

Handig zonder DNS-record.

</details>

<details>
<summary>Beschermt een ontbrekend DNS-record de app?</summary>

- [ ] Ja
- [ ] Alleen intern
- [x] Nee

De header kan je zelf sturen.

</details>

<details>
<summary>Wat is virtual hosting?</summary>

- [x] Meerdere sites op een IP en poort
- [ ] Een VPN-vorm
- [ ] Virtuele machines

De naam onderscheidt ze.

</details>

<details>
<summary>Wat is path-based routing?</summary>

- [ ] Kiezen op MAC-adres
- [ ] Kiezen op VLAN
- [x] Kiezen op het pad in de URL

Bijvoorbeeld /helpdesk.

</details>

<details>
<summary>Wat breekt vaak bij path-based routing?</summary>

- [x] Links en CSS
- [ ] De kabel
- [ ] DHCP

De app kent haar subpad niet.

</details>

<details>
<summary>Welke scheidt cookies het duidelijkst?</summary>

- [ ] Path-based
- [x] Host-based
- [ ] Geen van beide

Elke naam is een eigen origin.

</details>

<details>
<summary>Wat verwacht je bij een onbekende hostnaam?</summary>

- [ ] Altijd het intranet
- [ ] Een lijst van alle apps
- [x] Geen interne applicatie

Geen brede catch-all.

</details>

<details>
<summary>DNS van helpdesk wijst naar de backend: gevolg?</summary>

- [ ] Sneller en veiliger
- [x] De proxy wordt omzeild
- [ ] Niets

Headers en logs vallen weg.

</details>

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="reverse-proxy" />

## 3. Traefik

**Traefik** is de reverse proxy die de cursus gebruikt. Een verzoek doorloopt er altijd dezelfde keten:

```mermaid
flowchart TD
    A[Entrypoint: op welke poort] --> B[Router en rule: welk verzoek] --> C[Middleware: extra bewerking] --> D[Service: welke backends] --> E[Server URL: waar precies]
```

| Onderdeel | Vraag | Voorbeeld |
| --- | --- | --- |
| **entrypoint** | op welke poort ontvangt Traefik verkeer? | `web` op poort 80 |
| **router** met een **rule** | welke verzoeken horen bij deze route? | hostnaam is het intranet |
| **middleware** | wat moet er onderweg nog gebeuren? | headers toevoegen, limiet, aanmelding |
| **service** | naar welke groep backends? | `intranet` |
| **server URL** | waar draait een backend precies? | protocol, adres en poort |

Let op: een Traefik-service is een onderdeel van de Traefik-configuratie, niet noodzakelijk hetzelfde als de container of server zelf.

### Twee soorten configuratie

| Soort | Bepaalt | Wijzig je als |
| --- | --- | --- |
| **static** | hoe Traefik start: poorten (entrypoints), providers, logging | Traefik anders moet luisteren |
| **dynamic** | routers, services, middleware | er een app of route bijkomt |

Static configuratie wordt bij het opstarten gelezen. Dynamic configuratie kan veranderen terwijl Traefik draait. Een **provider** is hier de bron waaruit Traefik de dynamische configuratie haalt; bij de **file provider** is dat gewoon een YAML-bestand (YAML is een tekstformaat waarin inspringen de structuur aangeeft).

```yaml
http:
  routers:
    intranet:
      rule: "Host(`intranet.vandaele.internal`)"
      entryPoints:
        - web
      service: intranet
  services:
    intranet:
      loadBalancer:
        servers:
          - url: "http://172.16.40.10:80"
```

| Regel | Wat doet het? |
| --- | --- |
| `http:` | wat volgt gaat over HTTP-verkeer |
| `routers: intranet:` | een route met de naam intranet |
| `rule: "Host(...)"` | de route geldt voor verzoeken met deze hostnaam |
| `entryPoints: web` | alleen verkeer dat op dat entrypoint binnenkomt |
| `service: intranet` | stuur door naar de service met die naam |
| `services: intranet:` | hier wordt die service beschreven |
| `loadBalancer` / `servers` | de lijst met backends waarover verdeeld wordt (ook als het er maar een is) |
| `url` | protocol, adres en poort van de backend |

De namen zijn de lijm. Staat er bij de router `service: intranet` maar heet de service `intranet-web`, dan kan Traefik de route niet afwerken. Kijk bij zo'n fout eerst of de namen overeenkomen.

### Dashboard

Traefik heeft een **dashboard**: een webpagina die toont welke routers, services en middleware geladen zijn. De static instelling `api.insecure=true` zet dat dashboard open **zonder aanmelding**. Iedereen die de poort bereikt, ziet dan je hele opbouw. Dat is alleen voor een labo.

### Test jezelf

<details>
<summary>Wat bepaalt een entrypoint?</summary>

- [ ] Welke gebruiker inlogt
- [x] Op welke poort Traefik ontvangt
- [ ] Welke databank

De ingang.

</details>

<details>
<summary>Wat bepaalt een router met rule?</summary>

- [ ] Hoe snel de schijf is
- [x] Welk verzoek bij welke route hoort
- [ ] Welk VLAN

De rule moet matchen.

</details>

<details>
<summary>Waar verwijst een service naar?</summary>

- [ ] Een DNS-zone
- [x] Een of meer backends
- [ ] Een switchpoort

Met hun server-URL.

</details>

<details>
<summary>Wat doet middleware?</summary>

- [x] Extra verwerking rond het verzoek
- [ ] Certificaten uitgeven
- [ ] Kabels testen

Bijvoorbeeld headers.

</details>

<details>
<summary>Wat hoort bij static configuration?</summary>

- [x] Luisterpoorten en providers
- [ ] De paginatekst
- [ ] De route van een app

Hoe Traefik start.

</details>

<details>
<summary>Wat hoort bij dynamic configuration?</summary>

- [x] Routers, services en middleware
- [ ] De containerpoort van Traefik
- [ ] De hostnaam van de server

Wat er gepubliceerd wordt.

</details>

<details>
<summary>Router verwijst naar een onbestaande service: wat doe je?</summary>

- [x] De servicenamen controleren
- [ ] De kabel vervangen
- [ ] De DNS wissen

Volg de objectnamen.

</details>

<details>
<summary>Wat doet api.insecure true?</summary>

- [ ] TLS aanzetten
- [ ] De logs wissen
- [x] Het dashboard onbeveiligd openzetten

Alleen voor een labo.

</details>

<details>
<summary>Wat staat in url?</summary>

- [ ] De publieke naam
- [x] Protocol, adres en poort van de backend
- [ ] Het wachtwoord

Daar gaat het verzoek heen.

</details>

<details>
<summary>Wat doet de file provider?</summary>

- [ ] Back-ups maken
- [ ] Bestanden aanbieden aan clients
- [x] Een bestand als configuratiebron gebruiken

Traefik leest er routes uit.

</details>

## 4. Poorten en TLS

Er zijn altijd **twee verbindingen**: van de client naar de proxy (de *frontend*) en van de proxy naar de backend. De proxy sluit de eerste af en opent zelf een tweede. Ze hebben elk hun eigen poort en protocol: de client kan op poort 443 met HTTPS komen, terwijl de proxy op poort 8080 met HTTP naar de backend gaat.

In Docker (software die programma's in afgesloten **containers** draait) maak je een containerpoort van buiten bereikbaar met `ports`:

```yaml
ports:
  - "8080:80"
```

| Regel | Wat doet het? |
| --- | --- |
| `ports:` | welke poorten van de container ook op de host bereikbaar zijn |
| `"8080:80"` | links de host, rechts de container: poort 8080 van de host gaat naar poort 80 in de container |

Geef een backend **geen** eigen gepubliceerde poort. De proxy bereikt haar al over het interne containernetwerk. Publiceer je ze toch, dan ontstaat een omweg rond de proxy, zonder diens logging, headers en latere aanmelding.

### Waar eindigt TLS?

**TLS** (Transport Layer Security) versleutelt de verbinding en laat de client controleren dat hij met de juiste server praat. De plaats waar ontsleuteld wordt, kan je kiezen.

| Model | Weg | Proxy ziet HTTP | Let op |
| --- | --- | --- | --- |
| **termination** | client HTTPS, proxy ontsleutelt, backend HTTP | ja | intern stuk niet versleuteld |
| **re-encryption** | HTTPS tot de proxy, dan een nieuwe HTTPS-verbinding | ja | backendcertificaat echt controleren |
| **passthrough** | TLS loopt door tot aan de backend | nee | weinig laag-7-functies |

Bij **passthrough** heeft de proxy de sleutel niet. Hij kan het verkeer doorsturen, maar niet op pad routeren, headers toevoegen of verzoeken inspecteren.

Klaagt de proxy over het certificaat van de backend, zet de controle dan niet uit. Zonder controle weet de proxy niet meer met wie hij praat. Los de oorzaak op (verkeerde naam, onbekende uitgever, verlopen).

### Certificaten en namen

Een **certificaat** is een digitaal identiteitsbewijs dat een of meer namen koppelt aan een sleutel. Het is uitgegeven door een **CA** (Certificate Authority) die de client vertrouwt. De geldige namen staan in de velden **SAN** (Subject Alternative Name).

Een probleem: de proxy moet een certificaat kiezen **voor** hij de Host-header kan lezen, want die zit al versleuteld in de verbinding. Daarom stuurt de client bij het opzetten van TLS de servernaam apart mee: **SNI** (Server Name Indication).

| Certificaatfout? Controleer | |
| --- | --- |
| wijst de naam naar de proxy | DNS |
| staat de naam in het certificaat (SAN) | namen |
| wordt de uitgever vertrouwd | trust chain: de keten van CA's tot een die de client kent |
| is het nog geldig | datum |

Een **wildcardcertificaat** (`*.vandaele.internal`) geldt voor alle namen een niveau onder het domein. Handig, maar de private sleutel die erbij hoort, is dan voor al die namen bruikbaar: lekt ze, dan zijn ze allemaal geraakt. Een certificaat zegt bovendien niets over de veiligheid van de applicatie zelf.

### Test jezelf

<details>
<summary>Hoeveel verbindingen zijn er bij een proxy?</summary>

- [x] Twee: frontend en backend
- [ ] Een
- [ ] Geen

Elk met eigen poort en protocol.

</details>

<details>
<summary>Wat betekent 8080:80?</summary>

- [x] Hostpoort 8080 naar containerpoort 80
- [ ] VLAN 80
- [ ] Poort 80 naar 8080 op de backend

Alleen de frontend.

</details>

<details>
<summary>Waarom krijgt een backend geen gepubliceerde poort?</summary>

- [ ] Voor de snelheid
- [x] Anders is er een omweg rond de proxy
- [ ] Dan start ze niet

Logging en headers vallen weg.

</details>

<details>
<summary>Wat is TLS termination?</summary>

- [ ] TLS alleen op de client
- [ ] TLS stopt met werken
- [x] TLS eindigt op de proxy

Daarna volgt een aparte verbinding.

</details>

<details>
<summary>Wat is re-encryption?</summary>

- [ ] TLS uitzetten
- [ ] Twee keer hetzelfde certificaat
- [x] Na termination opnieuw TLS naar de backend

Twee aparte sessies.

</details>

<details>
<summary>Wat kan de proxy bij passthrough niet?</summary>

- [ ] Verbindingen aannemen
- [ ] Verkeer doorsturen
- [x] HTTP-inhoud inspecteren

Hij ontsleutelt niet.

</details>

<details>
<summary>Wat is SNI?</summary>

- [ ] Een logformaat
- [x] De servernaam bij het opzetten van TLS
- [ ] Een routingprotocol

Zo wordt het certificaat gekozen.

</details>

<details>
<summary>Wat is het risico van een wildcardcertificaat?</summary>

- [ ] Het verloopt nooit
- [x] Een gelekte sleutel raakt veel namen
- [ ] Het werkt op een host

Bescherm de sleutel goed.

</details>

<details>
<summary>Backendcertificaat faalt: validatie uitzetten?</summary>

- [x] Nee, los de oorzaak op
- [ ] Ja
- [ ] Altijd in productie

Anders verschuift het probleem.

</details>

<details>
<summary>Waar staan de geldige namen van een certificaat?</summary>

- [x] In de SAN-velden
- [ ] In de Host-header
- [ ] In de DNS-TTL

De client vergelijkt ze.

</details>

## 5. Forwarded headers

De proxy opent een **eigen** verbinding naar de backend. Voor de backend is de tegenpartij van die TCP-verbinding dus de **proxy**, niet de gebruiker. In haar logs zou elke bezoeker hetzelfde adres hebben. Bovendien weet ze niet meer of de gebruiker via HTTPS binnenkwam, als de proxy intern gewoon HTTP gebruikt.

Daarom voegt de proxy de oorspronkelijke gegevens als extra headers toe: de **forwarded headers**. De `X-` vooraan wijst op een uitbreiding buiten de officiële standaard, maar deze namen zijn overal ingeburgerd.

```text
X-Forwarded-For: 203.0.113.25
X-Forwarded-Proto: https
X-Forwarded-Host: intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `X-Forwarded-For` | het adres van de echte client, eventueel gevolgd door de proxy's onderweg |
| `X-Forwarded-Proto` | het protocol dat de client gebruikte (`https`) |
| `X-Forwarded-Host` | de oorspronkelijke hostnaam |

### Waarom Proto en Host ertoe doen

Stel dat de app na het aanmelden doorverwijst naar een andere pagina (een **redirect**) en zelf het volledige adres opbouwt. Ontvangt ze de proxy over HTTP en negeert ze `X-Forwarded-Proto`, dan stuurt ze de browser naar `http://...`: weg uit de versleutelde verbinding, met foutmeldingen of een lus als gevolg. Met `X-Forwarded-Host` bouwt ze links met de publieke naam in plaats van een interne servernaam.

### De vertrouwensgrens

Headers zijn gewoon tekst. Een client kan zelf `X-Forwarded-For: 10.0.0.1` meesturen om te doen alsof hij van binnen komt. Daarom gelden twee regels:

1. De proxy **overschrijft** waarden die van een onbetrouwbare client komen.
2. De backend gelooft deze headers alleen als het verzoek van een **gekende proxy** komt.

Die grens noem je de **vertrouwensgrens** (*trust boundary*): vanaf hier geloof ik wat er staat. Is de backend ook rechtstreeks bereikbaar, dan kan de client de proxy overslaan en zelf de headers aanleveren, en is de grens weg.

```mermaid
flowchart LR
    C[Client 203.0.113.25] -->|verzoek| P[Proxy zet de headers]
    P -->|vertrouwd| B[Backend]
    C -.->|omweg met verzonnen headers| B
```

### Meerdere proxy's

Soms staan er meerdere na elkaar, bijvoorbeeld een load balancer en daarachter Traefik. `X-Forwarded-For` wordt dan een lijstje waaraan elke proxy een adres toevoegt: `203.0.113.25, 172.16.10.5`. Alleen wat jouw eigen proxy's toevoegden is betrouwbaar; wat links daarvan staat, kan de client verzonnen hebben. Schrijf daarom op hoe de keten eruitziet.

> [!NOTE]
> **Extra** (niet uit de cursus)
> Traefik gelooft standaard geen `X-Forwarded-*`-headers van clients en vervangt ze door eigen waarden. Staat er nog een proxy voor, dan moet je die uitdrukkelijk als vertrouwd instellen.

Forwarded headers geven **context** over de verbinding. Ze bewijzen niet wie de gebruiker is: dat is geen authenticatie.

### Test jezelf

<details>
<summary>Wie ziet de backend als TCP-tegenpartij?</summary>

- [x] De proxy
- [ ] De echte client
- [ ] De DNS-server

Daarom zijn er headers.

</details>

<details>
<summary>Wat bevat X-Forwarded-For?</summary>

- [x] Het oorspronkelijke clientadres
- [ ] Het certificaat
- [ ] Het wachtwoord

En eventueel de proxyketen.

</details>

<details>
<summary>Wat vertelt X-Forwarded-Proto?</summary>

- [ ] De poort van de databank
- [ ] De taal
- [x] Het oorspronkelijke protocol

Nodig voor juiste redirects.

</details>

<details>
<summary>Kan een client zulke headers vervalsen?</summary>

- [x] Ja
- [ ] Alleen met VPN
- [ ] Nee

De proxy moet ze overschrijven.

</details>

<details>
<summary>Wanneer vertrouwt de backend ze?</summary>

- [ ] Altijd
- [x] Als het verzoek van een gekende proxy komt
- [ ] Als ze lang zijn

Dat is de vertrouwensgrens.

</details>

<details>
<summary>Wat bij een rechtstreeks bereikbare backend?</summary>

- [ ] De headers verdwijnen uit DNS
- [ ] Niets
- [x] De client kan zelf headers aanleveren

De grens is weg.

</details>

<details>
<summary>Wat als Proto niet verwerkt wordt?</summary>

- [x] De app kan http-redirects maken
- [ ] De kabel breekt
- [ ] DNS faalt

Ze denkt dat het HTTP is.

</details>

<details>
<summary>Wat doet X-Forwarded-Host?</summary>

- [x] De oorspronkelijke hostnaam doorgeven
- [ ] Het IP wisselen
- [ ] De server herstarten

Voor juiste links.

</details>

<details>
<summary>Waarom documenteer je meerdere proxies?</summary>

- [x] Om te weten welk adres betrouwbaar is
- [ ] Voor de sier
- [ ] Om sneller te zijn

De keten moet gekend zijn.

</details>

<details>
<summary>Zijn forwarded headers gebruikersauthenticatie?</summary>

- [ ] Alleen For
- [ ] Ja
- [x] Nee

Ze geven context.

</details>

## 6. DMZ en afscherming

Een **DMZ** (*demilitarized zone*, gedemilitariseerde zone) is een apart netwerksegment tussen het internet en het interne netwerk. Daar zet je wat van buiten bereikbaar moet zijn, zodat een inbraak daar nog niet meteen binnen is. Een reverse proxy die vanaf internet bereikbaar is, staat typisch in zo'n zone; de applicaties staan in een eigen **applicatiezone** erachter.

![Een reverse proxy in de DMZ verdeelt verzoeken over drie backends; rechtstreekse toegang is geblokkeerd](assets/proxy-dmz.svg)

De zone op zich doet niets. De **firewallregels** tussen de zones maken de segmentatie:

| Bron | Doel | Poort | Actie | Waarom |
| --- | --- | --- | --- | --- |
| internet | proxy | 443 | allow | de bedoelde ingang |
| internet | applicatiezone | alle | deny | geen omweg rond de proxy |
| proxy | elke backend | de eigen poort | allow | alleen wat nodig is om te publiceren |
| proxy | beheerzone | alle | deny | een gehackte proxy mag het beheer niet openen |
| beheernetwerk | proxybeheer | beheerpoort | allow | gecontroleerd beheer |

Dit principe heet **least connectivity**: elk systeem krijgt alleen de verbindingen die het echt nodig heeft. De proxy staat bloot aan het internet, dus ga ervan uit dat hij ooit gehackt kan worden. Mag hij "naar heel het interne netwerk op elke poort", dan is hij voor de aanvaller een springplank naar alles. Mag hij alleen naar drie backends op hun webpoort, dan blijft de schade daartoe beperkt. De **beheerzone** (switches, firewalls, beheerservers) blijft altijd apart.

### Niet elke proxy hoort aan het internet

Ook een volledig interne proxy bestaat: voor wie op het bedrijfsnetwerk of via VPN werkt. Per applicatie bepaal je de doelgroep en het risico.

| Applicatie | Bereikbaar |
| --- | --- |
| klantenportaal | publiek |
| intranet | intern of via VPN |
| adminportaal | alleen beheernetwerk, sterke aanmelding |

Een adminportaal kan alles wijzigen. Publiek zetten of in het gastnetwerk aanbieden vergroot het risico zonder dat iemand daar iets aan heeft.

### Backends echt afschermen

Een backend die niet in de publieke DNS staat, is daarom nog niet afgeschermd: DNS verbergen blokkeert geen netwerkpad. Wie het adres kent of het netwerk scant, komt er nog. **Test** daarom vanaf het internet en vanaf het clientnetwerk of de backend rechtstreeks bereikbaar is; dat moet mislukken.

De proxy vervangt ook de beveiliging van de backend niet. Een kwetsbare applicatie blijft kwetsbaar als haar verzoeken via een proxy komen. Daarom werk je met meerdere lagen (*defense in depth*): segmentatie, firewallregels, TLS, aanmelding, updates en logging.

### Test jezelf

<details>
<summary>Waar staat een internetproxy vaak?</summary>

- [ ] Op de laptop
- [x] In een DMZ
- [ ] In het managementnetwerk

Een aparte publicatiezone.

</details>

<details>
<summary>Wat mag internet bereiken?</summary>

- [ ] Alle backends
- [x] Alleen de proxy op de webpoort
- [ ] Het beheernetwerk

Least connectivity.

</details>

<details>
<summary>Wat mag de proxy bereiken?</summary>

- [ ] De beheerzone
- [x] Alleen de nodige backends en poorten
- [ ] Het hele interne netwerk

Beperk de schade bij compromis.

</details>

<details>
<summary>Waarom proxy naar beheerzone weigeren?</summary>

- [ ] Voor de snelheid
- [ ] Beheer heeft geen IP
- [x] Een gehackte proxy mag het beheer niet openen

Beheer blijft apart.

</details>

<details>
<summary>Is de DMZ op zich genoeg?</summary>

- [ ] Ja
- [ ] Alleen met DNS
- [x] Nee, de toegelaten stromen tellen

Regels maken de segmentatie.

</details>

<details>
<summary>Waar publiceer je een adminportaal?</summary>

- [x] Alleen op het beheernetwerk
- [ ] In het gastnetwerk
- [ ] Publiek

Met sterke aanmelding.

</details>

<details>
<summary>Hoort elke proxy aan internet?</summary>

- [ ] Alleen Traefik
- [x] Nee
- [ ] Ja

Interne proxies bestaan ook.

</details>

<details>
<summary>Wat bepaalt de bereikbaarheid van een app?</summary>

- [ ] De containernaam
- [ ] De merknaam van de proxy
- [x] De doelgroep en het risico

Per applicatie kiezen.

</details>

<details>
<summary>Is de backend veilig omdat ze niet in publieke DNS staat?</summary>

- [x] Nee
- [ ] Alleen met HTTP
- [ ] Ja

Test het netwerkpad.

</details>

<details>
<summary>Vervangt de proxy de beveiliging van de backend?</summary>

- [ ] Met TLS wel
- [ ] Ja
- [x] Nee

Een kwetsbare app blijft kwetsbaar.

</details>

## 7. Headers, limieten en beschikbaarheid

Omdat al het verkeer langs de proxy komt, kan je daar een aantal dingen **een keer** regelen voor alle applicaties. In Traefik doe je dat met middleware.

### Security headers

De proxy kan headers aan het **antwoord** toevoegen die de browser vertellen voorzichtiger te zijn.

```yaml
middlewares:
  security-headers:
    headers:
      contentTypeNosniff: true
      frameDeny: true
      referrerPolicy: "strict-origin-when-cross-origin"
```

| Regel | Wat doet het? |
| --- | --- |
| `security-headers:` | de naam waaronder een router naar deze middleware verwijst |
| `contentTypeNosniff` | de browser raadt het bestandstype niet zelf, maar volgt wat de server zegt (zo wordt een "afbeelding" niet als script uitgevoerd) |
| `frameDeny` | de pagina mag niet in een frame op een andere pagina getoond worden |
| `referrerPolicy` | beperkt welke adresinformatie (van welke pagina je komt) naar andere sites gaat |

Bij **clickjacking** legt een aanvaller jouw pagina onzichtbaar over een eigen knop, zodat je ongemerkt in jouw applicatie klikt. `frameDeny` verhindert dat.

Een middleware definiëren is niet genoeg: ze doet pas iets als een **router ernaar verwijst**. **HSTS** (HTTP Strict Transport Security) is een header die de browser opdraagt de site een tijd lang alleen nog via HTTPS te openen. Zet dat pas aan als HTTPS blijvend werkt, anders sluit je gebruikers buiten.

### Rate limiting

**Rate limiting** beperkt het aantal verzoeken per tijd, bijvoorbeeld om wachtwoorden raden te vertragen. Te veel verzoeken krijgen code `429`. Beslis waarop je telt (IP, gebruiker, API-sleutel), over welke periode en wat er dan gebeurt. Achter NAT delen veel mensen **een** IP: tel je per IP, dan kan een heel kantoor geblokkeerd worden door een collega. Het is geen volledige bescherming tegen **DDoS** (een aanval die een dienst vanaf veel toestellen overspoelt).

### Load balancing en health checks

Draait een applicatie op meerdere backends, dan verdeelt de proxy de verzoeken erover: **load balancing**. Daarom heet het onderdeel `loadBalancer`. Een **health check** is een regelmatige controle of een backend verkeer aankan; een ongezonde krijgt niets meer.

```mermaid
flowchart TD
    A[Proxy] --> B[intranet-1]
    A --> C[intranet-2]
    D[Health check] -.-> B
    D -.-> C
```

Een open poort (TCP-check) bewijst alleen dat er iets luistert, niet dat de app werkt: de databank kan plat liggen. Vraag liever een pagina zoals `/health` op, die een foutcode geeft als er iets mis is.

De proxy zelf is een **single point of failure**: valt hij uit, dan zijn alle applicaties onbereikbaar. In productie zet je er meerdere.

### Test jezelf

<details>
<summary>Wat doet nosniff?</summary>

- [x] De browser het type niet laten raden
- [ ] Frames toelaten
- [ ] TLS uitschakelen

Content-Type telt.

</details>

<details>
<summary>Waartegen helpt frameDeny?</summary>

- [x] Clickjacking
- [ ] SQL-injectie
- [ ] DDoS

De pagina mag niet in een frame.

</details>

<details>
<summary>Wanneer werkt een middleware?</summary>

- [x] Als een router ernaar verwijst
- [ ] Nooit
- [ ] Zodra ze gedefinieerd is

Koppelen is nodig.

</details>

<details>
<summary>Wat doet HSTS?</summary>

- [ ] HTTP versnellen
- [ ] DNS versleutelen
- [x] De browser tot HTTPS verplichten

Pas na werkende HTTPS.

</details>

<details>
<summary>Wat doet rate limiting?</summary>

- [ ] Bestanden comprimeren
- [ ] Gebruikers aanmaken
- [x] Het aantal verzoeken per tijd beperken

Remt misbruik af.

</details>

<details>
<summary>Waarom is tellen per IP lastig?</summary>

- [ ] IP bestaat niet
- [ ] HTTP heeft geen IP
- [x] Achter NAT delen velen een adres

Legitieme mensen kunnen geraakt worden.

</details>

<details>
<summary>Wat is een health check?</summary>

- [ ] Een virusscan
- [x] Controleren of een backend verkeer aankan
- [ ] Een back-up

Ongezonde krijgen niets.

</details>

<details>
<summary>Wat bewijst een TCP-check niet?</summary>

- [ ] Dat er iets luistert
- [ ] Dat de poort open is
- [x] Dat de applicatie werkt

Vraag een pagina op.

</details>

<details>
<summary>Waarom heet het onderdeel loadBalancer?</summary>

- [ ] Er is altijd een
- [x] Een service kan meerdere backends verdelen
- [ ] Het meet gewicht

Ook met een server.

</details>

<details>
<summary>Wat is het risico van een proxy?</summary>

- [x] Single point of failure
- [ ] Geen logs
- [ ] Te veel certificaten

Voorzie redundantie.

</details>

## 8. Logs, troubleshooting en testen

Een **access log** noteert per verzoek onder meer tijdstip, hostnaam, pad, statuscode en duur. Een **statuscode** is het getal waarmee een webserver zegt hoe het afliep. Codes die met 2 beginnen zijn gelukt, met 4 een probleem met het verzoek, met 5 een probleem aan de serverkant.

| Code | Betekent vaak | Eerste vraag |
| --- | --- | --- |
| 200 | gelukt | is het de juiste inhoud? |
| 401 | aanmelden nodig | van proxy of backend? |
| 403 | geweigerd | welke regel? |
| 404 | geen route of pad | matchte een router? |
| 429 | te veel verzoeken | welke limiet? |
| 502 | proxy krijgt geen geldig antwoord van de backend | naam, poort, protocol? |
| 503 | geen backend beschikbaar | health checks? |
| 504 | backend antwoordt niet op tijd (**timeout**) | bereikbaar, te traag? |

Voorbeeld: je zet de backendpoort van de helpdesk op 8088 terwijl de app op 80 luistert. De naam en de route kloppen nog, dus het verzoek komt bij de proxy aan, maar die kan geen verbinding maken: `502`. Een `404` van de proxy betekent daarentegen meestal dat geen enkele router paste, bijvoorbeeld door een tikfout in de `Host`-regel.

### Stap voor stap zoeken

Volg het verzoek en verander **een** ding per keer. Wijzig je er drie tegelijk en werkt het weer, dan weet je niet wat de oorzaak was.

```mermaid
flowchart TD
    A[Naam] --> B[Poort van de proxy] --> C[Router matcht] --> D[Middleware] --> E[Service en backend] --> F[Antwoord en inhoud]
```

### Wat log je niet?

Log nooit wachtwoorden, `Authorization`-headers (daarin zit een wachtwoord of **token**, een digitale toegangssleutel) of sessiecookies. Wie het logbestand leest, kan zich daarmee als die gebruiker voordoen.

### Vier soorten tests

| Test | Voorbeeld | Toont |
| --- | --- | --- |
| positief | juiste hostnaam geeft de juiste pagina | het bedoelde pad werkt |
| negatief | rechtstreeks naar de backend lukt niet | het onbedoelde pad is dicht |
| scheiding | de helpdesknaam toont nooit het intranet | routes lopen niet door elkaar |
| foutinjectie | bewust een verkeerde backendpoort geeft een herkenbare 502 | je herkent de fout later |

Een `200` alleen is geen bewijs: ook de verkeerde applicatie kan netjes `200` antwoorden. Controleer de inhoud. En "de site werkt" zegt niets over wat dicht hoort te zijn.

### Wat lost wat op?

| Onderdeel | Vraag |
| --- | --- |
| firewall | welk verkeer mag door? |
| NAT | welk adres wordt vertaald? |
| reverse proxy | welke webapp krijgt dit verzoek? |
| VPN | welk beveiligd pad heeft de client? |
| identity provider | wie is de gebruiker? |
| applicatie | wat mag die daarbinnen? |

Een **identity provider** is een centrale aanmelddienst; die komt in les 9. Een aparte hostnaam is **geen** autorisatie: iedereen die een netwerkpad naar de proxy heeft, kan die naam opvragen. Eerst publiceer je correct, daarna koppel je identiteit (les 9 en 10).

### Test jezelf

<details>
<summary>Wat wijst een 502 vaak aan?</summary>

- [ ] Fout wachtwoord
- [ ] Geen DNS
- [x] Fout tussen proxy en backend

Controleer naam, poort, protocol.

</details>

<details>
<summary>Wat wijst een 404 vaak aan?</summary>

- [x] Geen passende route of pad
- [ ] Certificaat verlopen
- [ ] Te veel verzoeken

Kijk naar router en pad.

</details>

<details>
<summary>Wat betekent 429?</summary>

- [x] Limiet bereikt
- [ ] Niet gevonden
- [ ] Server traag

Rate limiting.

</details>

<details>
<summary>Wat betekent 504?</summary>

- [ ] Niet aangemeld
- [ ] Verboden
- [x] De backend antwoordt niet op tijd

Timeout.

</details>

<details>
<summary>Wat log je niet?</summary>

- [x] Sessiecookies en Authorization-headers
- [ ] Tijdstippen
- [ ] Statuscodes

Ze kunnen misbruikt worden.

</details>

<details>
<summary>Waarom een wijziging per keer?</summary>

- [x] Anders weet je de oorzaak niet
- [ ] Sneller typen
- [ ] Het is verplicht door DNS

Een hypothese per test.

</details>

<details>
<summary>Wat bewijst een negatieve test?</summary>

- [ ] Dat DNS snel is
- [x] Dat een onbedoeld pad dicht is
- [ ] Dat de site mooi is

Werken alleen is niet genoeg.

</details>

<details>
<summary>Is 200 genoeg als bewijs?</summary>

- [x] Nee, controleer ook de inhoud
- [ ] Alleen bij intranet
- [ ] Ja

De verkeerde app kan antwoorden.

</details>

<details>
<summary>Wat lost een identity provider op?</summary>

- [ ] Welk IP vertaald wordt
- [ ] Welke kabel
- [x] Wie de gebruiker is

Dat doet de proxy niet vanzelf.

</details>

<details>
<summary>Is een aparte hostnaam autorisatie?</summary>

- [ ] Ja
- [ ] Alleen voor IT
- [x] Nee

Iedereen met netwerkpad kan vragen.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| HTTP, HTTPS | HyperText Transfer Protocol (Secure) | webprotocol, met of zonder TLS |
| TLS | Transport Layer Security | versleuteling |
| SNI | Server Name Indication | servernaam bij het opzetten van TLS |
| SAN | Subject Alternative Name | namen in een certificaat |
| CA | Certificate Authority | uitgever van certificaten |
| DMZ | Demilitarized Zone | afgeschermde publicatiezone |
| HSTS | HTTP Strict Transport Security | browser verplicht tot HTTPS |
| L7 | Layer 7 | applicatielaag |
| YAML | YAML Ain't Markup Language | tekstformaat voor configuratie |
| SSH, RDP, SMB | Secure Shell, Remote Desktop Protocol, Server Message Block | beheer, extern bureaublad, bestandsdeling |
| NAT | Network Address Translation | adressen vertalen |
| DDoS | Distributed Denial of Service | een dienst vanaf veel toestellen overspoelen |
| CSS | Cascading Style Sheets | opmaak van een webpagina |

## Kort overzicht

- DNS kiest de proxy, de Host-header kiest de applicatie.
- Entrypoint, router, middleware, service, backend.
- Backends zijn alleen via de proxy bereikbaar; bewijs dat met een negatieve test.
- Termination centraliseert TLS, maar beschermt het interne stuk niet.
- Vertrouw forwarded headers alleen van je eigen proxy.
- 502 wijst meestal tussen proxy en backend, 404 op de route.
