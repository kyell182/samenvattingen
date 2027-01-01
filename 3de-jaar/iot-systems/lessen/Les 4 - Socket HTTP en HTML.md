# Les 4: Socket, HTTP en HTML

Deze les legt stap voor stap uit hoe een microcontroller met een browser praat. Voor snel herhalen is er de [samenvatting van hoofdstuk 4](../samenvattingen/Hoofdstuk%204%20-%20Socket%20HTTP%20en%20HTML%20-%20samenvatting.md).

Blauwe blokken met **Extra** staan niet in de slides.

**Na deze les kan je:**

- de netwerklagen opsommen en uitleggen wat een header is;
- uitleggen wat een socket is;
- TCP en UDP vergelijken en de juiste functies in volgorde zetten;
- een HTTP-verzoek en -antwoord lezen;
- de rol van HTML, CSS en JavaScript onderscheiden;
- met CGI een webpagina op het F7-bord aan de hardware koppelen.

## De route door deze les

```mermaid
flowchart LR
    A["Lagen 1"]:::rad --> B["Sockets<br/>2 en 3"]:::srv --> C["HTTP 4"]:::dev --> D["Webpagina 5"]:::dev --> E["Webserver op<br/>het bord 6"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

## 1. Lagen: elk zijn eigen taak

**Waarom:** een webpagina tot bij je browser krijgen is te veel werk voor een stuk code. Daarom is het opgedeeld in lagen die elk een probleem oplossen.

| Laag | Lost op | Voorbeelden |
| --- | --- | --- |
| Application | wat betekent de data? | HTTP, FTP, DHCP, MQTT |
| Transport | voor welk programma, en komt alles aan? | TCP, UDP |
| Network | welke computer? | IP, ARP, ICMP |
| Network Interface | hoe raakt het over de kabel? | Ethernet |

Elke laag plakt er een eigen **header** voor, zoals enveloppen in elkaar. De ontvanger pelt ze in omgekeerde volgorde af.

```mermaid
flowchart TB
    D["HTML-bestand"]:::dev
    H["HTTP-header + HTML"]:::dev
    T["TCP-header + het vorige"]:::rad
    I["IP-header + het vorige"]:::rad
    E["Ethernet-header + het vorige"]:::bad
    D --> H --> T --> I --> E
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

<details>
<summary>Welke laag zorgt ervoor dat verloren data opnieuw verstuurd wordt bij een webpagina?</summary>

- [ ] IP
- [x] TCP
- [ ] Ethernet

HTTP draait op TCP, en TCP stuurt opnieuw bij fouten.

</details>

### Test jezelf

<details>
<summary>Waarom is netwerkcommunicatie in lagen opgedeeld?</summary>

- [ ] Elke laag heeft een eigen kabel
- [x] Elke laag lost een eigen probleem op
- [ ] Zo is er maar een header nodig

Alles in een stuk code is te veel werk.

</details>

<details>
<summary>Tot welke laag behoort HTTP?</summary>

- [ ] Network
- [x] Application
- [ ] Transport

Het zegt wat de data betekent.

</details>

<details>
<summary>Welke twee protocollen horen bij de transportlaag?</summary>

- [ ] HTTP en MQTT
- [ ] IP en ARP
- [x] TCP en UDP

Ze zorgen dat data bij het juiste programma komt.

</details>

<details>
<summary>Tot welke laag behoort IP?</summary>

- [ ] Network Interface
- [x] Network
- [ ] Application

Het bepaalt welke computer.

</details>

<details>
<summary>Welke laag regelt hoe data over de kabel raakt?</summary>

- [x] Network Interface
- [ ] Application
- [ ] Transport

Bijvoorbeeld Ethernet.

</details>

<details>
<summary>Wat voegt elke laag aan de data toe?</summary>

- [ ] Een eigen wachtwoord
- [x] Een eigen header
- [ ] Een eigen poortnummer

Zoals enveloppen in elkaar.

</details>

<details>
<summary>In welke volgorde haalt de ontvanger de headers weg?</summary>

- [ ] In dezelfde volgorde
- [ ] Willekeurig
- [x] Omgekeerd aan de volgorde waarin ze erop kwamen

De buitenste envelop eerst.

</details>

<details>
<summary>Tot welke laag behoort DHCP volgens de tabel?</summary>

- [ ] Transport
- [ ] Network
- [x] Application

