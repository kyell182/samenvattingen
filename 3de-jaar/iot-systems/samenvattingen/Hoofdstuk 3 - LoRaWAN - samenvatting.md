# Hoofdstuk 3: LoRaWAN

**Kleurcode in alle schema's:** 🟦 toestel / end device · 🟩 server / applicatie · 🟧 radio / gateway / netwerk · 🟪 beveiliging en sleutels · 🟥 opletten / beperking

## 1. Het grote plaatje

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

## 2. Vergelijking draadloze technologieën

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

## 3. LoRa versus LoRaWAN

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

## 4. Chirp Spread Spectrum en spreidingsfactor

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

## 5. Architectuur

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

## 6. Voordelen en beperkingen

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

## 7. Regionale parameters (EU868)

| Parameter | Waarde |
|---|---|
| Band | 863 tot 870 MHz |
| Join-kanalen (verplicht) | 868,10 / 868,30 / 868,50 MHz |
| Data rates | DR0 tot DR5 verplicht |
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

## 8. Berichttypes en opbouw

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

## 9. Klassen van devices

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

## 10. Beveiliging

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
| **AppKey** (vast) | device en applicatie/netwerk | bij OTAA de 2 sessiesleutels **afleiden** |

Twee aparte sleutels = twee aparte taken: het netwerk **controleert en routeert**, enkel de applicatie hoort de data te **lezen**. (Bij OTAA in 1.0.x maakt de netwerkserver de AppSKey wel zelf aan en geeft hij die door, zie punt 11.)

## 11. Activering: ABP of OTAA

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

> ⚠️ De **AppKey gaat nooit over het netwerk**. Beide kanten hebben hem al en berekenen er dezelfde sessiesleutels mee. AppEUI en DevEUI zijn elk **64 bit**.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<SpelerSimulatie naam="lora-join" />

## 12. Praktijk: I-NUCLEO-LRWAN1 en TTN (extra info)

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

## 13. Test jezelf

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

## Opgelet: fouten in de slides

- **Slide 23:** er staat twee keer "LoRaWAN 1.0.x". De tweede moet **1.1** zijn: daar is de join gesofisticeerder.
- **Slide 17:** in de bovenste rij staat twee keer "Preamble". Het grote vak is de **PHYPayload**. FOpts is 0 tot 15 bytes (er staat 1..15).
- **Slide 16:** "868.10868.30" is **868,10 en 868,30**. "163 default + 5 optional" is **16** kanalen: **3** default + 5 optioneel, de 8 andere zijn in te stellen.
- **Slide 21 en 23:** slide 21 zegt dat enkel device en applicatie de AppKey kennen, slide 23 tekent hem bij de netwerkserver. Bij 1.0.x zit hij aan de serverkant van het netwerk, zoals op slide 23.
