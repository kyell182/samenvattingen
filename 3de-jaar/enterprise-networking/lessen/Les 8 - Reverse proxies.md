# Les 8: Reverse proxies

Hoe publiceer je meerdere webapplicaties via een gecontroleerde ingang? Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 8 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch8). De workshops en opdrachten staan daar, niet hier.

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

Een **reverse proxy** ontvangt de verzoeken voor een of meer webapplicaties, kiest de juiste en stuurt door. De client praat alleen met de proxy.

| | Forward proxy | Reverse proxy |
| --- | --- | --- |
| werkt namens | de clients | de servers |
| richting | meestal uitgaand | meestal inkomend |
| vraag | welke sites mag je bezoeken? | welke applicatie krijgt dit? |
| voorbeeld | webfilter op school | een IP voor intranet, helpdesk en status |

Een reverse proxy begrijpt vooral **HTTP(S)**. Hij geeft geen algemene toegang tot SSH, RDP of een subnet.

### Waarom niet alles rechtstreeks publiceren?

| Probleem bij rechtstreeks | Met een proxy |
| --- | --- |
| per app een NAT- en firewallregel | een publicatiepunt |
| overal losse certificaten | TLS centraal |
| logs verspreid | requests samen |
| interne poorten zichtbaar | alleen herkenbare namen |
| zwakste app bepaalt het risico | gedeelde beveiliging ervoor |

Dat adressen verborgen zijn is nog geen beveiliging. De echte grens komt van firewalls, segmentatie, patching en toegangscontrole.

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

DNS brengt de client naar **de proxy**. Daarna kiest de proxy de applicatie op basis van de `Host`-header.

```http
GET / HTTP/1.1
Host: intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `GET / HTTP/1.1` | vraagt de startpagina op |
| `Host: ...` | zegt **welke** site bedoeld is; zo delen meerdere sites een IP en poort |

Testen zonder DNS kan zo:

```text
curl -H "Host: intranet.vandaele.internal" http://203.0.113.10
```

| Regel | Wat doet het? |
| --- | --- |
| `-H "Host: ..."` | zet de header zelf, terwijl je naar een IP verbindt |

Een naam niet in DNS zetten beschermt niets: wie het IP kent, kan de header zelf meesturen.

Meerdere sites op een IP en poort heet **virtual hosting**.

### Host of pad

| | Host-based | Path-based |
| --- | --- | --- |
| voorbeeld | `helpdesk.vandaele.internal` | `apps.vandaele.internal/helpdesk` |
| app moet subpaden begrijpen | nauwelijks | ja, anders breken links en CSS |
| cookies | per naam gescheiden | gedeeld |
| DNS | een record per app | een gedeelde naam |

Host-based is meestal eenvoudiger.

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

## 3. Traefik

```mermaid
flowchart TD
    A[Entrypoint: op welke poort] --> B[Router en rule: welk verzoek] --> C[Middleware: extra bewerking] --> D[Service: welke backends] --> E[Server URL: waar precies]
```

Er zijn twee soorten configuratie:

De **file provider** gebruikt een bestand als bron voor de dynamic configuration.

| Soort | Bepaalt | Wijzig je als |
| --- | --- | --- |
| **static** | hoe Traefik start: poorten, providers, logging | Traefik anders moet luisteren |
| **dynamic** | routers, services, middleware | er een app of route bijkomt |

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
| `routers: intranet:` | een route met de naam intranet |
| `rule: "Host(...)"` | de route geldt voor deze hostnaam |
| `entryPoints: web` | alleen verkeer dat op dat entrypoint binnenkomt |
| `service: intranet` | stuur door naar de service met die naam |
| `loadBalancer` / `servers` | de lijst met backends |
| `url` | adres, protocol en poort van de backend |

Een router die naar een niet-bestaande servicenaam wijst, is een klassieke fout.

`api.insecure=true` (dashboard zonder beveiliging) is alleen voor een labo.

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

Er zijn altijd **twee verbindingen**: client naar proxy, en proxy naar backend. Ze hebben elk hun eigen poort en protocol.

```yaml
ports:
  - "8080:80"
```

| Regel | Wat doet het? |
| --- | --- |
| `"8080:80"` | poort 8080 van de host gaat naar poort 80 in de container |

Geef een backend **geen** eigen gepubliceerde poort: dan ontstaat een omweg rond de proxy, zonder diens logging, headers en latere aanmelding.

### Waar eindigt TLS?

| Model | Weg | Proxy ziet HTTP | Let op |
| --- | --- | --- | --- |
| **termination** | client HTTPS, backend HTTP | ja | intern stuk niet versleuteld |
| **re-encryption** | HTTPS, dan opnieuw HTTPS | ja | backendcertificaat echt controleren |
| **passthrough** | TLS tot aan de backend | nee | weinig laag-7-functies |

Bij HTTPS stuurt de client de servernaam al bij het opzetten mee (**SNI**), zodat de proxy het juiste certificaat kiest.

| Certificaatfout? Controleer | |
| --- | --- |
| wijst de naam naar de proxy | DNS |
| staat de naam in het certificaat (SAN) | namen |
| wordt de uitgever vertrouwd | trust chain |
| is het nog geldig | datum |

Een wildcardcertificaat is handig, maar lekt de sleutel dan geldt dat voor alle subdomeinen. Een certificaat zegt niets over de veiligheid van de applicatie zelf.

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

De backend ziet de **proxy** als tegenpartij. De proxy geeft de oorspronkelijke gegevens daarom mee.

```text
X-Forwarded-For: 203.0.113.25
X-Forwarded-Proto: https
X-Forwarded-Host: intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `X-Forwarded-For` | het adres van de echte client |
| `X-Forwarded-Proto` | de client gebruikte HTTPS; anders maakt de app `http`-redirects |
| `X-Forwarded-Host` | de oorspronkelijke hostnaam |