Samen met HTTP, FTP en MQTT.

</details>

<details>
<summary>Welke vraag beantwoordt de transportlaag?</summary>

- [ ] Welke computer
- [ ] Wat betekent de data
- [x] Voor welk programma en komt alles aan

Daarvoor dienen poorten.

</details>

## 2. Sockets en poorten

**Waarom:** op een computer draaien veel programma's tegelijk. Het IP-adres brengt data tot bij de computer, maar welk programma moet ze krijgen?

Daarvoor dient het **poortnummer**. Een **socket** is een virtueel eindpunt: **IP-adres + poort**.

> [!TIP]
> **Ezelsbrug:** het IP-adres is het adres van een gebouw, de poort is het nummer van de deur.

```mermaid
flowchart LR
    P["Pakket voor<br/>192.168.0.100"]:::rad --> B{"welke poort?"}
    B -->|80| W["webserver"]:::srv
    B -->|22| S["SSH"]:::dev
    B -->|1001| L["LED-server"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

Bekende poorten: **80** HTTP, **443** HTTPS, **22** SSH.

De standaardmanier om sockets te programmeren is de **BSD-socket** API (Berkeley, 1983), een C-bibliotheek die ook andere talen overnamen. Een socket gebruik je ongeveer zoals een bestand: **lezen is ontvangen**, **schrijven is zenden**.

```c
sock = socket(AF_INET, SOCK_STREAM, 0);   // IPv4, TCP, standaardprotocol
addr.sin_port = htons(1001);
```

| Regel | Wat doet het? |
| --- | --- |
| `socket(AF_INET, SOCK_STREAM, 0)` | maakt een socket en geeft een nummer terug waarmee je hem verder gebruikt. `AF_INET` is IPv4, `SOCK_STREAM` is TCP, `0` kiest het standaardprotocol. |
| `addr.sin_port = htons(1001)` | zet poort 1001 in de adresstructuur, met de bytes in netwerkvolgorde. |

> [!WARNING]
> **Valkuil:** `htons()` (*host to network short*) draait de twee bytes van de poort om. Je microcontroller is **little endian**, het netwerk **big endian**. Vergeet je het, dan gebruik je een andere poort.

**Rekenvoorbeeld.** 1001 is hexadecimaal `0x03E9`. In het geheugen van de microcontroller staat eerst `E9`, dan `03`. Op het netwerk moet eerst `03`, dan `E9`. Zonder omdraaien leest de ontvanger `0xE903` = 59651.

<details>
<summary>Welke twee dingen samen bepalen een socket?</summary>

- [x] IP-adres en poortnummer
- [ ] MAC-adres en IP-adres
- [ ] Poortnummer en protocolnaam

Het IP-adres wijst de computer aan, de poort het programma.

</details>

### Test jezelf

<details>
<summary>Wat is een socket?</summary>

- [ ] Een soort kabel
- [x] Een virtueel eindpunt van IP-adres en poort
- [ ] Een fysieke stekker op het bord

Zo vindt data het juiste programma.

</details>

<details>
<summary>Waarvoor dient het poortnummer?</summary>

- [ ] Om de snelheid in te stellen
- [x] Om te kiezen welk programma de data krijgt
- [ ] Om de computer te vinden

Het IP-adres vindt de computer.

</details>

<details>
<summary>Welke poort hoort bij HTTP?</summary>

- [x] 80
- [ ] 22
- [ ] 443

443 is HTTPS.

</details>

<details>
<summary>Welke poort hoort bij HTTPS?</summary>

- [ ] 80
- [x] 443
- [ ] 8

De versleutelde variant van HTTP.

</details>

<details>
<summary>Welke poort hoort bij SSH?</summary>

- [ ] 80
- [ ] 1001
- [x] 22

Voor veilige toegang op afstand.

</details>

<details>
<summary>Hoe heet de standaard-API voor sockets?</summary>

- [x] BSD-socket
- [ ] HCI
- [ ] CGI

Uit Berkeley, 1983.

</details>

<details>
<summary>Wat doet htons?</summary>

- [x] De twee bytes van een getal omdraaien naar netwerkvolgorde
- [ ] De socket sluiten
- [ ] Het IP-adres opzoeken

Host to network short.

</details>

<details>
<summary>Welke bytevolgorde gebruikt het netwerk?</summary>

- [ ] Dat kiest elke zender
- [ ] Little endian
- [x] Big endian

De microcontroller is little endian.

</details>

<details>
<summary>Waarmee komt lezen van een socket overeen?</summary>

- [ ] Zenden
- [x] Ontvangen
- [ ] Verbinden

Schrijven is zenden.

</details>

## 3. TCP of UDP

| | TCP | UDP |
| --- | --- | --- |
| Type | `SOCK_STREAM` | `SOCK_DGRAM` |
| Data | een stroom van bytes | losse pakketten |
| Verbinding | ja | nee |
| Bij fouten | stuurt opnieuw | niets |
| Flow control | ja | nee |
| Vergelijk met | een telefoongesprek | een postkaartje |

```mermaid
flowchart TB
    Q{"Moet alles<br/>zeker aankomen?"}
    Q -->|ja| T["TCP<br/>webpagina, bestand"]:::srv
    Q -->|nee| U["UDP<br/>kort commando, live data"]:::rad
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

