# Les 2: Bluetooth

Deze les legt Bluetooth, en vooral BLE, stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 2](../Hoofdstuk%202%20-%20Bluetooth%20-%20samenvatting.md).

Blauwe blokken met **Extra** staan niet in de slides.

**Na deze les kan je:**

- Classic Bluetooth en BLE uit elkaar houden;
- tussen broadcast en connectie kiezen;
- de BLE-stack van onder naar boven tekenen en elke laag uitleggen;
- de soorten advertising kiezen;
- pairing, bonding en de sleutels uitleggen;
- data ordenen in services en karakteristieken.

## De route door deze les

```mermaid
flowchart LR
    A["Basis<br/>1 tot 3"]:::dev --> B["Vinden en<br/>verbinden 4"]:::rad --> C["Stack van<br/>onder naar boven<br/>5 en 6"]:::srv --> D["Beveiliging 7"]:::key --> E["Data ordenen<br/>8 en 9"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Waar komt het vandaan en waar zit het?

De naam komt van de Viking **Harald Blauwtand**, die Denemarken en Noorwegen verenigde. Bluetooth verenigt op dezelfde manier toestellen van verschillende fabrikanten. Het logo bestaat uit de runen voor H en B.

Je vindt het in earbuds, handsfree in de auto, smartwatches, bloeddrukmeters, elektrische fietsen, lampen en **beacons** voor navigatie binnen gebouwen.

### Zendvermogen

**Waarom:** hoe harder een zender roept, hoe verder hij geraakt, maar hoe meer stroom hij verbruikt. Daarom zijn er **klassen**.

| Klasse | Vermogen | In dBm |
| --- | --- | --- |
| 1 | 10 tot 100 mW | +10 tot +20 |
| 1.5 | 2,5 tot 10 mW | +4 tot +10 |
| 2 | 1 tot 2,5 mW | 0 tot +4 |
| 3 | 0,01 tot 1 mW | -20 tot 0 |

**dBm** is vermogen op een logaritmische schaal, ten opzichte van 1 mW.

- Van mW naar dBm: `dBm = 10 x log10(mW)`
- Van dBm naar mW: `mW = 10^(dBm / 10)`

**Rekenvoorbeeld.** 20 dBm is `10^(20/10)` = 10^2 = **100 mW**. En 0 dBm is **1 mW**.

```mermaid
xychart-beta
    title "Van dBm naar mW"
    x-axis "dBm" [0, 3, 6, 10, 13, 16, 20]
    y-axis "mW" 0 --> 100
    line [1, 2, 4, 10, 20, 40, 100]
```

> [!TIP]
> **Ezelsbrug:** +3 dB is ongeveer het dubbele vermogen, +10 dB is tien keer zoveel.

> [!NOTE]
> **Extra:** **dBu** lijkt erop, maar is geen vermogen. Het is een spanning ten opzichte van 0,775 V.

<details>
<summary>Een zender werkt op 13 dBm. Hoeveel is dat ongeveer in mW, en welke klasse?</summary>

- [ ] 13 mW, klasse 2
- [x] 20 mW, klasse 1
- [ ] 2 mW, klasse 2

13 dBm = 10 dBm + 3 dB, dus 10 mW x 2 = 20 mW. Dat ligt tussen 10 en 100 mW.

</details>

## 2. Classic of Low Energy?

**Waarom twee soorten:** Classic Bluetooth is gemaakt voor veel data, zoals audio. Voor een sensor op een knoopcel verbruikt het veel te veel. Daarom kwam met versie 4.0 **Bluetooth Low Energy (BLE)**.

| | Classic (BR/EDR) | BLE |
| --- | --- | --- |
| Verbruik | hoog | heel laag |
| Snelheid | hoog | 1 Mbit/s op de radio, nuttig hoogstens 0,125 Mbit/s |
| Gedrag | actief verbonden | slaapt het meest, wordt af en toe wakker |

BLE spaart stroom doordat het toestel meestal **idle** is, telkens tussen 7,5 ms en 4 s.

### Wie kan met wie praten?

| Soort toestel | Ondersteunt | Ook wel |
| --- | --- | --- |
| Classic | enkel BR/EDR | |
| Single-mode | enkel BLE | Bluetooth Smart |
| Dual-mode | beide | Bluetooth Smart Ready |

```mermaid
flowchart LR
    C["Classic"]:::rad <-->|ja| D["Dual-mode<br/>(je smartphone)"]:::srv <-->|ja| B["Single-mode<br/>(sensor)"]:::dev
    C x--x|nee| B
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

