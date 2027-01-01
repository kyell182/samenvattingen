# Hoofdstuk 4: Socket, HTTP en HTML

**Kleurcode in alle schema's:** 🟦 client / browser · 🟩 server / F7-bord · 🟧 netwerk / transport · 🟥 opletten / blokkeert

## 1. Het grote plaatje

```mermaid
mindmap
  root((Netwerk op F7))
    Sockets
      IP + poort
      TCP: SOCK_STREAM
      UDP: SOCK_DGRAM
      BSD API
    HTTP
      Request: GET, POST
      Response: code + body
      Poort 80
    Webpagina
      HTML: structuur
      CSS: stijl
      JavaScript: gedrag
      AJAX met fetch
    Server scripting
      CGI-bestanden
      HTTP_Server_CGI.c
      Web.c via FCARM
```

## 2. De protocolstack

```mermaid
flowchart TB
    D["Data: HTML, CSS, JavaScript"]:::dev
    H["HTTP: GET en POST"]:::dev
    T["TCP: geconnecteerd, flow control, retransmit"]:::rad
    I["IP: blokje data over het internet"]:::rad
    E["Ethernet: data binnen het LAN"]:::rad
    D --> H --> T --> I --> E
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**Encapsulatie:** elke laag plakt er een eigen header voor. De ontvanger pelt ze er in omgekeerde volgorde weer af.

```mermaid
flowchart LR
    E["Ethernet-<br/>header"]:::bad --- I["IP-<br/>header"]:::rad --- T["TCP-<br/>header"]:::key --- H["HTTP-<br/>header"]:::srv --- D["Data<br/>(HTML)"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

*(hier heeft elke laag gewoon een eigen kleur)*

| TCP/IP-model | OSI-model | Protocollen |
|---|---|---|
| Application | Application, Presentation, Session | HTTP, FTP, Telnet, NTP, DHCP, MQTT |
| Transport | Transport | TCP, UDP |
| Network | Network | IP, ARP, ICMP, IGMP |
| Network Interface | Data Link, Physical | Ethernet |

**Poorten:** 80 = HTTP · 443 = HTTPS · 22 = SSH. Het poortnummer zegt **voor welke applicatie** de data is.

## 3. Sockets

> **Socket** = virtueel eindpunt waarmee 2 programma's over een netwerk communiceren = **IP-adres + poortnummer**.

- **BSD-socket** (Berkeley, 1983) = dé standaard-API, een C-bibliotheek met vaste functienamen
- Voelt als een bestand: **lezen = ontvangen**, **schrijven = zenden**

> 💡 IP-adres = het adres van het gebouw. Poort = het nummer van de deur.

### TCP versus UDP

| | TCP | UDP |
|---|---|---|
| Type | `SOCK_STREAM` | `SOCK_DGRAM` |
| Data | stroom van bytes | losse pakketten (datagrammen) |
| Verbinding | ja | nee |
| Fout? | stuurt **opnieuw** | **geen** retransmissie |
| Flow control | ja | nee |
| Vergelijk met | telefoongesprek | postkaartje |

### Stappenplan TCP

```mermaid
sequenceDiagram
    participant C as TCP-client
    participant S as TCP-server
    Note over S: socket()
    Note over S: bind(): IP + poort koppelen
    Note over S: listen()
    Note over S: accept() blokkeert
    Note over C: socket()
    C->>S: connect()
    Note over C,S: Verbinding staat
    loop zolang nodig
        C->>S: write(): request
        S->>C: write(): reply
    end
    C->>S: close(): EOF
    Note over S: read() geeft EOF, dan close()
```

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="tcp-verbinding" />

### Stappenplan UDP

```mermaid
sequenceDiagram
    participant C as UDP-client
    participant S as UDP-server
    Note over S: socket()
    Note over S: bind()
    Note over S: recvfrom() blokkeert
    Note over C: socket()
    loop zolang nodig
        C->>S: sendto(): request
        S->>C: sendto(): reply
    end
    Note over C: close()
```

> 💡 **Verschil om te onthouden:** UDP heeft **geen** `listen()`, `accept()` en `connect()`. Daardoor moet `sendto()` telkens het doeladres meegeven.

### De functies

| Functie | Wie? | Doet |
|---|---|---|
| `socket()` | beide | socket maken |
| `bind()` | server | lokaal adres en poort koppelen |
| `listen()` | TCP-server | in luistermodus zetten |
| `accept()` | TCP-server | connectie aanvaarden, geeft **nieuwe socket** terug |
| `connect()` | TCP-client | verbinding maken |
| `send()` / `recv()` | TCP | data sturen / ontvangen |
| `sendto()` / `recvfrom()` | UDP | idem, met adres |
| `closesocket()` | beide | sluiten |

```c
sock = socket(AF_INET, SOCK_STREAM, 0);
//            IPv4     TCP          standaardprotocol
addr.sin_port = htons(1001);
```

> ⚠️ **`htons()`** = *host to network short*. Draait de 2 bytes van de poort om van **little endian** (de microcontroller) naar **big endian** (het netwerk). Vergeet je dit, dan gebruik je een verkeerde poort.

### Voorbeeld: LED-server op het F7-bord

```mermaid
flowchart TB
    A["socket() + bind()"]:::srv --> B{"TCP?"}
    B -->|ja| C["listen() + accept()<br/>oude socket sluiten"]:::srv
    B -->|"nee (UDP)"| D["recv(): wacht op data"]:::bad
    C --> D
    D --> E{"res <= 0?"}
    E -->|"ja: fout of gesloten"| F["closesocket()"]:::srv --> A
    E -->|nee| G{"byte 0 ==<br/>BLINKLED?"}
    G -->|ja| H["LED_Out(byte 1)"]:::srv --> D
    G -->|nee| D
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

**Testen:** laptop op vast IP `192.168.0.1`, bord op `192.168.0.100`, poort `1001`. Bericht = 2 bytes: `01` (commando) + `01` (welke leds).

- Tool: **LED Switch** van Keil
- Linux: `echo $'\x01\x01' > /dev/udp/192.168.0.100/1001`
- PowerShell: `System.Net.Sockets.UDPClient` met `.Send(bytes, 2, endpoint)`

## 4. HTTP

HTTP (Hypertext Transfer Protocol) werkt standaard **bovenop TCP**.

```mermaid
sequenceDiagram
    participant B as Browser (client)
    participant S as HTTP-server
    B->>S: GET /index.html HTTP/1.1
    S->>B: 200 OK + HTML
    Note over B: HTML verwijst naar<br/>CSS, JS en afbeeldingen
    B->>S: GET /styles.css
    S->>B: 200 OK + CSS
    B->>S: GET /script.js
    S->>B: 200 OK + JavaScript
    Note over B: Gebruiker vult formulier in
    B->>S: POST /form (data in body)
    S->>B: 200 OK + nieuwe pagina
```

| Request | Response |
|---|---|
| soort: **GET, POST**, HEAD, PUT, DELETE, TRACE, OPTIONS, CONNECT, PATCH | resultaatcode, bv. `200 OK`, `404` |
| URL | headervelden (Date, Server, Content-Length, …) |
| headervelden (Host, User-Agent, …) | body, vaak HTML |
| inhoud | |

**GET of POST voor een formulier?**

| | GET | POST |
|---|---|---|
| Data zit in | de **URL**: `/form?naam=Jan` | de **body** |
| Hoeveel | weinig | veel, ook **bestanden** |
| Zichtbaar in adresbalk | ja | nee |

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="http-aanvraag" />

## 5. HTML, CSS en JavaScript

```mermaid
flowchart LR
    H["<b>HTML</b><br/>structuur<br/>= skelet"]:::dev --> P["Webpagina<br/>in de browser"]:::neu
    C["<b>CSS</b><br/>stijl<br/>= kleren"]:::rad --> P
    J["<b>JavaScript</b><br/>gedrag<br/>= spieren"]:::srv --> P
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

### HTML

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
  </body>
</html>
```

- **Element** = opening tag + content + closing tag. **Attribuut** = extra info in de opening tag, bv. `class="nota"`.

| Tag | Doel | Tag | Doel |
|---|---|---|---|
| `<h1>` … `<h4>` | titels | `<a href="…">` | link |
| `<p>` | paragraaf | `<img src alt>` | afbeelding |
| `<ul>` / `<ol>` | lijst zonder / met nummers | `<li>` | item in een lijst |
| `<form action method>` | formulier | `<input>`, `<textarea>`, `<button>` | velden en knop |

Speciale tekens: `&lt;` is <, `&gt;` is >, `&amp;` is &, `&quot;` is ", `&apos;` is '.

**Formulier:** `action` = **waarheen**, `method` = **hoe** (get of post), `name` van een veld = sleutel van de data.

### CSS

```css
h1 { color: red; font-size: 5em; }
```

Koppelen: `<link rel="stylesheet" href="styles.css" />`

### JavaScript

Draait **op de client, in de browser**. Tussen `<script>`-tags of via `<script src="script.js" defer></script>`.

**AJAX** = een stuk van de pagina updaten **zonder volledig te herladen**, met `fetch`:

```js
fetch("button.cgi")              // HTTP GET
  .then((res) => res.text())     // antwoord als tekst
  .then((tekst) => console.log(tekst));
```

**Testen:** VS Code (Ctrl + . voor een template) + Live Preview. In de browser **F12** voor console en netwerk.

## 6. Webserver op het F7-bord (Keil)

**Van webbestand tot bord:**

```mermaid
flowchart LR
    W["Map Web<br/>.htm .cgi .js .png"]:::dev -->|"FCARM"| C["Web.c"]:::rad -->|"build"| B["Firmware"]:::rad -->|"flash"| F["F7-bord"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

> ⚠️ Een nieuw bestand moet in de map **Web** én in het Keil-project onder "Web files". Na elke wijziging opnieuw builden en flashen.

| Bestand | Rol |
|---|---|
| `HTTP_Server.c` | main: start hardware en netwerk |
| `HTTP_Server_CGI.c` | **koppeling tussen webpagina en hardware** |
| `Web.c` | gegenereerd door FCARM, niet zelf aanpassen |
| `HTTP_Server_Multiuser.c` | gebruikers en rechten |
| `HTTP_Server_Access.c` | clients toelaten of blokkeren |
| `HTTP_Server_Error.c` | foutpagina's, bv. 404 |

Verbinden: wifi van de laptop delen met ethernet, het bord krijgt dan `192.168.137.x`. Login `admin`, leeg wachtwoord.

### CGI: dynamische pagina's

**CGI** (Common Gateway Interface) maakt een pagina dynamisch **op de server** (zoals PHP). Elke regel in een `.cgi`-bestand begint met een letter:

| Begin | Betekenis |
|---|---|
| `t` | **tekst**: letterlijk doorsturen |
| `c` | **commando**: roept C-code op (`netCGI_Script`) |
| `.` | einde van het script |

**Status van de knop tonen:**

```text
t <span>Blue button state</span>
c z <input type=checkbox name=button disabled %s>
.
```

```c
case 'z':   // de letter na 'c'
  len = (uint32_t) sprintf(buf, &env[1], get_button() ? "checked" : "");
  break;
```

```mermaid
flowchart LR
    A["regel in .cgi:<br/>c z ... %s"]:::dev --> B["netCGI_Script()<br/>case 'z'"]:::srv --> C{"knop<br/>ingedrukt?"}
    C -->|ja| D["%s wordt<br/>checked"]:::srv
    C -->|nee| E["%s wordt<br/>leeg"]:::srv
    D --> F["HTML naar<br/>de browser"]:::dev
    E --> F
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
```

### Periodieke update (lezen: bord → browser)

`button.cgi` geeft **enkel** `checked` of niets terug (`c z%s`). JavaScript vraagt dat elke 3 s op.

```mermaid
sequenceDiagram
    participant J as script.js (browser)
    participant S as HTTP-server (F7)
    participant K as Blauwe knop
    loop elke 3000 ms (setInterval)
        J->>S: fetch("button.cgi")
        S->>K: get_button()
        K->>S: status
        S->>J: "checked" of ""
        Note over J: checkbox aan of uit<br/>zonder pagina te herladen
    end
```

```js
if (res == "checked")
  document.getElementById("checkboxButton").setAttribute("checked", "");
else
  document.getElementById("checkboxButton").removeAttribute("checked");
```

De checkbox heeft daarvoor `id=checkboxButton` nodig.

### Leds aansturen (schrijven: browser → bord)

```mermaid
sequenceDiagram
    participant B as Browser (leds.cgi)
    participant S as netCGI_ProcessData()
    participant L as Leds
    Note over B: Gebruiker vinkt led0 aan
    B->>S: POST: pg=led&ctrl=...&led0=on
    Note over S: code moet 0 zijn (formdata)
    loop elke variabele (netCGI_GetEnvVar)
        S->>S: "led0=on" ? dan P2 |= 0x01
    end
    S->>L: LED_SetOut(P2)
```

> 💡 **Twee functies, twee richtingen:** `netCGI_Script` = bord → pagina (tonen). `netCGI_ProcessData` = formulier → bord (aansturen).

<!-- -->

> ⚠️ Een checkbox die **uit** staat, wordt **niet** meegestuurd. Daarom begint de code met `P2 = 0`.

**Volg de code.** Op de site loop je hieronder van functie naar functie door een vereenvoudigd voorbeeld.

<SpelerSimulatie naam="f7-webserver" />

## 7. Test jezelf

<details><summary>1. Waaruit bestaat een socket?</summary>Een IP-adres en een poortnummer.</details>
<details><summary>2. Welke functies gebruikt een TCP-server wel en een UDP-server niet?</summary>listen() en accept().</details>
<details><summary>3. Wat doet htons() en waarom is het nodig?</summary>Zet een 16-bit getal om van little endian (microcontroller) naar big endian (netwerk).</details>
<details><summary>4. SOCK_STREAM of SOCK_DGRAM: welke stuurt opnieuw bij fouten?</summary>SOCK_STREAM (TCP).</details>
<details><summary>5. Som de lagen op van HTML-data tot kabel.</summary>Data, HTTP, TCP, IP, Ethernet.</details>
<details><summary>6. Wanneer kies je POST in plaats van GET?</summary>Bij veel data of bestanden, of als de data niet in de URL mag staan.</details>
<details><summary>7. Wat is AJAX en welke functie gebruik je ervoor?</summary>Een deel van de pagina updaten zonder te herladen, met fetch().</details>
<details><summary>8. Wat betekenen t, c en . in een cgi-bestand?</summary>t = letterlijke tekst, c = commando dat C-code oproept, . = einde.</details>
<details><summary>9. Waar draait JavaScript, waar draait CGI?</summary>JavaScript in de browser (client), CGI op de server (F7-bord).</details>
<details><summary>10. Hoe weet het bord dat led0 aan moet?</summary>De browser post led0=on, netCGI_ProcessData() parst dat en zet bit 0 van P2.</details>

## Opgelet: slordigheid in de slides

- **Slide 15:** PING staat bij de applicatielaag. PING zelf is een programma, maar het gebruikt **ICMP** uit de netwerklaag, niet TCP of UDP.