### TCP stap voor stap

<StappenSpeler reeks="tcp-verbinding" />

### UDP: korter

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    Note over S: socket, bind
    Note over S: recvfrom wacht
    Note over C: socket
    C->>S: sendto (vraag)
    S->>C: sendto (antwoord)
    Note over C: close
```

UDP heeft **geen** `listen`, `accept` en `connect`. Daarom geef je bij elke `sendto` het doeladres mee.

| Functie | Wie | Doet |
| --- | --- | --- |
| `socket()` | beide | socket maken |
| `bind()` | server | adres en poort koppelen |
| `listen()` | TCP-server | wachten op verbindingen |
| `accept()` | TCP-server | verbinding aanvaarden, geeft een **nieuwe socket** |
| `connect()` | TCP-client | verbinding maken |
| `send()`, `recv()` | TCP | sturen en ontvangen |
| `sendto()`, `recvfrom()` | UDP | hetzelfde, met adres |
| `closesocket()` | beide | sluiten |

<details>
<summary>Welke functies gebruikt een TCP-server wel en een UDP-server niet?</summary>

- [ ] socket en bind
- [x] listen en accept
- [ ] bind en recv

UDP kent geen verbinding, dus er valt niets te beluisteren of te aanvaarden.

</details>

### Voorbeeld: de LED-server op het F7-bord

```mermaid
flowchart TB
    A["socket en bind"]:::srv --> C["TCP: listen en accept"]:::srv --> D["recv: wacht op data"]:::bad
    D --> E{"fout of<br/>gesloten?"}
    E -->|ja| F["closesocket"]:::srv --> A
    E -->|nee| G{"eerste byte<br/>BLINKLED?"}
    G -->|ja| H["LED_Out tweede byte"]:::srv --> D
    G -->|nee| D
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

### Aansluitschema: de LED-server

![Laptop en bord met een ethernetkabel](assets/netwerk-ledserver.svg)

Testen: de laptop krijgt vast IP `192.168.0.1`, het bord `192.168.0.100`, poort `1001`. Het bericht is 2 bytes: `01` (commando) en `01` (welke leds).

```bash
echo $'\x01\x01' > /dev/udp/192.168.0.100/1001
```

| Deel | Wat doet het? |
| --- | --- |
| `echo $'\x01\x01'` | maakt twee bytes met waarde 1. Met `$'...'` wordt `\x01` als byte gelezen en niet als tekst. |
| `> /dev/udp/192.168.0.100/1001` | stuurt die uitvoer als UDP-pakket naar dat IP-adres en die poort. Dit is een ingebouwde truc van bash, geen echt bestand. |

Je kan ook de tool **LED Switch** van Keil gebruiken, of `System.Net.Sockets.UDPClient` in PowerShell.

### Test jezelf

<details>
<summary>Welk sockettype hoort bij TCP?</summary>

- [ ] SOCK_PIPE
- [ ] SOCK_DGRAM
- [x] SOCK_STREAM

UDP gebruikt SOCK_DGRAM.

</details>

<details>
<summary>Wat doet TCP als data verloren gaat?</summary>

- [ ] Niets
- [x] Opnieuw versturen
- [ ] De computer herstarten

TCP is betrouwbaar.

</details>

<details>
<summary>Welk protocol werkt zonder verbinding?</summary>

- [ ] TCP
- [x] UDP
- [ ] Beide vragen een verbinding

