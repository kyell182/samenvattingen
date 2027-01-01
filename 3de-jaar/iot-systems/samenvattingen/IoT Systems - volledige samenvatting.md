# IoT Systems: volledige samenvatting

**Inhoud**

- [Hoofdstuk 1: USB](#hoofdstuk-1-usb)
- [Hoofdstuk 2: Bluetooth](#hoofdstuk-2-bluetooth)
- [Hoofdstuk 3: LoRaWAN](#hoofdstuk-3-lorawan)
- [Hoofdstuk 4: Socket, HTTP en HTML](#hoofdstuk-4-socket-http-en-html)

---

## Hoofdstuk 1: USB

**Kleurcode in alle schema's:** 🟦 apparaat (device) · 🟩 host / pc · 🟧 hub, bus en pakketten · 🟪 descriptoren · 🟥 opletten / reset

### 1. Het grote plaatje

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

### 2. Versies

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

### 3. Host en bustopologie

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

### 4. Kabels en pinnen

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

### 5. Elektrische eigenschappen

#### Snelheid herkennen met een pull-up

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

#### Toestanden op de lijn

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

#### HighSpeed afspreken: de chirp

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

#### Voeding

1 unit load = **100 mA** (USB 2.0).

| Type | Van de bus | Voorbeeld |
|---|---|---|
| **Low-power** bus-powered | max. 1 unit load (100 mA) | muis |
| **High-power** bus-powered | start met 1, na configuratie max. 5 (500 mA) | externe schijf |
| **Self-powered** | max. 1 unit load, rest uit eigen voeding | printer |

### 6. Codering: NRZI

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

### 7. Endpoints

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

### 8. Van transfer tot pakket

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

#### Frames

De host verdeelt de tijd in frames. Elk frame start met een **SOF-pakket**: PID (8) + framenummer (11) + CRC5.

| | Duur |
|---|---|
| Low/FullSpeed | **1 ms** (frame) |
| HighSpeed | **125 µs** (microframe, 8 per ms) |

In 1 frame zitten pakketten van verschillende apparaten. Een limiet per apparaat verdeelt de bandbreedte.

#### Richting van de pakketten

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

### 9. De 4 transfertypes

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

#### 9.1 Controltransfer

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

#### 9.2 Interrupttransfer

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

#### 9.3 Isochrone transfer

Token + data, **geen handshake**. Foute data wordt dus **niet opnieuw** verstuurd. Bij audio is een tikje minder erg dan een vertraging.

#### 9.4 Bulktransfer

Token + data + handshake. Betrouwbaar, maar **zonder garantie op snelheid**: gebruikt de overgebleven bandbreedte.

Isochroon en bulk zijn **unidirectioneel** (1 richting per endpoint).

### 10. Descriptoren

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

#### HID-descriptoren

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

### 11. Plug-and-play en enumeratie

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

### 12. Test jezelf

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

---

## Hoofdstuk 2: Bluetooth

**Kleurcode in alle schema's:** 🟦 toestel / client · 🟩 host / server / applicatie · 🟧 radio / controller / netwerk · 🟪 beveiliging en sleutels · 🟥 opletten / beperking

### 1. Het grote plaatje

```mermaid
mindmap
  root((Bluetooth))
    Soorten
      Classic BR/EDR
      BLE
      Dual-mode
    Topologie
      Broadcast
      Connectie
    Profielen
      GAP: vinden en verbinden
      GATT: data uitwisselen
    Stack
      Controller
        PHY
        Link Layer
      HCI
      Host
        L2CAP
        ATT en SMP
        GAP en GATT
    Beveiliging
      Pairing
      Bonding
      Sleutels
```

**Naam:** Harald Blåtand ("Blauwtand") verenigde Denemarken en Noorwegen. Bluetooth verenigt toestellen van alle fabrikanten. Het logo is ᚼ (H) + ᛒ (B).

**Toepassingen:** earbuds, handsfree in de auto, smartwatch, hartslagmeter, e-bike, Philips Hue, beacons voor navigatie in gebouwen, contacttracing.

### 2. Zendvermogen: classes en dBm

| Class | Vermogen (mW) | dBm |
|---|---|---|
| **1** | 10 tot 100 | +10 tot +20 |
| **1.5** | 2,5 tot 10 | +4 tot +10 |
| **2** | 1 tot 2,5 | 0 tot +4 |
| **3** | 0,01 tot 1 | −20 tot 0 |

Lager classnummer = sterker = verder bereik.

**De vragen van op de slide:**

- mW naar dBm: `dBm = 10 · log10(mW)`
- dBm naar mW: `mW = 10^(dBm / 10)`
- **0 dBm = 1 mW**. Voorbeeld: 20 dBm = 10² = 100 mW.
- **dBu** is geen vermogen maar een **spanning**, met als referentie 0,775 V (de spanning die 1 mW levert in 600 Ω).

> 💡 Vuistregel: +3 dB is ongeveer ×2, +10 dB is ×10.

### 3. Classic versus BLE

| | Classic (BR/EDR) | BLE (vanaf 4.0) |
|---|---|---|
| Verbruik | hoog, te veel voor een knoopcel | heel laag |
| Datarate | hoog | PHY 1 Mbit/s, nuttig max. ± 0,125 Mbit/s |
| Gedrag | netwerkgeoriënteerd | meestal IDLE, slaapt 7,5 ms tot 4 s |

**Wie kan met wie praten?**

```mermaid
flowchart LR
    C["Classic<br/>BR/EDR"]:::rad
    D["Dual-mode<br/>Smart Ready<br/>BR/EDR + LE"]:::srv
    B["Single-mode<br/>Smart<br/>enkel BLE"]:::dev
    C <-->|"ja"| D
    D <-->|"ja"| B
    C x--x|"nee"| B
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**Verschil in stack:**

| Classic | Dual-mode | BLE |
|---|---|---|
| SPP | SPP + GAP + GATT | GAP + GATT |
| RFCOMM | RFCOMM + SMP + ATT | SMP + ATT |
| L2CAP | L2CAP | L2CAP |
| Link Manager | Link Manager + Link Layer | Link Layer |
| BR/EDR PHY | BR/EDR + LE PHY | LE PHY |

### 4. Opdeling: applicatie, host, controller

- **Applicatie:** (UI-)code die met de stack praat
- **Host:** bovenste lagen (profielen, security)
- **Controller:** onderste lagen (harde realtime-eisen, radio)

```mermaid
flowchart TB
    subgraph S3["3. Dual IC met connectivity device"]
        direction TB
        subgraph M3["IC 1: hoofd-CPU"]
        direction TB
            A3["Applicatie"]:::dev
        end
        subgraph K3["IC 2"]
        direction TB
            H3["Host"]:::srv --- C3["Controller"]:::rad
        end
        M3 <==>|"eigen protocol"| K3
    end
    subgraph S2["2. Dual IC over HCI"]
        direction TB
        subgraph M2["IC 1: hoofd-CPU"]
        direction TB
            A2["Applicatie"]:::dev --- H2["Host"]:::srv
        end
        subgraph K2["IC 2"]
        direction TB
            C2["Controller"]:::rad
        end
        M2 <==>|"HCI via UART/USB"| K2
    end
    subgraph S1["1. SoC: alles in 1 IC"]
        direction TB
        A1["Applicatie"]:::dev --- H1["Host"]:::srv --- C1["Controller"]:::rad
    end
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

> 💡 Onthoud: de vraag is telkens **waar je knipt**. Tussen host en controller = HCI. Tussen applicatie en host = eigen protocol.

### 5. Topologie: broadcast of connectie

```mermaid
flowchart LR
    subgraph CN["Connectie: 2 richtingen"]
        C["Central<br/>(master)"]:::srv <--> P1["Peripheral<br/>(slave)"]:::dev
        C <--> P2["Peripheral<br/>(slave)"]:::dev
        C <--> P3["Peripheral<br/>(slave)"]:::dev
    end
    subgraph BC["Broadcast: 1 richting"]
        B["Broadcaster"]:::rad --> O1["Observer"]:::dev
        B --> O2["Observer"]:::dev
        B --> O3["Observer"]:::dev
    end
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

| | Broadcast | Connectie |
|---|---|---|
| Naar meerdere toestellen tegelijk | **ja, de enige manier** | nee, telkens tussen 2 toestellen |
| Richting | 1 | 2, private data |
| Hoeveel data | 31 bytes, met scan response 62 bytes | meer pakketten |
| Structuur | vrij | GATT: services en karakteristieken |
| Rollen | broadcaster, observer | central, peripheral |

- **Central:** scant, legt de connectie en **bepaalt de timing**.
- **Peripheral:** zendt connecteerbare advertising uit, aanvaardt de connectie en **volgt de timing**.
- Vanaf **4.1** mag een toestel rollen combineren.

### 6. Profielen versus protocollen

- **Protocol** = bouwsteen in elk toestel: *hoe* pakketten opgebouwd, verstuurd en ontvangen worden.
- **Profiel** = afspraak over *gebruik*: welke functies of welke data.

```mermaid
flowchart TB
    P["Profielen"]:::neu --> G["Generic<br/>elk toestel"]:::srv
    P --> U["Use-case-specific"]:::dev
    G --> GAP["GAP<br/>vinden, verbinden"]:::srv
    G --> GATT["GATT<br/>data uitwisselen"]:::srv
    U --> SIG["Van de SIG<br/>Glucose, Thermometer,<br/>Cycling, HID"]:::dev
    U --> V["Vendor-specific<br/>zelfgemaakt: knop, LED"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="ble-verbinding" />

### 7. De BLE-protocolstack

**Dit schema moet je uit het hoofd kunnen tekenen.**

```mermaid
flowchart TB
    APP["Applicatie"]:::dev
    subgraph HOST["HOST"]
        direction TB
        GAP["GAP<br/>vinden + verbinden"]:::srv
        GATT["GATT<br/>data in services"]:::srv
        SMP["SMP<br/>sleutels"]:::key
        ATT["ATT<br/>client/server, attributen"]:::srv
        L2["L2CAP<br/>multiplexen + fragmenteren"]:::srv
    end
    HCI{{"HCI: grens tussen host en controller"}}:::neu
    subgraph CTRL["CONTROLLER"]
        direction TB
        LL["Link Layer<br/>pakketten, rollen, adressen, realtime"]:::rad
        PHY["PHY<br/>2,4 GHz, 40 kanalen, GFSK"]:::rad
    end
    APP --- HOST
    GAP --- SMP
    GATT --- ATT
    SMP --- L2
    ATT --- L2
    LL --- PHY
    HOST --- HCI --- CTRL
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

#### 7.1 Physical layer (PHY)

- **2,4 GHz ISM-band** (2400 tot 2483,5 MHz) met daarin **40 kanalen** (2402 tot 2480 MHz, telkens 2 MHz verder)
- Kanaal **37, 38, 39** = **advertising**, kanaal **0 tot 36** = **data**
- Modulatie: **GFSK**, op **1 Mbit/s** bij Bluetooth 4.x (vanaf 5.0 zijn er ook andere snelheden)

```mermaid
flowchart LR
    K37["<b>37</b><br/>2402 MHz"]:::bad --- D1["data 0 tot 10"]:::rad --- K38["<b>38</b><br/>2426 MHz"]:::bad --- D2["data 11 tot 36"]:::rad --- K39["<b>39</b><br/>2480 MHz"]:::bad
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

*(rood = advertising, oranje = data)*

**Frequency hopping:** elk connection event springt naar een ander kanaal, zodat er minder storing is (wifi zit ook op 2,4 GHz).

`kanaal = (huidig kanaal + hop) mod 37`

> 💡 Voorbeeld met hop = 7: van 10 naar 17. Van 35 naar 42 mod 37 = **5**. Mod **37**, omdat er 37 datakanalen zijn. De hopwaarde wordt afgesproken bij het connecteren.

#### 7.2 Link Layer

Enige laag met **harde realtime-eisen**, daarom afgeschermd door de HCI. Deels software, deels hardware. In hardware: preamble/framing, CRC, data whitening, random getallen, AES-encryptie.

**De 4 rollen:**

```mermaid
stateDiagram-v2
    direction LR
    state "Zonder connectie" as Z {
        Advertiser
        Scanner
    }
    state "Met connectie" as M {
        Slave
        Master
    }
    Advertiser --> Slave: aanvaardt connectie
    Scanner --> Master: start connectie
```

**Bluetooth device address** (6 bytes = 48 bit, zoals een MAC-adres):

- **Public:** vast, geregistreerd bij IEEE, verandert nooit
- **Random:** voorgeprogrammeerd of dynamisch gemaakt, goed voor privacy

**2 soorten pakketten:**

| | Advertising | Data |
|---|---|---|
| Payload | tot **31 bytes** | tot **27 bytes** (tot 20 bytes user data) |
| Richting | blind uitgezonden | master ↔ slave |
| Interval | 20 ms tot 10,24 s | connectie-interval |
| Kanalen | max. 3 (37, 38, 39) | 0 tot 36 |

> ⚠️ Scanner en advertiser zijn **niet gesynchroniseerd**. De scanner ontvangt pas iets als zijn scan window **overlapt** met een advertising pakket op **hetzelfde kanaal**. Korter interval = sneller gevonden, maar meer verbruik.

**Passive versus active scanning:**

```mermaid
sequenceDiagram
    participant A as Advertiser
    participant S as Scanner
    rect rgba(100,116,139,0.18)
    Note over A,S: Passive: advertiser weet niet of iemand luistert
    A->>S: Advertising data (31 bytes)
    A->>S: Advertising data (31 bytes)
    end
    rect rgba(59,130,246,0.18)
    Note over A,S: Active: extra info opvragen
    A->>S: Advertising data (31 bytes)
    S->>A: Scan Request
    A->>S: Scan Response (nog eens 31 bytes)
    Note over A,S: Samen 62 bytes
    end
```

**Types advertising pakketten:**

| Type | Connectable | Scannable | Directed |
|---|:---:|:---:|:---:|
| `ADV_IND` | ✅ | ✅ | ❌ |
| `ADV_DIRECT_IND` | ✅ | ❌ | ✅ |
| `ADV_NONCONN_IND` | ❌ | ❌ | ❌ |
| `ADV_SCAN_IND` | ❌ | ✅ | ❌ |

- **Connectable:** scanner mag een connectie starten
- **Scannable:** scanner mag een Scan Request sturen
- **Directed:** gericht aan 1 scanner, bevat zijn adres en **geen user data**

**Welk type kies je?**

```mermaid
flowchart TB
    Q1{"Connectie<br/>toegelaten?"} -->|ja| Q2{"Voor 1 bepaald<br/>toestel?"}
    Q1 -->|nee| Q3{"Extra info via<br/>Scan Response?"}
    Q2 -->|nee| T1["ADV_IND"]:::srv
    Q2 -->|ja| T2["ADV_DIRECT_IND"]:::srv
    Q3 -->|ja| T3["ADV_SCAN_IND"]:::rad
    Q3 -->|nee| T4["ADV_NONCONN_IND"]:::rad
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**Connection event** = reeks uitwisselingen tussen master en slave. Dit herhaalt zich elk **connectie-interval**. Ertussen staat de radio **idle**, en dat spaart energie.

```mermaid
sequenceDiagram
    participant M as Master
    participant S as Slave
    rect rgba(249,115,22,0.18)
    Note over M,S: Connection event 1
    M->>S: data
    S->>M: data
    end
    Note over M,S: Radio idle
    rect rgba(249,115,22,0.18)
    Note over M,S: Event 2: meer data
    M->>S: data
    S->>M: data
    M->>S: data
    S->>M: data
    end
    Note over M,S: Radio idle
```

#### 7.3 HCI (Host Controller Interface)

Standaardprotocol om host en controller te **scheiden**, over een seriële verbinding (**UART, USB of SPI**).

Bij de **ST BlueNRG-MS** ligt de knip hoger: daar praat de applicatieprocessor via **ACI** (Application Command Interface) over SPI met de chip. Host én controller zitten dus in de BlueNRG-MS.

#### 7.4 L2CAP

1. **Multiplexer:** pakt ATT en SMP in en stuurt ze door (en omgekeerd)
2. **Fragmentatie en recombinatie:** grote pakketten in stukken van 27 bytes knippen, bij de ontvanger weer samenvoegen (vergelijkbaar met TCP)

**Waar blijven de bytes?**

```mermaid
flowchart LR
    A["Link Layer payload<br/><b>27 bytes</b>"]:::rad -->|"min 4 bytes<br/>L2CAP-header"| B["Voor ATT<br/><b>23 bytes</b>"]:::srv -->|"min 3 bytes<br/>ATT-header"| C["User data<br/><b>20 bytes</b>"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

Vanaf 4.1 kan een applicatie ook een eigen datakanaal openen, zonder ATT, voor een hogere datarate.

#### 7.5 ATT (Attribute Protocol)

- **Stateless client/server.** De client vraagt, de server levert.
- Client/server staat **los van** master/slave.
- Strikt in volgorde: **eerst antwoord, dan pas een nieuwe request**.
- Operaties: Error Response, MTU-configuratie, Find, Read, Write, Queued Writes, Server Initiated (push)

**Eén attribuut = 4 dingen:**

| Handle | UUID | Permissies | Waarde |
|---|---|---|---|
| 16-bit "adres" | wat is het? | lezen / schrijven? | de data zelf |

```mermaid
sequenceDiagram
    participant C as Client (bv. smartphone)
    participant S as Server (bv. sensor)
    C->>S: Read Request (handle)
    S->>C: Read Response (waarde)
    C->>S: Write Request (handle, waarde)
    S->>C: Write Response
    S-->>C: Notify: server pusht zelf
```

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="ble-gatt" />

#### 7.6 SM (Security Manager)

| Procedure | Wat gebeurt er? | Sleutel bewaard? |
|---|---|---|
| **Pairing** | tijdelijke sleutel **STK** maken, link versleutelen | ❌ |
| **Bonding** | na pairing: **permanente** sleutels uitwisselen | ✅ aan beide kanten |
| **Encryption re-establishment** | bewaarde sleutels hergebruiken | was al bewaard |

```mermaid
sequenceDiagram
    participant M as Master
    participant S as Slave
    rect rgba(168,85,247,0.18)
    Note over M,S: PAIRING
    S-->>M: Security Request (optioneel)
    M->>S: Fase 1: features uitwisselen (bonding? IO?)
    S->>M: Fase 1: features uitwisselen
    Note over M,S: Fase 2: STK genereren
    M->>S: Versleutelde link met STK
    end
    rect rgba(34,197,94,0.18)
    Note over M,S: BONDING = pairing + fase 3
    M->>S: Fase 3: permanente sleutels verdelen
    S->>M: Fase 3: permanente sleutels verdelen
    end
```

**Hoe kom je tot een STK?**

| Methode | Hoe? | Veilig tegen MITM? |
|---|---|:---:|
| **Just Works** | geen controle door de gebruiker. Beide kanten **berekenen** de STK uit pakketten in plain tekst, dus een afluisteraar kan dat ook | ❌ |
| **Passkey Display** | code van 6 cijfers overtypen | ✅ |
| **Out Of Band (OOB)** | extra data via bv. NFC | ✅ |

**3 diensten, 3 sleutels:**

```mermaid
flowchart LR
    E["Encryption"]:::neu --> K1["LTK<br/>Long Term Key"]:::key --> R1["Data onleesbaar<br/>voor anderen"]:::srv
    P["Privacy"]:::neu --> K2["IRK<br/>Identity Resolving Key"]:::key --> R2["Echt adres verborgen,<br/>enkel bonded toestellen<br/>kunnen het herleiden"]:::srv
    S["Signing"]:::neu --> K3["CSRK<br/>Connection Signature<br/>Resolving Key"]:::key --> R3["Data leesbaar, maar<br/>handtekening bewijst<br/>afzender + niet gewijzigd"]:::srv
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

#### 7.7 GAP (Generic Access Profile)

De hoeksteen: **hoe toestellen elkaar vinden, broadcasten en verbinden**. GAP legt rollen, modes, procedures, security modes en extra dataformaten vast.

> 💡 **Mode** = toestand waarin een toestel zich zet ("ik ben zichtbaar"). **Procedure** = actie van het andere toestel ("ik ga zoeken"). Ze horen per paar samen.

```mermaid
flowchart LR
    subgraph MO["MODE"]
        A1["Broadcast<br/>(broadcaster)"]:::rad
        A2["Limited discoverable<br/>(peripheral)"]:::dev
        A3["General discoverable<br/>(peripheral)"]:::dev
        A4["Any connectable<br/>(peripheral)"]:::dev
    end
    subgraph PR["PROCEDURE"]
        B1["Observation<br/>(observer)"]:::srv
        B2["Limited discovery<br/>(central)"]:::srv
        B3["General discovery<br/>(central)"]:::srv
        B4["Any connection<br/>establishment (central)"]:::srv
    end
    B1 --> A1
    B2 --> A2
    B3 --> A2
    B3 --> A3
    B4 --> A4
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

General discovery vindt dus **allebei**, limited discovery enkel **limited**.

- Modes zonder tegenprocedure: **non-discoverable** (peripheral) en **non-connectable** (peripheral, broadcaster, observer)
- Procedures zonder bijhorende mode, voor peripheral én central: name discovery, connection parameter update, terminate connection

#### 7.8 GATT (Generic Attribute Profile)

Bovenste laag, gebouwd **op ATT**. Ordent data in een **hiërarchie**:

```mermaid
flowchart TB
    G["GATT-server"]:::srv --> S1["Service: Health Thermometer"]:::rad
    G --> S2["Service: eigen LED-service"]:::rad
    S1 --> C1["Karakteristiek:<br/>temperatuur = 21,5"]:::dev
    S2 --> C2["Karakteristiek:<br/>LED = aan"]:::dev
    S2 --> C3["Karakteristiek:<br/>knop = los"]:::dev
    C1 --> D1["Descriptor<br/>(metadata: eenheid °C)"]:::neu
    C2 --> D2["Descriptor"]:::neu
    C3 --> D3["Descriptor"]:::neu
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

> 💡 Vergelijk: server = kast, service = lade, karakteristiek = map met de data, descriptor = het etiket op de map.

**GAP of GATT?** GAP = *elkaar vinden en verbinden*. GATT = *data uitwisselen eens je verbonden bent*.

### 8. Praktijk: BLE op de STM32F746G (extra info)

```mermaid
flowchart LR
    F7["STM32F746G<br/>Discovery<br/>(applicatie)"]:::dev <==>|"SPI2 + IRQ"| BL["X-NUCLEO-IDB05A1<br/>(BlueNRG-MS)"]:::rad
    BL <-.->|"BLE"| PH["Smartphone<br/>ST BLE Toolbox / Sensor"]:::srv
    BL <-.->|"BLE"| WF["Windows Forms App<br/>of browser"]:::srv
    F7 <-->|"USART1<br/>115200 baud"| PC["PuTTY /<br/>BlueNRG GUI"]:::neu
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

| Pin | Functie | Pin | Functie |
|---|---|---|---|
| PA0 | EXTI0 (IRQ van BLE) | PI3 | RST |
| PI1 | SPI2_SCK | PF10 | CSN |
| PB14 | SPI2_MISO | PA9 / PB7 | USART1 TX / RX |
| PB15 | SPI2_MOSI | PI11 | blauwe knop (EXTI11) |

> ⚠️ SPI2_SCK kan niet op PB4, dus **jumperkabel van PB4 naar PI1**. De ethernetplug zit in de weg, dus eerst een Nucleo Extension Shield ertussen.

**CubeMX-stappen:** board kiezen zonder default initialisatie → pinnen → USART1 (115200) → SPI2 full duplex master → interrupts EXTI0 en EXTI15_10 aan → X-CUBE-BLE1 toevoegen en instellen → toolchain MDK-ARM v5 → Generate Code.

**Eigen LED-service: wat gebeurt er als je in de app schrijft?**

```mermaid
sequenceDiagram
    participant A as App<br/>(client)
    participant B as BlueNRG<br/>(server)
    participant U as user_notify()<br/>sensor.c
    participant G as Attribute_<br/>Modified_CB()<br/>gatt_db.c
    A->>B: Write op LED-karakteristiek
    B->>U: EVT_BLUE_GATT_<br/>ATTRIBUTE_MODIFIED
    U->>G: handle, lengte, data
    Note over G: handle ==<br/>ledButtonCharHandle<br/>+ 1 ?
    G->>G: BSP_LED_Toggle(LED2)
```

- `Add_LED_Service()` staat in `gatt_db.c`, met het prototype in `gatt_db.h`, en wordt opgeroepen in de app-code.
- **Waarom + 1?** De handle zelf wijst naar de declaratie van de karakteristiek, de volgende handle naar de **waarde**.
- **BlueNRG GUI** (met VirtualCOMPort-voorbeeld op het bord): commando's testen, firmware updaten, Eddystone-beacon, GATT-server, advertising.
- **Windows Forms App:** scan → connect → list services → list characteristics → notify of write.

### 9. Test jezelf

<details><summary>1. Hoeveel mW is 10 dBm? En −20 dBm?</summary>10 mW en 0,01 mW.</details>
<details><summary>2. Waarom is het in de hopformule mod 37 en niet mod 40?</summary>Er zijn maar 37 datakanalen (0 tot 36). De andere 3 zijn voor advertising.</details>
<details><summary>3. Hoe krijg je 62 bytes binnen zonder connectie?</summary>Active scanning: 31 bytes advertising + 31 bytes Scan Response.</details>
<details><summary>4. Verklaar de weg van 27 naar 20 bytes.</summary>27 − 4 (L2CAP-header) = 23, − 3 (ATT-header) = 20 bytes user data.</details>
<details><summary>5. Wat is het verschil tussen pairing en bonding?</summary>Pairing maakt een tijdelijke STK die niet bewaard wordt. Bonding wisselt daarna permanente sleutels uit die beide kanten bewaren.</details>
<details><summary>6. Welke sleutel hoort bij privacy, encryption en signing?</summary>IRK, LTK en CSRK.</details>
<details><summary>7. Een sensor is slave. Kan hij toch server zijn?</summary>Ja. Client/server (ATT) staat los van master/slave (Link Layer).</details>
<details><summary>8. Beacon zonder connectie en zonder extra info: welk advertising type?</summary>ADV_NONCONN_IND.</details>
<details><summary>9. Teken de BLE-stack van onder naar boven.</summary>PHY, Link Layer, (HCI), L2CAP, ATT + SMP, GATT + GAP, applicatie.</details>
<details><summary>10. Welke pairingmethode is kwetsbaar voor MITM, en waarom?</summary>Just Works: de STK wordt berekend uit pakketten in plain tekst, zonder controle via een code of een ander kanaal. Een aanvaller kan de STK dus ook berekenen.</details>

---

## Hoofdstuk 3: LoRaWAN

**Kleurcode in alle schema's:** 🟦 toestel / end device · 🟩 server / applicatie · 🟧 radio / gateway / netwerk · 🟪 beveiliging en sleutels · 🟥 opletten / beperking

### 1. Het grote plaatje

```mermaid
mindmap
  root((LoRaWAN))
    Waarom
      Extreem weinig verbruik
      Kleine data, sporadisch
      Groot bereik
      Lage kost
    Radio
      LoRa = CSS
      SF7 tot SF12
      ADR
    Netwerk
      End device
      Gateway
      Netwerkserver
      Applicatieserver
    Klassen
      A
      B
      C
    Veiligheid
      NwkSKey
      AppSKey
      AppKey
      ABP of OTAA
    Regels
      Duty cycle EU
      Dwell time US
```

**Typische toepassingen:** slimme vuilnisbak, parkeerplaats vrij/bezet, luchtkwaliteit, lekdetectie, bodemsensor.

### 2. Vergelijking draadloze technologieën

| | Bereik | Verbruik | Kost |
|---|---|---|---|
| **Wifi** | redelijk klein | 🔴 hoog | 🟢 laag |
| **BLE** | zeer klein | 🟢 laag | 🟢 laag |
| **Zigbee** | redelijk klein | 🟢 laag | 🟢 laag |
| **4G/5G** | groot | 🔴 hoog | 🔴 hoog (abonnement) |
| **LoRaWAN** | groot | 🟢 extreem laag | 🟢 laag |
| **NB-IoT** | groot | 🟢 extreem laag | 🔴 hoog (abonnement) |

**Bandbreedte versus bereik:**

```mermaid
---
config:
  quadrantChart:
    pointTextPadding: 12
    pointLabelFontSize: 15
---
quadrantChart
    x-axis "Klein bereik" --> "Groot bereik"
    y-axis "Lage bandbreedte" --> "Hoge bandbreedte"
    quadrant-1 "Snel en ver, maar duur"
    quadrant-2 "Snel en dichtbij"
    quadrant-3 "Traag en dichtbij"
    quadrant-4 "Traag, ver en zuinig"
    "Wifi / BLE": [0.22, 0.72]
    "4G / 5G": [0.72, 0.82]
    "LoRa": [0.75, 0.22]
```

**Welke kies je?**

```mermaid
flowchart TB
    Q1{"Groot bereik<br/>nodig?"} -->|nee| Q2{"Veel data?"}
    Q1 -->|ja| Q3{"Veel data?"}
    Q2 -->|ja| W["Wifi"]:::rad
    Q2 -->|nee| B["BLE of Zigbee"]:::dev
    Q3 -->|ja| G["4G/5G"]:::bad
    Q3 -->|nee| Q4{"Abonnement<br/>ok?"}
    Q4 -->|nee| L["LoRaWAN"]:::srv
    Q4 -->|ja| N["NB-IoT<br/>(of LoRaWAN)"]:::bad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

### 3. LoRa versus LoRaWAN

```mermaid
flowchart TB
    APP["Applicatie"]:::dev
    subgraph W["LoRaWAN = MAC-laag (het netwerkprotocol)"]
        direction TB
        MAC["LoRaWAN MAC + MAC options"]:::srv
        K["Klasse A, B en C"]:::srv
    end
    subgraph P["LoRa = fysieke laag (de radio)"]
        direction TB
        MOD["LoRa-modulatie (Chirp Spread Spectrum)"]:::rad
        ISM["Regionale ISM-band: EU868, EU433, US915, ..."]:::rad
    end
    MAC --- K
    MOD --- ISM
    APP --- W --- P
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

> 💡 **LoRa** (Long Range) = *hoe* de bits door de lucht gaan. **LoRaWAN** (… Wide Area Network) = de *afspraken* erboven: wie praat wanneer, met welke sleutels.

### 4. Chirp Spread Spectrum en spreidingsfactor

Een **chirp** is een signaal waarvan de frequentie stijgt (**up-chirp**) of daalt (**down-chirp**) over de hele bandbreedte. Die chirps dragen de data.

De **spreidingsfactor (SF)** bepaalt hoe snel de chirp loopt:

```mermaid
flowchart LR
    S7["<b>SF7</b><br/>snelle chirp"]:::srv --> S9["SF8 ... SF11"]:::neu --> S12["<b>SF12</b><br/>trage chirp"]:::rad
    S7 -.- A["hoge datarate<br/>korte airtime<br/>weinig verbruik<br/>klein bereik"]:::srv
    S12 -.- B["lage datarate<br/>lange airtime<br/>meer verbruik<br/>groot bereik, gevoeliger"]:::rad
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

- **Elke SF-stap omhoog = datarate ongeveer gehalveerd** (bij gelijke bandbreedte en coding rate).
- **ADR (Adaptive Data Rate)** kiest automatisch: dicht bij de gateway → lage SF, ver weg → hoge SF.

> 💡 Vergelijk met praten: dichtbij kan je snel praten (SF7). Ver weg moet je traag en duidelijk roepen (SF12).

<LoraSimulatie />

### 5. Architectuur

```mermaid
flowchart LR
    D1["End device"]:::dev -.->|"LoRa RF"| G1["Gateway"]:::rad
    D1 -.-> G2["Gateway"]:::rad
    D2["End device"]:::dev -.-> G2
    D3["End device"]:::dev -.-> G2
    G1 -->|"IP via 4G,<br/>wifi, ethernet"| N["Netwerkserver"]:::srv
    G2 --> N
    N -->|"TCP/IP<br/>TLS"| A1["Applicatieserver"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**Gateway = concentrator:**

- groepeert pakketten van veel end devices en stuurt ze naar de netwerkserver
- luistert op **meerdere kanalen én meerdere SF's**
- vertaalt **RF ↔ IP**

De payload blijft **met AES versleuteld van end device tot applicatieserver**. Eén bericht kan via meerdere gateways binnenkomen.

### 6. Voordelen en beperkingen

| ✅ Voordelen | |
|---|---|
| Ultralaag verbruik | tot 10 jaar op 1 knoopcel |
| Groot bereik | 3 km (stad) tot ruim 10 km (platteland) |
| Dekking binnen | ± 500 m, meerdere verdiepingen |
| Licentievrij spectrum | geen licentiekosten |
| Geolocatie zonder gps | triangulatie met **3 gateways** |
| Openbaar of privaat | zelfde hardware en software |
| Hoge capaciteit | miljoenen berichten, duizenden gateways |
| End-to-end beveiliging | AES-128 |
| Ook nog | firmware-updates over the air, roaming, lage kost, certificering door LoRa Alliance, groot ecosysteem |

| 🟥 Beperkingen | |
|---|---|
| Kleine payload | 51 tot 241 bytes |
| Lage datarate | 250 bit/s tot 5 kbit/s (125 kHz), 11 kbit/s (250 kHz, SF7) |
| Regels per regio | EU: **duty cycle**, US: **dwell time** van max. 400 ms per kanaal |
| Asynchroon | meer uplink dan downlink |

**Netwerken:**

| TTN (The Things Network) | TTI (The Things Industries) | ChirpStack |
|---|---|---|
| publiek, community, **gratis** | privaat, bedrijven, **betalend** | alles **zelf hosten** |

Andere: Datacake, LORIOT.

### 7. Regionale parameters (EU868)

| Parameter | Waarde |
|---|---|
| Band | 863 tot 870 MHz |
| Join-kanalen (verplicht) | 868,10 / 868,30 / 868,50 MHz |
| Data rates | DR0 tot DR5 verplicht |
| Aantal kanalen | 16: 3 default + 5 optioneel (via CFList) + 8 vrij in te stellen |
| Duty cycle | < 1 % |
| Dwell time | geen |
| Max. vermogen | +16 dBm EIRP (40 mW) / +14 dBm ERP (25 mW) |
| RX2 standaard | 869,525 MHz, DR0 (SF12 / 125 kHz) |

**Duty cycle berekenen:** `max. zendtijd per dag = 86 400 s × duty cycle`

| Duty cycle | Zendtijd per dag |
|---|---|
| 0,1 % | 86 s |
| 1 % | 864 s |
| 10 % | 8640 s |

> 💡 Voorbeeld: één bericht duurt 2 s in de lucht, duty cycle 1 %. Dan mag je 864 / 2 = **432 berichten per dag** sturen, of ongeveer 1 om de 200 s. Een lagere SF geeft een kortere airtime, dus meer berichten.

### 8. Berichttypes en opbouw

```mermaid
flowchart LR
    D["End device"]:::dev ==>|"UPLINK<br/>via 1 of meer gateways"| N["Netwerkserver"]:::srv
    N -->|"DOWNLINK<br/>via 1 gateway, naar 1 device"| D
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
```

**Databericht, van buiten naar binnen uitpakken:**

```mermaid
flowchart TB
    subgraph L1["1. Radio PHY"]
        direction LR
        a1["Preamble"]:::rad --- a2["PHDR"]:::rad --- a3["PHDR_CRC"]:::rad --- a4["<b>PHYPayload</b>"]:::srv --- a5["CRC"]:::rad
    end
    subgraph L2["2. PHYPayload"]
        direction LR
        b1["MHDR<br/>1 byte"]:::rad --- b2["<b>MACPayload</b><br/>1..M bytes"]:::srv --- b3["MIC<br/>4 bytes"]:::key
    end
    subgraph L3["3. MACPayload"]
        direction LR
        c1["<b>FHDR</b>"]:::srv --- c2["FPort<br/>0..1 byte"]:::rad --- c3["FRMPayload<br/>0..N bytes<br/>= jouw data"]:::dev
    end
    subgraph L4["4. FHDR"]
        direction LR
        d1["DevAddr<br/>4 bytes"]:::rad --- d2["FCtrl<br/>1 byte"]:::rad --- d3["FCnt<br/>2 bytes"]:::rad --- d4["FOpts<br/>0..15 bytes"]:::rad
    end
    L1 --> L2 --> L3 --> L4
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

- **MIC** = Message Integrity Code, controleert of het bericht niet gewijzigd is
- **DevAddr** = adres van het device · **FCnt** = teller van berichten · **FPort** = poort van de applicatie

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<BerichtOntleden />

### 9. Klassen van devices

**Wanneer luistert het device?** Rood = zenden, blauw = luisteren, grijs = beacon.

```mermaid
---
displayMode: compact
config:
  gantt:
    barHeight: 36
    barGap: 10
    fontSize: 14
    sectionFontSize: 15
    topPadding: 30
---
gantt
    dateFormat x
    axisFormat ‎
    section Klasse A
    Uplink           :crit, a1, 0, 20
    RX1              :active, a2, 40, 48
    RX2              :active, a3, 62, 70
    section Klasse B
    Beacon           :done, b0, 0, 11
    Ping slot        :active, b1, 14, 26
    Uplink           :crit, b2, 30, 46
    RX1              :active, b3, 56, 64
    RX2              :active, b4, 74, 82
    Beacon           :done, b5, 87, 98
    section Klasse C
    Uplink           :crit, c1, 0, 20
    RX2              :active, c2, 20, 40
    RX1              :active, c3, 40, 52
    RX2 blijft open tot volgende uplink :active, c4, 52, 98
```

| | Klasse A | Klasse B | Klasse C |
|---|---|---|---|
| Luistert | enkel na eigen uplink (RX1, RX2) | A + geplande **ping slots** | **altijd**, behalve tijdens zenden |
| Extra | basis van alle klassen | **beacon** van de gateway synchroniseert de klok | RX2 blijft open |
| Verbruik | 🟢 laagst | 🟠 middel | 🔴 hoogst |
| Wachttijd downlink | lang (tot volgende uplink) | voorspelbaar | bijna geen |
| Voorbeeld | bodemsensor op batterij | klep op batterij, vaste momenten | straatlamp op netstroom |

> 💡 **A** = *All* (de basis), **B** = *Beacon*, **C** = *Continu*.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<KlassenSimulatie />

### 10. Beveiliging

Alle sleutels zijn **128 bit** (AES).

```mermaid
flowchart LR
    D["End device"]:::dev
    N["Netwerkserver"]:::srv
    A["Applicatieserver"]:::srv
    D <==>|"NwkSKey: integriteit (MIC)"| N
    D <==>|"AppSKey: data versleutelen"| A
    K["AppKey<br/>(enkel OTAA)"]:::key -->|"leidt af"| S1["NwkSKey"]:::key
    K -->|"leidt af"| S2["AppSKey"]:::key
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Sleutel | Tussen | Doel |
|---|---|---|
| **NwkSKey** (sessie) | device ↔ netwerkserver | integriteit nagaan via de **MIC** |
| **AppSKey** (sessie) | device ↔ applicatieserver | **data versleutelen** |
| **AppKey** (vast) | device en netwerkserver | bij OTAA de 2 sessiesleutels **afleiden** |

Twee aparte sleutels = twee aparte taken: het netwerk **controleert en routeert**, enkel de applicatie hoort de data te **lezen**. (Bij OTAA in 1.0.x maakt de netwerkserver de AppSKey wel zelf aan en geeft hij die door, zie punt 11.)

### 11. Activering: ABP of OTAA

| | ABP | OTAA |
|---|---|---|
| Voluit | Activation By Personalization | Over-The-Air Activation |
| Sessiesleutels | **vast** in het device | **nieuw** bij elke join |
| Join-procedure | ❌ | ✅ |
| Veiligheid | lager | hoger |

**Join-procedure (OTAA, LoRaWAN 1.0.x):**

```mermaid
sequenceDiagram
    participant D as End device (AppKey)
    participant N as Netwerkserver (AppKey)
    participant A as Applicatieserver
    D->>N: 1. Join-request (AppEUI + DevEUI)
    Note over N: 2. Verwerkt request,<br/>maakt AppSKey en NwkSKey
    N->>D: 3. Join-accept
    Note over N: 4. Houdt NwkSKey zelf
    N->>A: 4. Geeft AppSKey door
    Note over D: 5. Berekent zelf dezelfde<br/>AppSKey en NwkSKey
```

> ⚠️ De **AppKey gaat nooit over het netwerk**. Beide kanten hebben hem al en berekenen er dezelfde sessiesleutels mee. AppEUI en DevEUI zijn elk **64 bit**. Dit schema geldt voor **1.0.x**, in **1.1** is de join gesofisticeerder.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<SpelerSimulatie naam="lora-join" />

### 12. Praktijk: I-NUCLEO-LRWAN1 en TTN (extra info)

```mermaid
flowchart LR
    F7["STM32<br/>F746G"]:::dev <-->|"AT via<br/>USART6"| L["I-NUCLEO-<br/>LRWAN1"]:::rad
    L -.->|"LoRa"| G["Gateway"]:::rad --> T["TTN"]:::srv
    T <-->|"MQTT"| M["Node-RED /<br/>MQTTBox"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

Het bord stuurt **AT-commando's** naar de LoRa-shield via USART6. Via USART1 volg je mee op de pc (PuTTY).

**Problemen met de seriële verbinding en hun oplossing:**

| Probleem | Oplossing |
|---|---|
| Loopt vast bij `AT+VER` (overrun) | overrun-controle uitzetten in CubeMX |
| Karakterverlies met RTOS (andere thread actief) | ontvangen met **interrupts** |
| Zenden en ontvangen tegelijk met interrupts werkt niet goed | rechtstreeks naar register **TDR** schrijven |

**Device aanmelden en data sturen:**

```mermaid
sequenceDiagram
    participant D as Device
    participant T as TTN
    participant M as MQTT-client
    Note over T: Vooraf: applicatie maken,<br/>device registreren (DevEUI, AppKey)
    D->>T: AT+JOIN=1
    T->>D: +JoinAccepted
    D->>T: AT+SEND=2,data,1 (uplink)
    T->>M: topic .../devices/{device_id}/up
    M->>T: publish op .../down/push
    Note over T: Klasse A: wacht op volgende uplink
    D->>T: AT+SEND=... (uplink)
    T->>D: +RCV=15,3,0A10FF (downlink)
```

| Commando | Betekenis |
|---|---|
| `ATZ` | reset |
| `AT+DR=3` | datarate 3 |
| `AT+DC=0` | duty cycle uit |
| `AT+APPEUI=` / `AT+AK=` | AppEUI / AppKey instellen |
| `AT+JOIN=1` | join via OTAA |
| `AT+SEND=<poort>,<hex-payload>,<ack>` | sturen, ack 1 = confirmed, max. 64 bytes |
| `+RCV=<poort>,<lengte>,<data>` | ontvangen bericht |

- **MQTT-topics:** `v3/{application_id}/devices/{device_id}/up` en `…/down/push`. Abonneren op `#` = alles.
- De payload (`frm_payload`) staat in **Base64**, niet in hex.

### 13. Test jezelf

<details><summary>1. Wat is het verschil tussen LoRa en LoRaWAN?</summary>LoRa = fysieke laag (CSS-modulatie). LoRaWAN = MAC-laag en netwerkprotocol erboven.</details>
<details><summary>2. Een device staat ver van de gateway. Welke SF, en wat is het nadeel?</summary>Hoge SF (bv. SF12): groter bereik, maar lagere datarate, langere airtime en meer verbruik.</details>
<details><summary>3. Hoeveel zendtijd per dag bij 1 % duty cycle?</summary>86 400 × 0,01 = 864 s.</details>
<details><summary>4. Waarom krijgt een klasse A-device een downlink pas later?</summary>Het luistert enkel in RX1 en RX2, vlak na een eigen uplink.</details>
<details><summary>5. Waarvoor dient de beacon bij klasse B?</summary>Klok van het device synchroniseren, zodat de ping slots op het juiste moment open gaan.</details>
<details><summary>6. Welke sleutel controleert de MIC, welke versleutelt de data?</summary>NwkSKey voor de MIC, AppSKey voor de data.</details>
<details><summary>7. Waarom is OTAA veiliger dan ABP?</summary>Bij elke join nieuwe sessiesleutels. Bij ABP staan ze vast in het device.</details>
<details><summary>8. Wat zit er in een join-request?</summary>AppEUI en DevEUI, elk 64 bit. Nooit de AppKey.</details>
<details><summary>9. Wat zijn de 3 taken van een gateway?</summary>Pakketten groeperen en doorsturen, luisteren op meerdere kanalen en SF's, RF en IP naar elkaar vertalen.</details>
<details><summary>10. Verschil tussen de EU- en US-regels?</summary>EU: duty cycle (percentage van de tijd). US: dwell time (max. 400 ms na elkaar per kanaal).</details>

---

## Hoofdstuk 4: Socket, HTTP en HTML

**Kleurcode in alle schema's:** 🟦 client / browser · 🟩 server / F7-bord · 🟧 netwerk / transport · 🟥 opletten / blokkeert

### 1. Het grote plaatje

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

### 2. De protocolstack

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

**PING** is een programma dat **ICMP** (netwerklaag) gebruikt, geen TCP of UDP.

**Poorten:** 80 = HTTP · 443 = HTTPS · 22 = SSH. Het poortnummer zegt **voor welke applicatie** de data is.

### 3. Sockets

> **Socket** = virtueel eindpunt waarmee 2 programma's over een netwerk communiceren = **IP-adres + poortnummer**.

- **BSD-socket** (Berkeley, 1983) = dé standaard-API, een C-bibliotheek met vaste functienamen
- Voelt als een bestand: **lezen = ontvangen**, **schrijven = zenden**

> 💡 IP-adres = het adres van het gebouw. Poort = het nummer van de deur.

#### TCP versus UDP

| | TCP | UDP |
|---|---|---|
| Type | `SOCK_STREAM` | `SOCK_DGRAM` |
| Data | stroom van bytes | losse pakketten (datagrammen) |
| Verbinding | ja | nee |
| Fout? | stuurt **opnieuw** | **geen** retransmissie |
| Flow control | ja | nee |
| Vergelijk met | telefoongesprek | postkaartje |

#### Stappenplan TCP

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

#### Stappenplan UDP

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

#### De functies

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

#### Voorbeeld: LED-server op het F7-bord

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

### 4. HTTP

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

### 5. HTML, CSS en JavaScript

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

#### HTML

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

#### CSS

```css
h1 { color: red; font-size: 5em; }
```

Koppelen: `<link rel="stylesheet" href="styles.css" />`

#### JavaScript

Draait **op de client, in de browser**. Tussen `<script>`-tags of via `<script src="script.js" defer></script>`.

**AJAX** = een stuk van de pagina updaten **zonder volledig te herladen**, met `fetch`:

```js
fetch("button.cgi")              // HTTP GET
  .then((res) => res.text())     // antwoord als tekst
  .then((tekst) => console.log(tekst));
```

**Testen:** VS Code (Ctrl + . voor een template) + Live Preview. In de browser **F12** voor console en netwerk.

### 6. Webserver op het F7-bord (Keil)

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

#### CGI: dynamische pagina's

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

#### Periodieke update (lezen: bord → browser)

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

#### Leds aansturen (schrijven: browser → bord)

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

### 7. Test jezelf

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