<details>
<summary>Kan een oude headset met enkel Classic verbinden met een single-mode BLE-sensor?</summary>

- [ ] Ja, Bluetooth is altijd compatibel
- [x] Nee, ze hebben geen gemeenschappelijke techniek
- [ ] Ja, maar trager

Single-mode kan enkel BLE, de headset enkel BR/EDR. Een dual-mode toestel kan wel met allebei.

</details>

## 3. Applicatie, host en controller

**Waarom die verdeling:** de radio moet op de microseconde reageren, jouw programma niet. Door ze te scheiden kan elk op zijn eigen tempo werken.

| Laag | Doet |
| --- | --- |
| **Applicatie** | jouw code en gebruikersinterface |
| **Host** | de bovenste lagen van de stack: profielen en beveiliging |
| **Controller** | de onderste lagen: radio en harde realtime |

Je kan die drie op verschillende manieren over chips verdelen:

```mermaid
flowchart TB
    subgraph B1["1. SoC: alles in een chip"]
        direction LR
        a1["Applicatie"]:::dev --- h1["Host"]:::srv --- c1["Controller"]:::rad
    end
    subgraph B2["2. Twee chips met HCI"]
        direction LR
        a2["Applicatie + Host"]:::srv ---|HCI| c2["Controller"]:::rad
    end
    subgraph B3["3. Twee chips met connectivity device"]
        direction LR
        a3["Applicatie"]:::dev ---|eigen protocol| c3["Host + Controller"]:::rad
    end
    B1 ~~~ B2 ~~~ B3
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

De **HCI** (*Host Controller Interface*) is het standaardprotocol tussen host en controller, over UART, USB of SPI.

> [!NOTE]
> Bij de **ST BlueNRG-MS** ligt de knip hoger: host en controller zitten samen in de chip, en je microcontroller praat ermee via de **ACI** (*Application Command Interface*).

## 4. Broadcast of connectie

**Waarom twee manieren:** soms wil je iets rondroepen naar iedereen (een beacon), soms een privégesprek (je smartwatch).

```mermaid
flowchart TB
    subgraph BC["Broadcast: een richting"]
        B["Broadcaster"]:::rad --> O1["Observer"]:::dev
        B --> O2["Observer"]:::dev
    end
    subgraph CN["Connectie: twee richtingen"]
        C["Central"]:::srv <--> P1["Peripheral"]:::dev
        C <--> P2["Peripheral"]:::dev
    end
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

| | Broadcast | Connectie |
| --- | --- | --- |
| Naar meerdere toestellen tegelijk | ja, de enige manier | nee |
| Richting | een | twee, en privé |
| Hoeveelheid | 31 bytes, of 62 met scan response | meerdere pakketten |
| Structuur | vrij | services en karakteristieken |

- De **central** zoekt, legt de verbinding en **bepaalt de timing**.
- De **peripheral** maakt zich bekend, aanvaardt de verbinding en **volgt** die timing.
- Sinds versie 4.1 mag een toestel rollen combineren.

<details>
<summary>Een winkel wil met een klein kastje een korting tonen op elke smartphone die voorbijkomt. Broadcast of connectie?</summary>

- [x] Broadcast
- [ ] Connectie
- [ ] Eerst bonding

Het bericht gaat in een richting naar veel toestellen tegelijk. Dat kan enkel met broadcast.

</details>

## 5. De stack: PHY en Link Layer

Dit schema moet je kunnen tekenen:

```mermaid
flowchart TB
    APP["Applicatie"]:::dev
    GAPGATT["GAP en GATT"]:::srv
    ATTSM["ATT en SMP"]:::key
    L2["L2CAP"]:::srv
    HCI["HCI: grens host / controller"]:::neu
    LL["Link Layer"]:::rad
    PHY["Physical Layer"]:::rad
    APP --- GAPGATT --- ATTSM --- L2 --- HCI --- LL --- PHY
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

### Physical Layer: de radio

- De **2,4 GHz ISM-band**, in **40 kanalen**.
- Kanalen **37, 38 en 39** zijn voor **advertising**, **0 tot 36** voor **data**.
- Modulatie **GFSK**: de frequentie verschuift een beetje voor een 0 of een 1.

```mermaid
%%{init: {"themeVariables": {"pie1": "#3b82f6", "pie2": "#f97316", "pie3": "#a855f7"}}}%%
pie showData
    title De 40 kanalen
    "Data (0 tot 36)" : 37
    "Advertising (37, 38, 39)" : 3
