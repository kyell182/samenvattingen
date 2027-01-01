# Hoofdstuk 2: Bluetooth

**Kleurcode in alle schema's:** 🟦 toestel / client · 🟩 host / server / applicatie · 🟧 radio / controller / netwerk · 🟪 beveiliging en sleutels · 🟥 opletten / beperking

## 1. Het grote plaatje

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

## 2. Zendvermogen: classes en dBm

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

## 3. Classic versus BLE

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

## 4. Opdeling: applicatie, host, controller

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

## 5. Topologie: broadcast of connectie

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

## 6. Profielen versus protocollen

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

## 7. De BLE-protocolstack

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

### 7.1 Physical layer (PHY)

- **2,4 GHz ISM-band**, verdeeld in **40 kanalen** (2402 tot 2480 MHz, telkens 2 MHz verder)
- Kanaal **37, 38, 39** = **advertising**, kanaal **0 tot 36** = **data**
- Modulatie: **GFSK**, bij BLE vast op **1 Mbit/s**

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

### 7.2 Link Layer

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

### 7.3 HCI (Host Controller Interface)

Standaardprotocol om host en controller te **scheiden**, over een seriële verbinding (**UART, USB of SPI**).

Bij de **ST BlueNRG-MS** ligt de knip hoger: daar praat de applicatieprocessor via **ACI** (Application Command Interface) over SPI met de chip. Host én controller zitten dus in de BlueNRG-MS.

### 7.4 L2CAP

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

### 7.5 ATT (Attribute Protocol)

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

### 7.6 SM (Security Manager)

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
| **Just Works** | geen controle door de gebruiker, uitwisseling in plain tekst | ❌ |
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

### 7.7 GAP (Generic Access Profile)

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

### 7.8 GATT (Generic Attribute Profile)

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

## 8. Praktijk: BLE op de STM32F746G (extra info)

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

## 9. Test jezelf

<details><summary>1. Hoeveel mW is 10 dBm? En −20 dBm?</summary>10 mW en 0,01 mW.</details>
<details><summary>2. Waarom is het in de hopformule mod 37 en niet mod 40?</summary>Er zijn maar 37 datakanalen (0 tot 36). De andere 3 zijn voor advertising.</details>
<details><summary>3. Hoe krijg je 62 bytes binnen zonder connectie?</summary>Active scanning: 31 bytes advertising + 31 bytes Scan Response.</details>
<details><summary>4. Verklaar de weg van 27 naar 20 bytes.</summary>27 − 4 (L2CAP-header) = 23, − 3 (ATT-header) = 20 bytes user data.</details>
<details><summary>5. Wat is het verschil tussen pairing en bonding?</summary>Pairing maakt een tijdelijke STK die niet bewaard wordt. Bonding wisselt daarna permanente sleutels uit die beide kanten bewaren.</details>
<details><summary>6. Welke sleutel hoort bij privacy, encryption en signing?</summary>IRK, LTK en CSRK.</details>
<details><summary>7. Een sensor is slave. Kan hij toch server zijn?</summary>Ja. Client/server (ATT) staat los van master/slave (Link Layer).</details>
<details><summary>8. Beacon zonder connectie en zonder extra info: welk advertising type?</summary>ADV_NONCONN_IND.</details>
<details><summary>9. Teken de BLE-stack van onder naar boven.</summary>PHY, Link Layer, (HCI), L2CAP, ATT + SMP, GATT + GAP, applicatie.</details>
<details><summary>10. Welke pairingmethode is kwetsbaar voor MITM, en waarom?</summary>Just Works: de uitwisseling gebeurt in plain tekst, zonder controle via een code of een ander kanaal.</details>

## Opgelet: onnauwkeurigheden in de slides

- **Slide 18:** "2.4000 tot 2.4835 GHz" is de hele ISM-band. De kanalen zelf lopen van 2402 tot 2480 MHz (zie de figuur op dezelfde slide).
- **Slide 36:** bij Just Works staat dat "de STK in plain tekst verstuurd wordt". Preciezer: beide kanten *berekenen* de STK uit pakketten die in plain tekst verstuurd zijn. Een afluisteraar kan ze dus ook berekenen. De conclusie (geen MITM-bescherming) blijft gelijk.
- **Slide 19:** "vast op 1 Mbit/s" klopt voor Bluetooth 4.x. Vanaf 5.0 bestaan er ook andere snelheden. Voor het examen: volg de slide.