Daarom geef je telkens het doeladres mee.

</details>

<details>
<summary>Welke functie koppelt een adres en poort aan een socket?</summary>

- [ ] connect
- [x] bind
- [ ] listen

De server doet dat.

</details>

<details>
<summary>Wat geeft accept terug?</summary>

- [ ] De ontvangen data
- [ ] Het poortnummer van de server
- [x] Een nieuwe socket voor die verbinding

De oude socket blijft luisteren.

</details>

<details>
<summary>Wie roept connect aan?</summary>

- [ ] De TCP-server
- [ ] De UDP-server
- [x] De TCP-client

Zo maakt hij verbinding.

</details>

<details>
<summary>Welke functie gebruik je om bij UDP te versturen?</summary>

- [x] sendto
- [ ] send na accept
- [ ] listen

Met het doeladres erbij.

</details>

<details>
<summary>Hoeveel bytes is het bericht voor de LED-server?</summary>

- [ ] 64
- [ ] 8
- [x] 2

Een commando en welke leds.

</details>

<details>
<summary>Welk IP-adres krijgt het bord in de opstelling van de LED-server?</summary>

- [ ] 192.168.137.1
- [x] 192.168.0.100
- [ ] 192.168.0.1

De laptop heeft 192.168.0.1.

</details>

## 4. HTTP: vragen en antwoorden

**Waarom:** TCP levert enkel bytes af. **HTTP** (*Hypertext Transfer Protocol*) spreekt af wat die bytes betekenen: de browser vraagt, de server antwoordt.

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Server
    B->>S: GET /index.html
    S->>B: 200 OK + HTML
    B->>S: GET /styles.css
    S->>B: 200 OK + CSS
    B->>S: GET /script.js
    S->>B: 200 OK + JavaScript
    B->>S: POST /form (gegevens)
    S->>B: 200 OK + nieuwe pagina
```

Zo ziet een verzoek eruit:

```http
GET /index.html HTTP/1.1
Host: 192.168.137.5
User-Agent: een browser
```

| Regel | Wat doet het? |
| --- | --- |
| `GET /index.html HTTP/1.1` | soort verzoek (ophalen), welke pagina en welke versie van HTTP. |
| `Host: 192.168.137.5` | naar welke server het verzoek gaat. |
| `User-Agent: een browser` | welk programma het verzoek stuurt. |

En het antwoord:

```http
HTTP/1.1 200 OK
Content-Length: 1234
Server: webserver van het bord