```

**Frequency hopping.** Wifi zit ook op 2,4 GHz. Om storing te ontwijken springt BLE bij elk **connection event** naar een ander kanaal:

`kanaal = (huidig kanaal + hop) mod 37`

**Rekenvoorbeeld** met hop = 7:

| Event | Berekening | Kanaal |
| --- | --- | --- |
| start | | 25 |
| 1 | (25 + 7) mod 37 | 32 |
| 2 | (32 + 7) mod 37 = 39 mod 37 | 2 |
| 3 | (2 + 7) mod 37 | 9 |

De hopwaarde wordt afgesproken bij het verbinden.

<details>
<summary>Het huidige kanaal is 33 en de hop is 10. Wat is het volgende kanaal?</summary>

- [ ] 43
- [x] 6
- [ ] 3

(33 + 10) mod 37 = 43 mod 37 = 6. Je rekent mod 37 omdat er 37 datakanalen zijn.

</details>

### Link Layer: pakketten en rollen

Dit is de enige laag met **harde realtime-eisen**. Een deel zit in hardware: CRC, framing, AES-encryptie en random getallen.

Er zijn vier rollen:

| Zonder verbinding | Met verbinding |
| --- | --- |
| **Advertiser**: maakt zich bekend | **Slave**: aanvaardt en volgt de timing |
| **Scanner**: zoekt | **Master**: start en beheert |

```mermaid
stateDiagram-v2
    direction LR
    Advertiser --> Slave: aanvaardt verbinding
    Scanner --> Master: start verbinding
```

Elk toestel heeft een **adres van 6 bytes**:

- **Public:** vast, geregistreerd bij IEEE.
- **Random:** voorgeprogrammeerd of telkens nieuw, goed voor privacy.

### Advertising

| | Advertising-pakket | Datapakket |
| --- | --- | --- |
| Payload | tot 31 bytes | tot 27 bytes |
| Richting | blind uitgezonden | tussen master en slave |
| Kanalen | 37, 38, 39 | 0 tot 36 |

De advertiser zendt om de **20 ms tot 10,24 s**. De scanner is niet gesynchroniseerd: hij vangt enkel iets als hij op het juiste moment op het juiste kanaal luistert.

> [!WARNING]
> **Valkuil:** vaker adverteren is sneller gevonden worden, maar ook **meer verbruik**.

Er zijn twee manieren van scannen:

```mermaid
sequenceDiagram
    participant A as Advertiser
    participant S as Scanner
    Note over A,S: Passive scanning
    A->>S: advertising (31 bytes)
    Note over A,S: Active scanning
    A->>S: advertising (31 bytes)
    S->>A: Scan Request
    A->>S: Scan Response (31 bytes extra)
```

En vier soorten advertising-pakketten:

| Type | Verbinden mogelijk | Scan Request mogelijk | Gericht aan een toestel |
| --- | --- | --- | --- |
| `ADV_IND` | ja | ja | nee |
| `ADV_DIRECT_IND` | ja | nee | ja |
| `ADV_SCAN_IND` | nee | ja | nee |
| `ADV_NONCONN_IND` | nee | nee | nee |

```mermaid
flowchart TB
    Q1{"Mag iemand<br/>verbinden?"} -->|ja| Q2{"Enkel een bepaald<br/>toestel?"}
    Q1 -->|nee| Q3{"Extra info via<br/>Scan Response?"}
    Q2 -->|nee| A["ADV_IND"]:::srv
    Q2 -->|ja| B["ADV_DIRECT_IND"]:::srv
    Q3 -->|ja| C["ADV_SCAN_IND"]:::rad
    Q3 -->|nee| D["ADV_NONCONN_IND"]:::rad
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

Een gericht (*directed*) pakket bevat het adres van de ontvanger en **geen gebruikersdata**.

<details>
<summary>Een beacon zendt enkel zijn gegevens uit. Niemand mag verbinden of iets terugvragen. Welk type?</summary>

- [ ] ADV_IND
- [ ] ADV_SCAN_IND
- [x] ADV_NONCONN_IND

Niet verbindbaar en niet scanbaar: dat is pure broadcast.

</details>