Een client kan zulke headers zelf verzinnen. Daarom: de proxy **overschrijft** onbetrouwbare waarden, en de backend vertrouwt ze alleen van een **gekende proxy**. Is de backend rechtstreeks bereikbaar, dan is die vertrouwensgrens weg.

Staan er meerdere proxies, documenteer dan de keten: anders weet je niet welk adres in `X-Forwarded-For` betrouwbaar is.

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

![Een reverse proxy in de DMZ verdeelt verzoeken over drie backends; rechtstreekse toegang is geblokkeerd](assets/proxy-dmz.svg)

| Bron | Doel | Poort | Actie |
| --- | --- | --- | --- |
| internet | proxy | 443 | allow |
| internet | applicatiezone | alle | deny |
| proxy | elke backend | de eigen poort | allow |
| proxy | beheerzone | alle | deny |
| beheernetwerk | proxybeheer | beheerpoort | allow |

Een regel "proxy naar heel het interne netwerk" maakt van een gehackte proxy een springplank.

Niet elke proxy hoort aan het internet:

| Applicatie | Bereikbaar |
| --- | --- |
| klantenportaal | publiek |
| intranet | intern of via VPN |
| adminportaal | alleen beheernetwerk, sterke aanmelding |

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

### Security headers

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
| `contentTypeNosniff` | de browser raadt het bestandstype niet zelf |
| `frameDeny` | de pagina mag niet in een frame (tegen clickjacking) |
| `referrerPolicy` | beperkt welke adresinformatie naar andere sites gaat |

Een middleware doet pas iets als een **router ernaar verwijst**. **HSTS** (alleen nog HTTPS) zet je pas aan als HTTPS blijvend werkt.

### Rate limiting

Beperkt het aantal verzoeken per tijd. Beslis waarop je telt (IP, gebruiker, sleutel), over welke periode en wat er dan gebeurt. Achter NAT delen veel mensen een IP. Het is geen volledige DDoS-bescherming.

### Load balancing en health checks

```mermaid
flowchart TD
    A[Proxy] --> B[intranet-1]
    A --> C[intranet-2]
    D[Health check] -.-> B
    D -.-> C
```

Een open poort bewijst niet dat de app werkt; vraag liever een pagina zoals `/health` op. En de proxy zelf is een **single point of failure**: in productie zet je er meerdere.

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

| Code | Betekent vaak | Eerste vraag |
| --- | --- | --- |
| 200 | gelukt | is het de juiste inhoud? |
| 401 | aanmelden nodig | van proxy of backend? |
| 403 | geweigerd | welke regel? |
| 404 | geen route of pad | matchte een router? |
| 429 | te veel verzoeken | welke limiet? |
| 502 | backend geeft fout antwoord | naam, poort, protocol? |
| 503 | geen backend beschikbaar | health checks? |
| 504 | backend te traag | bereikbaar, timeout? |

Volg het verzoek stap voor stap en verander een ding per keer:

```mermaid
flowchart TD
    A[Naam] --> B[Poort van de proxy] --> C[Router matcht] --> D[Middleware] --> E[Service en backend] --> F[Antwoord en inhoud]
```

Log nooit wachtwoorden, `Authorization`-headers of sessiecookies.

### Vier soorten tests

| Test | Voorbeeld |
| --- | --- |
| positief | juiste hostnaam geeft de juiste pagina |
| negatief | rechtstreeks naar de backend lukt niet |
| scheiding | de helpdesknaam toont nooit het intranet |
| foutinjectie | verkeerde backendpoort geeft herkenbaar 502 |

### Wat lost wat op?

| Onderdeel | Vraag |
| --- | --- |
| firewall | welk verkeer mag door? |
| NAT | welk adres wordt vertaald? |
| reverse proxy | welke webapp krijgt dit verzoek? |
| VPN | welk beveiligd pad heeft de client? |
| identity provider | wie is de gebruiker? |
| applicatie | wat mag die daarbinnen? |

Een hostnaam is **geen** autorisatie. Eerst publiceer je correct, daarna koppel je identiteit (les 9 en 10).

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

## Kort overzicht

- DNS kiest de proxy, de Host-header kiest de applicatie.
- Entrypoint, router, middleware, service, backend.
- Backends zijn alleen via de proxy bereikbaar; bewijs dat met een negatieve test.
- Termination centraliseert TLS, maar beschermt het interne stuk niet.
- Vertrouw forwarded headers alleen van je eigen proxy.
- 502 wijst meestal tussen proxy en backend, 404 op de route.