<!DOCTYPE html> ...
```

| Regel | Wat doet het? |
| --- | --- |
| `HTTP/1.1 200 OK` | versie en resultaatcode: gelukt. |
| `Content-Length: 1234` | de body is 1234 bytes lang. |
| `Server: webserver van het bord` | welke software antwoordt. |
| `(lege regel)` | scheidt de headers van de body. |
| `<!DOCTYPE html> ...` | de body: de pagina zelf. |

| Deel van een verzoek | Deel van een antwoord |
| --- | --- |
| soort: GET, POST, HEAD, PUT, DELETE, ... | resultaatcode: 200 OK, 404 niet gevonden |
| URL | headervelden |
| headervelden | body, vaak HTML |
| inhoud | |

### GET of POST?

| | GET | POST |
| --- | --- | --- |
| Gegevens zitten in | de URL: `/form?naam=Jan` | de body |
| Hoeveelheid | weinig | veel, ook bestanden |
| Zichtbaar in de adresbalk | ja | nee |

> [!NOTE]
> **Extra:** POST is niet versleuteld. De gegevens staan niet in de adresbalk, maar zonder HTTPS kan iemand op het netwerk ze wel lezen.

<details>
<summary>Een formulier uploadt een foto. GET of POST?</summary>

- [ ] GET
- [x] POST

Een bestand past niet in een URL. POST zet de gegevens in de body.

</details>

### Test jezelf

<details>
<summary>Wat spreekt HTTP af?</summary>

- [ ] Hoe de bits over de kabel gaan
- [x] Wat de bytes betekenen die TCP aflevert
- [ ] Welk IP-adres je krijgt

De browser vraagt, de server antwoordt.

</details>

<details>
<summary>Wie start een HTTP-uitwisseling?</summary>

- [ ] De server zonder vraag
- [x] De browser met een verzoek
- [ ] De router

De server antwoordt.

</details>

<details>
<summary>Waarvoor staat HTTP?</summary>

- [x] Hypertext Transfer Protocol
- [ ] Host To Text Program
- [ ] High Transfer Text Port

Het protocol van het web.

</details>

<details>
<summary>Wat betekent resultaatcode 200?</summary>

- [ ] Verboden
- [ ] Niet gevonden
- [x] OK

404 is niet gevonden.

</details>

<details>
<summary>Wat betekent resultaatcode 404?</summary>

- [ ] OK
- [ ] Verbinding verbroken
- [x] Niet gevonden

De gevraagde URL bestaat niet.

</details>

<details>
<summary>Waar zitten de gegevens bij een GET?</summary>

- [ ] In de body
- [x] In de URL
- [ ] In de kabel

Bijvoorbeeld /form?naam=Jan.

</details>

<details>
<summary>Waar zitten de gegevens bij een POST?</summary>

- [x] In de body
- [ ] In de adresbalk
- [ ] In de statuscode

Zo kan je ook bestanden sturen.

</details>

<details>
<summary>Is POST versleuteld?</summary>

- [ ] Ja, als het een bestand is
- [x] Nee, daarvoor is HTTPS nodig
- [ ] Ja, altijd

Ze zijn enkel niet zichtbaar in de adresbalk.

</details>

<details>
<summary>Welke body draagt een antwoord vaak?</summary>

- [ ] Een driver
- [x] HTML
- [ ] Machinecode

Daarmee bouwt de browser de pagina.

</details>

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="http-aanvraag" />

## 5. HTML, CSS en JavaScript

```mermaid
flowchart LR
    H["HTML<br/>structuur: het skelet"]:::dev --> P["Pagina in<br/>de browser"]:::neu
    C["CSS<br/>stijl: de kleren"]:::rad --> P
    J["JavaScript<br/>gedrag: de spieren"]:::srv --> P
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

### HTML

Een **element** is een openingstag, inhoud en een sluittag. Een **attribuut** is extra informatie in de openingstag.

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Mijn pagina</title>
    <link rel="stylesheet" href="styles.css" />
    <script src="script.js" defer></script>
  </head>
  <body>
    <h1>Titel</h1>
    <p class="nota">Tekst met <strong>nadruk</strong></p>
    <form action="/form" method="post">
      <input type="text" name="naam" />
      <button type="submit">Verstuur</button>
    </form>
  </body>
</html>
```

| Regel | Wat doet het? |
| --- | --- |
| `<!DOCTYPE html>` | zegt dat dit HTML5 is. |
| `<html> ... </html>` | omvat de hele pagina. |
| `<head>` | informatie over de pagina, niet zichtbaar in het venster. |
| `<meta charset="utf-8" />` | de tekens zijn in UTF-8, zodat accenten juist verschijnen. |
| `<title>` | de naam in het tabblad. |
| `<link rel="stylesheet" href="styles.css" />` | laadt de opmaak uit `styles.css`. |
| `<script src="script.js" defer></script>` | laadt JavaScript; `defer` voert het pas uit als de pagina ingelezen is. |
| `<body>` | alles wat je op de pagina ziet. |
| `<h1>` | een grote titel. |
| `<p class="nota">` | een alinea met klasse `nota`, die je in CSS kan opmaken. |
| `<strong>` | belangrijke tekst, meestal vet. |
| `<form action="/form" method="post">` | een formulier dat zijn gegevens met POST naar `/form` stuurt. |
| `<input type="text" name="naam" />` | een tekstveld; de waarde wordt verstuurd onder de naam `naam`. |
| `<button type="submit">` | de knop die het formulier verstuurt. |

Bij een formulier zegt `action` **waarheen**, `method` **hoe**, en `name` van een veld is de naam waaronder de waarde verstuurd wordt.

| Tag | Doel |
| --- | --- |
| `<h1>` tot `<h4>` | titels |
| `<p>` | alinea |
| `<ul>`, `<ol>`, `<li>` | lijsten |
| `<a href>` | link |
| `<img src alt>` | afbeelding |

Speciale tekens schrijf je als `&lt;` (kleiner dan), `&gt;` (groter dan) en `&amp;` (en-teken).

### CSS

```css
h1 { color: red; font-size: 5em; }
```

| Deel | Wat doet het? |
| --- | --- |
| `color: red` | de tekst van elke `h1` wordt rood. |
| `font-size: 5em` | de letters worden vijf keer zo groot als die van het omliggende element. |

Voor de stukken: `h1` is de **selector**, `color` een **eigenschap**, `red` de **waarde**.

### JavaScript en AJAX

JavaScript draait **in de browser**. Met **AJAX** vernieuw je een stuk van de pagina **zonder ze te herladen**.

```js
fetch("button.cgi")
  .then((res) => res.text())
  .then((tekst) => console.log(tekst));
