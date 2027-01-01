# Hoofdstuk 1: USB

**Kleurcode in alle schema's:** 🟦 apparaat (device) · 🟩 host / pc · 🟧 hub, bus en pakketten · 🟪 descriptoren · 🟥 opletten / reset

## 1. Het grote plaatje

```mermaid
mindmap
  root((USB))
    Bus
      1 host
      Hubs, boomstructuur
      Max. 127 apparaten
    Elektrisch
      D+ en D-
      Pull-up = snelheid
      J, K en SE0
      NRZI + bit stuffing
    Logisch
      Endpoints IN en OUT
      Frames en SOF
      Pakketten
      Transacties
    Transfers
      Control
      Interrupt
      Isochroon
      Bulk
    Descriptoren
      Device
      Configuration
      Interface
      Endpoint
      String en HID
    Enumeratie
      Reset
      Adres
      Driver
```

**USB = Universal Serial Bus**, beheerd door **USB-IF**. Doel: 1 universele aansluiting in plaats van een wildgroei per fabrikant. Goedkoop, niet fout aan te sluiten, meerdere apparaten tegelijk, snel genoeg voor printers en schijven, en voeding via de kabel (USB 2.0: max. 500 mA bij 5 V).

## 2. Versies

| Versie | Jaar | Naam | Snelheid |
|---|---|---|---|
| 1.0 / 1.1 | 1996 / 1998 | LowSpeed, FullSpeed | 1,5 en 12 Mbit/s |
| **2.0** | 2000 | HighSpeed | 480 Mbit/s |
| **3.0** (= 3.1 Gen 1 = 3.2 Gen 1×1) | 2008 | SuperSpeed | 5 Gbit/s |
| **3.1** (Gen 2) | 2013 | SuperSpeed+ | 10 Gbit/s |
| **3.2** (Gen 2×2) | 2017 | SuperSpeed+ dual-lane | 20 Gbit/s |
| **USB4** | 2019 | | 40 Gbit/s |
| USB4 2.0 | | | 80 Gbit/s |

**USB4** loopt altijd over **USB-C** en **tunnelt** andere protocollen door 1 kabel:

```mermaid
flowchart LR
    A1["USB3"]:::dev --> R1["USB4-router"]:::rad
    A2["DisplayPort"]:::dev --> R1
    A3["PCIe"]:::dev --> R1
    R1 <==>|"USB4-pakketten"| R2["USB4-router"]:::rad
    R2 --> B1["USB3"]:::srv
    R2 --> B2["DisplayPort"]:::srv
    R2 --> B3["PCIe"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**DisplayPort Alternate Mode** = videosignaal rechtstreeks over een USB-C-kabel.

**Thunderbolt 4 versus USB4:** Thunderbolt 4 legt strengere minimumeisen op.

| | Thunderbolt 4 | USB4 |
|---|---|---|
| Minimumsnelheid | 40 Gbit/s | 20 Gbit/s |
| Video (minimum) | twee 4K-schermen | 1 scherm |
| Vermogen voor accessoires | 15 W | 7,5 W |
| Certificering verplicht | ✅ | ❌ |

## 3. Host en bustopologie

- **Eén host** controleert de bus, **geen multimaster**.
- **USB On-The-Go (OTG):** 2 toestellen spreken af wie host wordt, via het **Host Negotiation Protocol**. Point-to-point.

```mermaid
flowchart TB
    H["HOST + root hub<br/>(tier 1)"]:::srv --> D1["Device"]:::dev
    H --> U1["Hub<br/>(tier 2)"]:::rad
    H --> D2["Device"]:::dev
    U1 --> D3["Device"]:::dev
    U1 --> U2["Hub<br/>(tier 3)"]:::rad
    U1 --> D4["Device"]:::dev
    U2 --> D5["Device"]:::dev
    U2 --> D6["Device"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

- **Boomstructuur** van sterren, elk sterpunt is een **hub**
- Een toetsenbord met extra USB-poort bevat intern een hub
- Voordelen: vermogen **per tak** bewaakt, en **verschillende snelheden** kunnen samen
- Limiet: **127 apparaten** per host

**Host controllers:**

| USB | Controller | Onthoud |
|---|---|---|
| 1.1 | **UHCI** (Intel) | veel in **software**, goedkope hardware |
| 1.1 | **OHCI** (Compaq, Microsoft, National) | veel in **hardware**, eenvoudige software |
| 2.0 | **EHCI** | Enhanced, 1 type |
| 3.x | **xHCI** | Extensible, 1 controller voor **alle** snelheden |

## 4. Kabels en pinnen

| Pin | USB 1.0 tot 2.0 (type A/B) | Mini / micro |
|---|---|---|
| 1 | VBUS (5 V) | VBUS (5 V) |
| 2 | D− | D− |
| 3 | D+ | D+ |
| 4 | GND | **ID** (voor OTG) |
| 5 | | GND |

- **ID-pin:** verbonden met GND = A-plug = **host**. Niet verbonden = B-plug = **device**.
- D+ en D− zijn een **twisted pair** (AWG28). Voeding is AWG28 of AWG24. Dikker (lager AWG-nummer) = minder spanningsval.
- **USB 3.0** voegt 2 afgeschermde paren toe: **TX+/TX−** en **RX+/RX−**. D+/D− blijft voor USB 2.0.
- **USB-C** heeft 2× SuperSpeed TX en 2× SuperSpeed RX.

## 5. Elektrische eigenschappen

### Snelheid herkennen met een pull-up

Het **apparaat** trekt met een weerstand van 1,5 kΩ één datalijn naar 3,3 V. De **hub** heeft pull-downs van 15 kΩ op beide lijnen.

```mermaid
flowchart TB
    A{"Welke lijn<br/>is hoog?"} -->|"geen"| N["SE0: niets<br/>aangesloten"]:::bad
    A -->|"D−"| L["<b>LowSpeed</b><br/>1,5 Mbit/s"]:::dev
    A -->|"D+"| F["<b>FullSpeed</b><br/>of HighSpeed?"]:::dev
    F --> C{"Chirp K<br/>tijdens reset?"}
    C -->|nee| FS["FullSpeed<br/>12 Mbit/s"]:::dev
    C -->|ja| HS["<b>HighSpeed</b><br/>480 Mbit/s"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> 💡 Ezelsbruggetje: D**+** = **meer** snelheid (Full/High), D**−** = **minder** snelheid (Low).

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<UsbTekenen />

### Toestanden op de lijn

| Toestand | D+ | D− | Betekenis |
|---|:---:|:---:|---|
| Differentieel **1** | hoog | laag | |
| Differentieel **0** | laag | hoog | |
| **J** (FullSpeed) | hoog | laag | **zelfde als idle** |
| **K** (FullSpeed) | laag | hoog | **tegengestelde van J** |
| **SE0** | laag | laag | niets aangesloten, of **10 ms = reset** |

Bij **LowSpeed** zijn J en K omgekeerd, want daar is D− hoog in rust.

| | Laag | Hoog |
|---|---|---|
| Low/FullSpeed | 0 tot 0,3 V | 2,8 tot 3,6 V |
| HighSpeed | −10 tot 10 mV | 360 tot 440 mV |

### HighSpeed afspreken: de chirp

```mermaid
sequenceDiagram
    participant D as Apparaat
    participant H as Hub / host
    Note over D: Meldt zich als FullSpeed (D+ hoog)
    H->>D: Reset (SE0)
    D->>H: Chirp K: "ik kan HighSpeed"
    H->>D: K J K J K J: "ik ook"
    Note over D: Haalt pull-up weg
    Note over D,H: Verder op HighSpeed
```

Antwoordt de hub niet, dan blijft het apparaat op FullSpeed.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<UsbSnelheid />

### Voeding

1 unit load = **100 mA** (USB 2.0).

| Type | Van de bus | Voorbeeld |
|---|---|---|
| **Low-power** bus-powered | max. 1 unit load (100 mA) | muis |
| **High-power** bus-powered | start met 1, na configuratie max. 5 (500 mA) | externe schijf |
| **Self-powered** | max. 1 unit load, rest uit eigen voeding | printer |

## 6. Codering: NRZI

**Regel:** een **0** = signaal **omkeren** (flank), een **1** = **niets doen**.

| Data | idle | 0 | 1 | 1 | 0 | 1 | 0 | 1 | 0 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Lijn | 🟦 | ⬜ | ⬜ | ⬜ | 🟦 | 🟦 | ⬜ | ⬜ | 🟦 |
| Flank? | | ✅ | | | ✅ | | ✅ | | ✅ |

*(🟦 = hoog, ⬜ = laag)*

**Waarom flanken?** Er is geen aparte kloklijn. De ontvanger haalt de klok **uit de flanken**.

**Bit stuffing:** veel enen na elkaar geven geen flanken. Daarom voegt de zender na **6 enen** een extra **0** toe. De ontvanger haalt die weer weg.

```mermaid
flowchart LR
    A["Data<br/>1111 1111"]:::dev -->|"zender: 0 na zes enen"| B["Op de lijn<br/>111111 <b>0</b> 11"]:::rad -->|"ontvanger: 0 weg"| C["Data<br/>1111 1111"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

<NrziSimulatie />

**Elk pakket op de lijn:** `SYNC` → data → `EOP`

| | Low/FullSpeed | HighSpeed |
|---|---|---|
| **SYNC** (klok gelijkzetten) | 3× KJ + KK | 15× KJ + KK |
| **EOP** (einde) | SE0 (± 2 bits), dan J | bewuste bit stuffing-fout: 8 bits zonder flank |

NRZI geldt **tot en met USB 2.0**. Daarna: **8b/10b** (SuperSpeed) en **128b/132b** (SuperSpeed+).

## 7. Endpoints

Een **endpoint** = een buffer in het apparaat. Communicatie gaat altijd naar *[adres] [endpoint] [richting]*.

```mermaid
flowchart LR
    H["HOST<br/>(master)"]:::srv
    subgraph DEV["USB-apparaat, adres 2"]
        E0I["EP0 IN"]:::rad
        E0O["EP0 OUT"]:::rad
        E1I["EP1 IN"]:::dev
        E1O["EP1 OUT"]:::dev
    end
    E0I -->|"host leest"| H
    H -->|"host schrijft"| E0O
    E1I --> H
    H --> E1O
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

- **IN en OUT bekijk je altijd vanuit de host.** IN = naar de host, OUT = weg van de host.
- **EP0 IN en EP0 OUT** zijn verplicht: controle en status.
- Het apparaat kan de host **niet dwingen** om te lezen. Het zet data klaar en wacht.
- Eén apparaat kan meerdere functies hebben.

## 8. Van transfer tot pakket

**Kernschema: een transfer bestaat uit transacties, een transactie bestaat uit pakketten.**

```mermaid
flowchart TB
    T["TRANSFER<br/>bv. descriptor opvragen"]:::srv --> X1["Transactie"]:::dev
    T --> X2["Transactie"]:::dev
    T --> X3["Transactie"]:::dev
    X2 --> P1["<b>Token</b><br/>wie en wat?"]:::rad
    X2 --> P2["<b>Data</b><br/>de inhoud"]:::rad
    X2 --> P3["<b>Handshake</b><br/>goed ontvangen?"]:::rad
    P1 --> F1["PID 8 | ADDR 7<br/>ENDP 4 | CRC5"]:::neu
    P2 --> F2["PID 8 | DATA<br/>0-1024 bytes | CRC16"]:::neu
    P3 --> F3["PID 8"]:::neu
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

> 💡 7 adresbits = 128 waarden. Adres 0 is voor nieuwe apparaten, dus **127** blijven over.

**PID** (Packet ID) = 4 bits type + dezelfde 4 bits **geïnverteerd** als controle.

| Type | PID's |
|---|---|
| **Token** | OUT, IN, **SOF** (begin frame), **SETUP** |
| **Data** | DATA0, DATA1 (wisselen af), DATA2, MDATA |
| **Handshake** | **ACK** (ok), **NAK** (nu niet, later opnieuw), **STALL** (fout of niet ondersteund), NYET |
| **Special** | PRE, ERR, SPLIT, PING |

### Frames

De host verdeelt de tijd in frames. Elk frame start met een **SOF-pakket**: PID (8) + framenummer (11) + CRC5.

| | Duur |
|---|---|
| Low/FullSpeed | **1 ms** (frame) |
| HighSpeed | **125 µs** (microframe, 8 per ms) |

In 1 frame zitten pakketten van verschillende apparaten. Een limiet per apparaat verdeelt de bandbreedte.

### Richting van de pakketten

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Device
    rect rgba(59,130,246,0.18)
    Note over H,D: IN-transactie: device geeft data
    H->>D: Token IN
    D->>H: Data
    H->>D: Handshake ACK
    end
    rect rgba(34,197,94,0.18)
    Note over H,D: OUT-transactie: host geeft data
    H->>D: Token OUT
    H->>D: Data
    D->>H: Handshake ACK
    end
```

> 💡 Het **token** komt **altijd van de host**. De **handshake** komt altijd van wie de **data ontving**.

## 9. De 4 transfertypes

| | Control | Interrupt | Isochroon | Bulk |
|---|---|---|---|---|
| Voor | instellen, enumeratie | kleine data, snel gemeld | audio, video | grote hoeveelheden |
| Voorbeeld | elk apparaat (EP0) | muis, toetsenbord | webcam, headset | USB-stick, printer |
| Bandbreedte | | periodieke polling | **gegarandeerd** | wat **overblijft** |
| Handshake | ✅ | ✅ | ❌ | ✅ |
| Max. data HighSpeed | 64 bytes | 1024 bytes | 1024 bytes | 512 bytes |

**Welk type kies je?**

```mermaid
flowchart TB
    Q1{"Apparaat<br/>instellen?"} -->|ja| C["Control"]:::srv
    Q1 -->|nee| Q2{"Mag er data<br/>verloren gaan?"}
    Q2 -->|"ja, timing telt"| I["Isochroon"]:::bad
    Q2 -->|nee| Q3{"Klein en<br/>regelmatig?"}
    Q3 -->|ja| N["Interrupt"]:::dev
    Q3 -->|"nee, veel data"| B["Bulk"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

### 9.1 Controltransfer

Altijd gestart door de host, in **3 fasen**: **SETUP → DATA (optioneel) → STATUS**.

Voorbeeld: device descriptor (18 bytes) opvragen, met pakketten van 8 bytes:

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Device
    rect rgba(249,115,22,0.18)
    Note over H,D: 1. SETUP
    H->>D: Token SETUP
    H->>D: DATA0: GET_DESCRIPTOR (8 bytes)
    D->>H: ACK
    end
    rect rgba(59,130,246,0.18)
    Note over H,D: 2. DATA (3 IN-transacties)
    H->>D: Token IN
    D->>H: DATA1: byte 1 tot 8
    H->>D: ACK
    H->>D: Token IN
    D->>H: DATA0: byte 9 tot 16
    H->>D: ACK
    H->>D: Token IN
    D->>H: DATA1: laatste 2 bytes
    H->>D: ACK
    end
    rect rgba(34,197,94,0.18)
    Note over H,D: 3. STATUS (omgekeerde richting)
    H->>D: Token OUT
    H->>D: DATA1: 0 bytes
    D->>H: ACK: alles ok
    end
```

- **STATUS** gaat in de **omgekeerde richting** van DATA, met een leeg datapakket. Was er geen DATA-fase, dan is STATUS een IN.
- **DATA0 en DATA1 wisselen af**, zo merk je een verloren pakket.
- Pakketgrootte EP0: LowSpeed **8**, FullSpeed **8, 16, 32 of 64**, HighSpeed **altijd 64** bytes.

**De 8 bytes van SETUP:**

| Veld | Bytes | Betekenis |
|---|:---:|---|
| `bmRequestType` | 1 | bit 7 = richting (0 = naar device, 1 = naar host), type, ontvanger |
| `bRequest` | 1 | **welke vraag** |
| `wValue` | 2 | parameter, bv. type descriptor |
| `wIndex` | 2 | index, bv. interface of taal |
| `wLength` | 2 | aantal bytes in de DATA-fase |

`wLength`: naar het apparaat = **exact** aantal, naar de host = **maximum** aantal.

**Belangrijkste requests:** `GET_DESCRIPTOR` (0x06), `SET_ADDRESS`, `SET_CONFIGURATION`, `GET_STATUS`, `SET_FEATURE`, `CLEAR_FEATURE`.

### 9.2 Interrupttransfer

> ⚠️ De naam misleidt: het apparaat kan de host **niet onderbreken**. De host **polt** regelmatig. Hoe vaak, staat in de endpoint descriptor (`bInterval`).

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Device (muis)
    H->>D: Token IN: iets nieuws?
    D->>H: NAK: nee
    Note over D: Gebruiker klikt,<br/>data in de buffer
    H->>D: Token IN: iets nieuws?
    D->>H: Data: knop ingedrukt
    H->>D: ACK
```

- Max. payload: LowSpeed 8, FullSpeed 64, HighSpeed 1024 bytes
- **OUT:** de host stuurt token + data, het apparaat antwoordt met ACK (of NAK als het nog niet klaar is)

### 9.3 Isochrone transfer

Token + data, **geen handshake**. Foute data wordt dus **niet opnieuw** verstuurd. Bij audio is een tikje minder erg dan een vertraging.

### 9.4 Bulktransfer

Token + data + handshake. Betrouwbaar, maar **zonder garantie op snelheid**: gebruikt de overgebleven bandbreedte.

Isochroon en bulk zijn **unidirectioneel** (1 richting per endpoint).

## 10. Descriptoren

Met descriptoren vertelt het apparaat aan de host **wat het is en wat het kan**.

```mermaid
flowchart TB
    D["<b>Device</b><br/>VID, PID, USB-versie"]:::key -->|"bNumConfigurations"| C["<b>Configuration</b><br/>voeding: self/bus, max. stroom"]:::key
    C -->|"bNumInterfaces"| I1["<b>Interface 0</b><br/>1 functie"]:::rad
    C --> I2["<b>Interface 1</b><br/>andere functie"]:::rad
    I1 -->|"bNumEndpoints"| E1["<b>Endpoint</b><br/>IN"]:::dev
    I1 --> E2["<b>Endpoint</b><br/>OUT"]:::dev
    I2 --> E3["<b>Endpoint</b><br/>IN"]:::dev
    S["<b>String</b><br/>leesbare tekst"]:::neu -.- D
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

| Descriptor | Type | Verplicht | Belangrijkste inhoud |
|---|:---:|:---:|---|
| **Device** | 01h | ✅ | `bcdUSB`, `idVendor`, `idProduct`, `bDeviceClass`, `bMaxPacketSize0`, `bNumConfigurations` |
| **Configuration** | 02h | ✅ | `bNumInterfaces`, self/bus-powered, `bMaxPower`, `wTotalLength` |
| **String** | 03h | ❌ | tekst in **Unicode**, niet ASCII. String 0 = lijst met talen |
| **Interface** | 04h | ✅ | `bNumEndpoints`, `bInterfaceClass`, `bAlternateSetting` |
| **Endpoint** | 05h | als er meer is dan EP0 | adres + richting, transfertype, `wMaxPacketSize`, `bInterval` |

- Er is **maar 1 configuratie** tegelijk actief, wel **meerdere interfaces**.
- **EP0 heeft geen endpoint descriptor.**
- `bMaxPower` staat in stappen van **2 mA** (USB 2.0): waarde 50 = 100 mA.
- `bEndpointAddress`: bit 7 = richting (1 = IN), bits 3..0 = nummer. Voorbeeld: `0x81` = **EP1 IN**.
- `bAlternateSetting`: zelfde interface met andere endpoints, bv. interrupt of bulk.
- `bDeviceClass` = 0: elke interface zegt zelf zijn klasse.

**Klassen:**

| | **HID** (03h) | **CDC** (02h / 0Ah) |
|---|---|---|
| Voluit | Human Interface Device | Communication Device Class |
| Voor | muis, toetsenbord, joystick | seriële communicatie |
| Voordeel | compact, uitbreidbaar, zelfbeschrijvend | standaarddriver, **virtuele COM-poort** |
| Nadeel | | weinig mogelijkheden, bv. geen interrupt OUT |

Andere: 01h audio, 07h printer, 08h mass storage, 09h hub, 0Eh video, FFh vendor-specific.

### HID-descriptoren

```mermaid
flowchart TB
    D["Device"]:::key --> C["Configuration"]:::key --> I["Interface"]:::rad
    I --> E["Endpoint"]:::dev
    I --> H["<b>HID</b><br/>hoeveel en welke<br/>descriptoren volgen"]:::srv
    H --> R["<b>Report</b> (verplicht)<br/>hoe ziet de data eruit?"]:::srv
    H --> P["<b>Physical</b> (optioneel)<br/>welk lichaamsdeel?"]:::neu
    R --> CO["Collection<br/>bv. muis"]:::neu
    CO --> K1["Control<br/>bv. knop"]:::neu
    CO --> K2["Control<br/>bv. X-as"]:::neu
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

HID gebruikt **EP0** en **interrupt-endpoints**, geen andere.

**Report descriptor lezen** (voorbeeld uit de slides: 2 bytes input):

| Item | Betekenis |
|---|---|
| Usage Page / Usage | waarvoor dient het? |
| Collection … End Collection | begin en einde van een groep |
| Logical Minimum 0 / Maximum 255 | bereik van de waarde |
| Report Size 8 | 8 bits per waarde |
| Report Count 2 | 2 waarden |
| Input / Output / Feature | naar host / naar apparaat / instelling |

**Reports doorsturen** kan via interrupt IN en OUT, of via EP0 met `Get_Report` en `Set_Report`.

## 11. Plug-and-play en enumeratie

**Enumeratie** = alles wat gebeurt tussen insteken en gebruiken. Het apparaat krijgt een adres en de host laadt de driver op basis van **VID** (Vendor ID) en **PID** (Product ID). Een VID koop je bij USB-IF. Sommige fabrikanten verkopen PID's onder hun eigen VID, zoals Microchip (0x04D8).

**Deel 1: detecteren en resetten**

```mermaid
sequenceDiagram
    participant D as Apparaat
    participant U as Hub
    participant H as Host
    rect rgba(249,115,22,0.18)
    Note over D,H: A. DETECTEREN
    D->>U: 1. Ingestoken (max. 100 mA)
    Note over U: 2. Ziet D+ of D-<br/>hoog worden
    U->>H: 3. Interrupt: nieuw apparaat
    H->>U: Get Port Status
    U->>H: 4. LowSpeed of FullSpeed
    end
    rect rgba(239,68,68,0.18)
    Note over D,H: B. RESETTEN
    H->>U: 5. Set Port Feature: reset
    U->>D: D+ en D- laag, min. 10 ms
    D->>U: 6. Chirp K als<br/>HighSpeed kan
    H->>U: 7. Reset klaar? (Get Port Status)
    Note over D: Adres is nu 0
    end
```

**Deel 2: leren kennen en gebruiken**

```mermaid
sequenceDiagram
    participant D as Apparaat
    participant H as Host
    rect rgba(59,130,246,0.18)
    Note over D,H: C. LEREN KENNEN
    H->>D: 8. Get Descriptor: eerste 8 bytes
    D->>H: Max. pakketgrootte van EP0
    H->>D: 9. Set Address: uniek adres
    H->>D: 10. Get Descriptor: alles
    D->>H: Device, configuration, interface, ...
    end
    rect rgba(34,197,94,0.18)
    Note over D,H: D. GEBRUIKEN
    Note over H: 11. Driver zoeken (klasse of VID/PID)
    H->>D: 12. Set Configuration
    Note over D: Klaar voor gebruik
    end
```

**De toestanden van het apparaat:**

```mermaid
flowchart LR
    P["Powered<br/>max. 100 mA"]:::rad -->|"reset"| D["Default<br/>adres 0"]:::bad -->|"Set<br/>Address"| A["Address<br/>eigen adres"]:::dev -->|"Set Configuration"| C["Configured<br/>klaar"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> 💡 **Waarom eerst maar 8 bytes (stap 8)?** De host kent de pakketgrootte van EP0 nog niet, maar 8 bytes lukt altijd. `bMaxPacketSize0` is precies het **8e byte** van de device descriptor.

Windows reset het apparaat na stap 8 vaak nog eens. Dat moet niet volgens de specificatie.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<SpelerSimulatie naam="usb-enumeratie" />

## 12. Test jezelf

<details><summary>1. Welke datalijn is hoog in rust bij een LowSpeed-apparaat?</summary>D−, door de pull-up van 1,5 kΩ in het apparaat.</details>
<details><summary>2. Wat zijn de twee betekenissen van SE0?</summary>Er is niets aangesloten, of (10 ms lang) een reset.</details>
<details><summary>3. Waarom is bit stuffing nodig?</summary>Een 1 geeft in NRZI geen flank. Na 6 enen wordt een 0 toegevoegd, zodat de ontvanger zijn klok kan blijven synchroniseren.</details>
<details><summary>4. Een muis stuurt data naar de pc. IN of OUT?</summary>IN, want je kijkt altijd vanuit de host.</details>
<details><summary>5. Zet in volgorde van groot naar klein: pakket, transfer, transactie.</summary>Transfer, transactie, pakket.</details>
<details><summary>6. Welk transfertype heeft geen handshake, en waarom is dat ok?</summary>Isochroon. Bij audio en video is op tijd zijn belangrijker dan elk foutje herstellen.</details>
<details><summary>7. Wat zijn de 3 fasen van een controltransfer?</summary>SETUP, DATA (optioneel) en STATUS (in de omgekeerde richting van DATA).</details>
<details><summary>8. Hoeveel IN-transacties zijn nodig voor 18 bytes met pakketten van 8 bytes?</summary>3: 8 + 8 + 2 bytes.</details>
<details><summary>9. Geef de hiërarchie van de descriptoren.</summary>Device, configuration, interface, endpoint. String staat er los van.</details>
<details><summary>10. Welk adres heeft een apparaat net na de reset, en hoe krijgt het een eigen adres?</summary>Adres 0. De host stuurt daarna Set Address.</details>
<details><summary>11. Waarom kan een apparaat met een interrupt-endpoint de host niet onderbreken?</summary>De host is de enige master en polt zelf. Het apparaat kan enkel antwoorden met data of NAK.</details>
<details><summary>12. Wat betekent endpointadres 0x82?</summary>EP2 IN: bit 7 = 1 (IN), nummer 2.</details>

## Opgelet: fouten in de slides

- **Slide 35:** "8, 16, 32 of 64 bytes voor HighSpeed" geldt voor **FullSpeed**. Bij HighSpeed is EP0 altijd 64 bytes.
- **Slide 42:** "laatste 4 bytes + padding" klopt niet. Een device descriptor is **18 bytes**: 8 + 8 + 2, dus 3 IN-transacties, en USB vult niet op. De meting op slide 39 toont dat ook.
- **Slide 44:** "D -> F" moet **D -> H** zijn (een NAK). Bij OUT zonder pending data stuurt de host gewoon **niets**. Een NAK komt pas als het apparaat niet klaar is.
- **Slide 30:** het heet **NAK**, niet NACK (zie de tabel op slide 26).
- **Slide 23:** de host controller staat bij de USB-apparaten, maar hoort bij de **host**.
- **Slide 17:** de pull-up op D+ geldt voor HighSpeed enkel **bij het aansluiten**. Na de chirp haalt het apparaat hem weg (slide 74).
- **Slide 52 en 60:** deze tabellen komen uit de USB 3-specificatie. Daar is `bMaxPacketSize0` een macht van 2. Bij USB 2.0 is het gewoon het **aantal bytes** (slide 53: 0x08 = 8 bytes).