## 6. L2CAP en ATT

### L2CAP: inpakken en in stukken knippen

L2CAP doet twee dingen:

1. **Multiplexen:** pakketten van ATT en SMP samen over dezelfde verbinding sturen.
2. **Fragmenteren en samenvoegen:** een groot pakket past niet in 27 bytes, dus wordt het geknipt en aan de andere kant weer geplakt. Dat lijkt op wat TCP doet.

```mermaid
%%{init: {"themeVariables": {"pie1": "#3b82f6", "pie2": "#f97316", "pie3": "#a855f7"}}}%%
pie showData
    title Waar gaan de 27 bytes naartoe?
    "Jouw data" : 20
    "L2CAP-header" : 4
    "ATT-header" : 3
```

**Rekenvoorbeeld:** 27 - 4 (L2CAP) = 23, en 23 - 3 (ATT) = **20 bytes** eigen data per pakket.

<details>
<summary>Je wil 50 bytes versturen met 20 bytes eigen data per pakket. Hoeveel pakketten?</summary>

- [ ] 2
- [x] 3
- [ ] 4

20 + 20 + 10, dus drie pakketten.

</details>

### ATT: vragen en antwoorden

Het **Attribute Protocol** is een eenvoudig **client/server**-protocol. De server bezit de data, de client vraagt ze op. Elke waarde is een **attribuut** met vier onderdelen:

| Handle | UUID | Permissies | Waarde |
| --- | --- | --- | --- |
| 16 bit, als een huisnummer | wat is het? | lezen, schrijven? | de data |

```mermaid
sequenceDiagram
    participant C as Client (smartphone)
    participant S as Server (sensor)
    C->>S: Read Request (handle)
    S->>C: Read Response (waarde)
    C->>S: Write Request (handle, waarde)
    S->>C: Write Response
    S-->>C: Notify: de server stuurt zelf
```

- ATT is **stateless** en strikt na elkaar: geen nieuwe vraag voor het antwoord er is.
- De server kan ook **zelf duwen** (*push*).

> [!WARNING]
> **Valkuil:** client en server (ATT) staan **los van** master en slave (Link Layer). Een sensor is vaak **slave en server**, maar dat moet niet.

## 7. Beveiliging: de Security Manager

**Waarom:** iedereen kan radiosignalen opvangen. De **Security Manager** regelt sleutels.

| Stap | Wat gebeurt er | Blijft de sleutel bewaard? |
| --- | --- | --- |
| **Pairing** | een tijdelijke sleutel **STK** maken en de link versleutelen | nee |
| **Bonding** | daarna permanente sleutels uitwisselen | ja, aan beide kanten |
| **Opnieuw versleutelen** | de bewaarde sleutels gebruiken | al bewaard |