```

| Regel | Wat doet het? |
| --- | --- |
| `fetch("button.cgi")` | vraagt `button.cgi` op zonder de pagina te herladen. |
| `.then((res) => res.text())` | zodra het antwoord er is: lees de inhoud als tekst. |
| `.then((tekst) => console.log(tekst));` | zodra de tekst er is: toon hem in de console (F12). |

Ontwikkel in VS Code met **Live Preview**, en kijk in de browser met **F12** naar de console en het netwerkverkeer.

<details>
<summary>Waar draait JavaScript?</summary>

- [x] In de browser, op de client
- [ ] Op het F7-bord
- [ ] In de router

De server stuurt het script enkel door. De browser voert het uit.

</details>

### Test jezelf

<details>
<summary>Waaruit bestaat een HTML-element?</summary>

- [ ] Selector, eigenschap en waarde
- [x] Openingstag, inhoud en sluittag
- [ ] Handle, UUID en waarde

Attributen staan in de openingstag.

</details>

<details>
<summary>Waar staat een attribuut?</summary>

- [ ] In het CSS-bestand
- [ ] Na de sluittag
- [x] In de openingstag

Het is extra informatie.

</details>

<details>
<summary>Wat zegt action bij een formulier?</summary>

- [x] Waarheen de gegevens gaan
- [ ] Welke kleur de knop heeft
- [ ] Hoe ze verstuurd worden

method zegt hoe.

</details>

<details>
<summary>Wat zegt method bij een formulier?</summary>

- [ ] Welke naam het veld heeft
- [ ] Waarheen ze gaan
- [x] Hoe de gegevens verstuurd worden

Bijvoorbeeld post.

</details>

<details>
<summary>Waarvoor dient name bij een invoerveld?</summary>

- [x] De naam waaronder de waarde verstuurd wordt
- [ ] De tekst die op de knop staat
- [ ] De stijl van het veld

De server herkent het veld zo.

</details>

<details>
<summary>Hoe noem je h1 in de CSS-regel h1 met color red?</summary>

- [ ] De eigenschap
- [ ] De waarde
- [x] De selector

color is de eigenschap en red de waarde.

</details>

<details>
<summary>Hoe schrijf je een kleiner-dan-teken in HTML-tekst?</summary>

- [ ] `&gt;`
- [ ] `&amp;`
- [x] `&lt;`

Anders leest de browser het als het begin van een tag.

</details>

<details>
<summary>Wat doet AJAX?</summary>

- [x] Een deel van de pagina vernieuwen zonder ze te herladen
- [ ] De server herstarten
- [ ] De pagina versleutelen

Met bijvoorbeeld fetch.

</details>

<details>
<summary>Welke toets opent de console en het netwerkverkeer in de browser?</summary>

- [x] F12
- [ ] F1
- [ ] F5

Handig bij het ontwikkelen.

</details>

## 6. De webserver op het F7-bord

### Van bestand tot bord

```mermaid
flowchart TB
    W["Map Web: htm, cgi, js, png"]:::dev -->|FCARM| C["Web.c"]:::rad -->|build| B["Firmware"]:::rad -->|flash| F["F7-bord"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

| Bestand | Rol |
| --- | --- |
| `HTTP_Server.c` | main: hardware en netwerk starten |
| `HTTP_Server_CGI.c` | koppeling tussen webpagina en hardware |
| `Web.c` | automatisch gemaakt, niet aanpassen |
| `HTTP_Server_Multiuser.c` | gebruikers en rechten |
| `HTTP_Server_Access.c` | clients toelaten of blokkeren |
| `HTTP_Server_Error.c` | foutpagina's |

> [!WARNING]
> **Valkuil:** een nieuw bestand moet in de map **Web** en in het Keil-project staan. Na elke wijziging moet je opnieuw builden en flashen.

Verbinden: deel de wifi van je laptop met de ethernetpoort. Het bord krijgt een adres `192.168.137.x`. Inloggen met `admin` en een leeg wachtwoord.

### Aansluitschema: de webserver

![Laptop deelt de wifi met het bord](assets/netwerk-webserver.svg)

### CGI: de server vult de pagina in

**CGI** (*Common Gateway Interface*) maakt een pagina dynamisch **op de server**. Elke regel in een `.cgi`-bestand begint met een letter:

| Begin | Betekenis |
| --- | --- |
| `t` | tekst, letterlijk doorsturen |
| `c` | commando, roept C-code op |
| `.` | einde van het script |

De status van de blauwe knop tonen:

```text
t <span>Blue button state</span>
c z <input type=checkbox name=button disabled %s>
.
```

| Regel | Wat doet het? |
| --- | --- |
| `t <span>Blue button state</span>` | `t`: stuur deze HTML letterlijk door. |
| `c z <input type=checkbox name=button disabled %s>` | `c`: roep C-code op met letter `z`. Die vult `%s` in en de regel wordt een uitgeschakeld vinkje. |
| `.` | einde van het script. |

```c
case 'z':   // de letter na c
  len = (uint32_t) sprintf(buf, &env[1], get_button() ? "checked" : "");
  break;
```

| Deel | Wat doet het? |
| --- | --- |
| `case 'z':` | dit stuk hoort bij de regel `c z` uit het CGI-bestand. |
| `sprintf(buf, &env[1], ...)` | `env` is de tekst van de regel vanaf de letter; `&env[1]` slaat de letter over. Het resultaat komt in `buf`. |
| `get_button() ? "checked" : ""` | is de knop ingedrukt, vul dan `checked` in, anders niets. |
| `len = (uint32_t) ...` | bewaart het aantal geschreven tekens, zodat de server weet hoeveel hij moet sturen. |
| `break;` | klaar, verlaat de `switch`. |

```mermaid
flowchart TB
    A["regel c z in het cgi-bestand"]:::dev --> B["netCGI_Script, case z"]:::srv --> C{"knop ingedrukt?"}
    C -->|ja| D["%s wordt checked"]:::srv
    C -->|nee| E["%s blijft leeg"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
```

### Lezen: om de drie seconden

`button.cgi` geeft enkel `checked` of niets terug. Het script vraagt dat elke 3 s op en past het vinkje aan.

```mermaid
sequenceDiagram
    participant J as Browser
    participant S as F7-bord
    loop elke 3000 ms
        J->>S: fetch button.cgi
        S->>J: "checked" of niets
        Note over J: vinkje aanpassen
    end
```

```js
if (res == "checked")
  document.getElementById("checkboxButton").setAttribute("checked", "");
else
  document.getElementById("checkboxButton").removeAttribute("checked");
```

| Deel | Wat doet het? |
| --- | --- |
| `if (res == "checked")` | kijkt of het bord `checked` antwoordde. |
| `setAttribute("checked", "")` | zet het vinkje op de pagina aan. |
| `removeAttribute("checked")` | zet het vinkje uit. |
| `getElementById("checkboxButton")` | zoekt op de pagina het element met die `id`. |

### Schrijven: leds aansturen

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as netCGI_ProcessData
    participant L as Leds
    B->>S: POST pg=led, led0=on
    Note over S: begint met P2 = 0
    Note over S: led0=on zet bit 0
    S->>L: LED_SetOut(P2)
```

> [!TIP]
> **Twee functies, twee richtingen:** `netCGI_Script` gaat van bord naar pagina (tonen), `netCGI_ProcessData` van formulier naar bord (aansturen).

> [!WARNING]
> **Valkuil:** een checkbox die **uit** staat, wordt **niet meegestuurd**. Daarom begint de code bij 0 en zet ze enkel de aangevinkte bits.

<details>
<summary>Je vinkt alle leds uit en drukt op verzenden. Wat krijgt het bord over de leds?</summary>

- [ ] led0=off, led1=off, enzovoort
- [x] Geen enkele led-variabele
- [ ] Een foutmelding

Uitgevinkte checkboxen worden niet verstuurd. Omdat P2 op 0 begint, gaan alle leds toch uit.

</details>

**Volg de code.** Op de site loop je hieronder van functie naar functie door een vereenvoudigd voorbeeld.

<SpelerSimulatie naam="f7-webserver" />

### Test jezelf

<details>
<summary>Welk bestand koppelt de webpagina aan de hardware?</summary>

- [ ] Web.c
- [x] HTTP_Server_CGI.c
- [ ] HTTP_Server_Error.c

Daar staat de CGI-code.

</details>

<details>
<summary>Welk bestand wordt automatisch gemaakt en pas je niet aan?</summary>

- [ ] HTTP_Server_CGI.c
- [ ] HTTP_Server.c
- [x] Web.c

Het bevat de omgezette webbestanden.

</details>

<details>
<summary>Wat doe je na een wijziging aan een webbestand?</summary>

- [ ] Niets
- [ ] Enkel de browser herladen
- [x] Opnieuw builden en flashen

De pagina zit in het programma van het bord.

</details>

<details>
<summary>Met welke gebruikersnaam log je in op het bord?</summary>

- [ ] student
- [x] admin
- [ ] root

Het wachtwoord is leeg.

</details>

<details>
<summary>Wat betekent een regel die met t begint in een CGI-bestand?</summary>

- [ ] C-code oproepen
- [x] Tekst letterlijk doorsturen
- [ ] Einde van het script

c is een commando en een punt het einde.

</details>

<details>
<summary>Wat betekent een regel die met c begint in een CGI-bestand?</summary>

- [x] Een commando dat C-code oproept
- [ ] Een commentaarregel
- [ ] Tekst letterlijk doorsturen

De letter erna kiest het geval.

</details>

<details>
<summary>Welke functie verwerkt de gegevens van een formulier op het bord?</summary>

- [x] netCGI_ProcessData
- [ ] get_button
- [ ] netCGI_Script

netCGI_Script vult de pagina in.

</details>

<details>
<summary>Om de hoeveel tijd vraagt het script de status van de knop op?</summary>

- [x] 3 seconden
- [ ] 10 milliseconden
- [ ] 3 minuten

Via button.cgi.

</details>

<details>
<summary>Welk symbool sluit een CGI-script af?</summary>

- [ ] De letter e
- [x] Een punt
- [ ] Een puntkomma

De regel met enkel een punt.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| LAN | Local Area Network | lokaal netwerk |
| IP | Internet Protocol | brengt data bij de juiste computer |
| TCP | Transmission Control Protocol | betrouwbaar transport met verbinding |
| UDP | User Datagram Protocol | licht transport zonder verbinding |
| OSI | Open Systems Interconnection | model met zeven netwerklagen |
| ARP | Address Resolution Protocol | zoekt het MAC-adres bij een IP-adres |
| ICMP | Internet Control Message Protocol | foutmeldingen en ping |
| DHCP | Dynamic Host Configuration Protocol | deelt IP-adressen uit |
| FTP | File Transfer Protocol | bestanden versturen |
| SSH | Secure Shell | veilig inloggen op afstand |
| BSD | Berkeley Software Distribution | herkomst van de socket-API |
| API | Application Programming Interface | functies die een bibliotheek aanbiedt |
| HTTP / HTTPS | Hypertext Transfer Protocol (Secure) | vragen en antwoorden tussen browser en server |
| URL | Uniform Resource Locator | webadres |
| HTML | HyperText Markup Language | structuur van een pagina |
| CSS | Cascading Style Sheets | opmaak van een pagina |
| JS | JavaScript | gedrag in de browser |
| AJAX | Asynchronous JavaScript and XML | deel van een pagina vernieuwen zonder herladen |
| CGI | Common Gateway Interface | pagina invullen op de server |
| FCARM | File Converter ARM | zet webbestanden om naar C-code |
| EOF | End Of File | einde van de gegevensstroom |

## Kort overzicht

| Vraag | Antwoord in één zin |
| --- | --- |
| Wat is een socket? | IP-adres plus poortnummer. |
| TCP of UDP? | TCP is betrouwbaar, UDP is licht en snel. |
| Waarom htons? | Het netwerk is big endian. |
| GET of POST? | Gegevens in de URL of in de body. |
| CGI of JavaScript? | CGI draait op de server, JavaScript in de browser. |

Test jezelf verder met de [tien vragen in de samenvatting](../samenvattingen/Hoofdstuk%204%20-%20Socket%20HTTP%20en%20HTML%20-%20samenvatting.md) of in de oefenmodus van de site.