```mermaid
flowchart LR
    A["Pairing<br/>tijdelijke STK"]:::rad --> B{"Bonding?"}
    B -->|nee| C["Volgende keer<br/>opnieuw pairen"]:::bad
    B -->|ja| D["Permanente sleutels<br/>bewaren"]:::key --> E["Volgende keer<br/>meteen versleuteld"]:::srv
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Hoe kom je tot een STK?

| Methode | Hoe | Beschermt tegen man-in-the-middle? |
| --- | --- | --- |
| **Just Works** | geen controle door de gebruiker | nee |
| **Passkey** | een code van 6 cijfers overtypen | ja |
| **Out Of Band** | extra gegevens via bv. NFC | ja |

Bij **man-in-the-middle** zit een aanvaller ongemerkt tussen beide toestellen en doet hij zich tegen elk voor als de andere.

```mermaid
flowchart LR
    T["Telefoon"]:::dev <-->|denkt: sensor| A["Aanvaller"]:::bad <-->|denkt: telefoon| S["Sensor"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

### Drie diensten, drie sleutels

| Dienst | Sleutel | Effect |
| --- | --- | --- |
| Encryption | **LTK** (Long Term Key) | data onleesbaar voor anderen |
| Privacy | **IRK** (Identity Resolving Key) | tijdelijk adres, enkel bonded toestellen herkennen je |
| Signing | **CSRK** (Connection Signature Resolving Key) | data leesbaar, maar handtekening bewijst afzender en dat niets veranderd is |

<details>
<summary>Je wil niet dat een winkel je smartwatch kan volgen aan de hand van zijn adres. Welke sleutel helpt?</summary>

- [ ] LTK
- [x] IRK
- [ ] CSRK

Met de IRK gebruikt het toestel wisselende adressen die enkel gekoppelde toestellen kunnen herleiden.

</details>

## 8. GAP en GATT

> [!TIP]
> **Ezelsbrug:** **GAP** is elkaar **vinden en verbinden**. **GATT** is **data uitwisselen** als je verbonden bent.

### GAP

GAP legt rollen, modes, procedures en beveiligingsniveaus vast. Een **mode** is een toestand waarin een toestel zich zet, een **procedure** is de actie van het andere toestel.

| Mode (ik ben...) | Procedure (ik zoek...) |
| --- | --- |
| Broadcast | Observation |
| Limited discoverable | Limited discovery |
| General discoverable | General discovery |
| Any connectable | Any connection establishment |

General discovery vindt ook toestellen die limited discoverable zijn. Limited discovery vindt enkel die laatste.

### GATT

GATT ordent de attributen van ATT in een boom:

```mermaid
flowchart TB
    S["GATT-server"]:::srv --> T["Service<br/>Health Thermometer"]:::rad
    S --> L["Service<br/>eigen LED-service"]:::rad
    T --> C1["Karakteristiek<br/>temperatuur"]:::dev
    L --> C2["Karakteristiek<br/>LED"]:::dev
    L --> C3["Karakteristiek<br/>knop"]:::dev
    C1 --> D["Descriptor<br/>eenheid: graden C"]:::neu
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

Vergelijk met een archief: de server is de kast, een service een lade, een karakteristiek een map met de waarde, en een descriptor het etiket.

Een **profiel** is een afspraak over gebruik. Er zijn algemene profielen (GAP, GATT), profielen van de Bluetooth SIG (glucose, thermometer, fietssensor, HID) en eigen profielen van een fabrikant. Een **protocol** is de bouwsteen die zegt hoe pakketten eruitzien.

### Het hele verhaal stap voor stap

<StappenSpeler reeks="ble-verbinding" />

<details>
<summary>Waarin zit de eigenlijke meetwaarde?</summary>

- [ ] In de service
- [x] In de karakteristiek
- [ ] In het profiel

Een service groepeert, de karakteristiek bevat de waarde.

</details>

## 9. Praktijk: BLE op de STM32F746G

Dit deel komt uit de extra slides.

```mermaid
flowchart TB
    PC["PC: PuTTY of BlueNRG GUI"]:::neu <-->|"USART1, 115200 baud"| F["STM32F746G Discovery"]:::dev
    F <-->|"SPI2 + interrupt"| X["X-NUCLEO-IDB05A1<br/>(BlueNRG-MS)"]:::rad
    X <-.->|BLE| P["Smartphone<br/>ST BLE Toolbox"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

### Aansluitschema

De X-NUCLEO past op de Arduino-connectoren. Zo komen de signalen op de Discovery terecht:

```mermaid
flowchart LR
    subgraph F["STM32F746G Discovery"]
        f1["A0: PA0"]:::dev
        f2["A1: PF10"]:::dev
        f3["D7: PI3"]:::dev
        f4["D8: PI2"]:::dev
        f5["D11: PB15"]:::dev
        f6["D12: PB14"]:::dev
        f7["D13: PI1"]:::dev
    end
    subgraph X["X-NUCLEO-IDB05A1"]
        x1["A0: IRQ"]:::rad
        x2["A1: CSN"]:::rad
        x3["D7: RST"]:::rad
        x4["D8: NS"]:::rad
        x5["D11: MOSI"]:::rad
        x6["D12: MISO"]:::rad
        x7["D3: CLK"]:::bad
    end
    f1 --- x1
    f2 --- x2
    f3 --- x3
    f4 --- x4
    f5 --- x5
    f6 --- x6
    f7 ===|"jumperkabel"| x7
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

| Discovery | Instelling in CubeMX | Signaal |
| --- | --- | --- |
| PA0 | GPIO_EXTI0 | IRQ: de BLE-chip meldt dat er iets is |
| PF10 | GPIO-uitgang | CSN: de chip selecteren |
| PI3 | GPIO-uitgang | RST |
| PI2 | GPIO-uitgang | NS |
| PB15 | SPI2_MOSI | data van STM32 naar BLE-chip |
| PB14 | SPI2_MISO | data van BLE-chip naar STM32 |
| PI1 | SPI2_SCK | klok |
| PA9 en PB7 | USART1 TX en RX | naar de PC, 115200 baud |
| PI11 | GPIO_EXTI11 | blauwe knop |

> [!WARNING]
> **Twee hindernissen.** De klok komt van de X-NUCLEO binnen op **D3** (PB4), maar op PB4 kan geen SPI2_SCK: leg een **jumperkabel van PB4 naar PI1** (D13). En de ethernetplug zit in de weg: plaats eerst een Nucleo Extension Shield.

De schema's van ST gebruiken de pinnamen van een **Nucleo**-bord (PB3, PA8, ...). Die komen niet overeen met de Discovery: kijk dus naar de plaats op de Arduino-connector (A0, D3, ...).

Stappen in CubeMX:

```mermaid
flowchart LR
    A["Board kiezen<br/>zonder standaard init"]:::dev --> B["Pinnen"]:::dev --> C["USART1 en SPI2"]:::rad --> D["Interrupts"]:::rad --> E["X-CUBE-BLE1"]:::srv --> F["Generate Code"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

### Een eigen LED-service

```mermaid
sequenceDiagram
    participant A as App (client)
    participant B as BlueNRG (server)
    participant C as Jouw code
    A->>B: Write op de LED-karakteristiek
    B->>C: event: attribuut gewijzigd
    Note over C: klopt de handle?
    C->>C: LED omschakelen
```

`Add_LED_Service()` staat in `gatt_db.c`. In de callback controleer je of de handle gelijk is aan die van de karakteristiek **plus 1**: de eerste handle is de declaratie, de volgende de waarde.

Met de **BlueNRG GUI** kan je commando's testen, firmware updaten en het bord als **Eddystone-beacon** instellen.

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| BLE | Bluetooth Low Energy | zuinige vorm van Bluetooth |
| BR/EDR | Basic Rate / Enhanced Data Rate | Classic Bluetooth |
| SIG | Special Interest Group | organisatie achter de Bluetooth-standaard |
| ISM-band | Industrial, Scientific and Medical | frequentieband die je zonder licentie mag gebruiken |
| dBm | decibel-milliwatt | vermogen ten opzichte van 1 mW |
| SoC | System on Chip | alles in één chip |
| HCI | Host Controller Interface | grens en protocol tussen host en controller |
| ACI | Application Command Interface | manier van ST om met de BlueNRG-chip te praten |
| PHY | Physical Layer | de radio |
| GFSK | Gaussian Frequency Shift Keying | modulatie die de frequentie verschuift |
| L2CAP | Logical Link Control and Adaptation Protocol | multiplext en knipt pakketten in stukken |
| ATT | Attribute Protocol | client/server-protocol voor attributen |
| SMP | Security Manager Protocol | regelt sleutels |
| GAP | Generic Access Profile | elkaar vinden en verbinden |
| GATT | Generic Attribute Profile | data ordenen in services en karakteristieken |
| UUID | Universally Unique Identifier | unieke code die zegt wat iets is |
| STK | Short Term Key | tijdelijke sleutel bij pairing |
| LTK | Long Term Key | bewaarde sleutel om te versleutelen |
| IRK | Identity Resolving Key | sleutel om een wisselend adres te herkennen |
| CSRK | Connection Signature Resolving Key | sleutel om data te ondertekenen |
| MITM | Man In The Middle | aanvaller die ongemerkt tussen twee toestellen zit |
| OOB | Out Of Band | gegevens uitwisselen langs een andere weg, bv. NFC |
| NFC | Near Field Communication | draadloos op enkele centimeters |
| SPI | Serial Peripheral Interface | seriële bus tussen chips |
| UART | Universal Asynchronous Receiver Transmitter | seriële verbinding |

## Kort overzicht

| Vraag | Antwoord in één zin |
| --- | --- |
| Classic of BLE? | BLE als zuinigheid telt. |
| Broadcast of connectie? | Broadcast naar velen, connectie voor privé in twee richtingen. |
| Hoeveel kanalen? | 40: 3 voor advertising, 37 voor data. |
| Hoeveel eigen data per pakket? | 20 bytes. |
| Pairing of bonding? | Bonding bewaart de sleutels. |
| GAP of GATT? | Vinden tegenover data uitwisselen. |

Test jezelf verder met de [tien vragen in de samenvatting](../Hoofdstuk%202%20-%20Bluetooth%20-%20samenvatting.md) of in de oefenmodus van de site.
