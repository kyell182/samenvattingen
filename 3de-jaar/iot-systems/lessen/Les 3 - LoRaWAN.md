# Les 3: LoRaWAN

Deze les legt LoRaWAN stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 3](../Hoofdstuk%203%20-%20LoRaWAN%20-%20samenvatting.md).

Blauwe blokken met **Extra** staan niet in de slides. Ze helpen om de rest te begrijpen, maar horen niet tot de cursus.

**Na deze les kan je:**

- uitleggen wanneer je LoRaWAN kiest en wanneer niet;
- het verschil tussen LoRa en LoRaWAN uitleggen;
- het effect van de spreidingsfactor op bereik, snelheid en verbruik verklaren;
- uitrekenen hoeveel berichten een toestel per dag mag sturen;
- de weg van een bericht volgen, van sensor tot applicatie;
- de klassen A, B en C, de sleutels en de twee manieren van activeren uit elkaar houden.

## De route door deze les

```mermaid
flowchart LR
    A["Waarom<br/>1 en 2"]:::dev --> B["Radio<br/>3"]:::rad --> C["Netwerk<br/>4 tot 6"]:::srv --> D["Toestellen<br/>7 tot 9"]:::key --> E["Praktijk<br/>10 en 11"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Welk probleem lost LoRaWAN op?

Stel: een stad wil weten welke vuilnisbakken vol zijn. In honderden bakken komt een sensor. Die sensor heeft geen stopcontact, staat overal verspreid en moet maar af en toe een paar bytes melden: "ik ben voor 80 % vol".

Zo'n toestel stelt vier eisen:

| Eis | Waarom |
| --- | --- |
| Extreem weinig verbruik | Batterijen vervangen in honderden bakken is duur. |
| Kleine hoeveelheden data, sporadisch | Een vulgraad is maar enkele bytes, een paar keer per dag. |
| Groot bereik | Je wil niet in elke straat een toegangspunt hangen. |
| Lage kost | Alles wordt vermenigvuldigd met het aantal toestellen. |

Dezelfde eisen zie je bij parkeerplaatsen (vrij of bezet), luchtkwaliteit, lekdetectie in leidingen en bodemsensoren.

Een toestel met sensor dat op het netwerk zit, heet een **end device** (ook: end node).

### Waarom niet gewoon wifi of 4G?

Elke draadloze technologie maakt een afweging tussen bereik, snelheid, verbruik en kost. Je kan ze niet alle vier tegelijk winnen.

| Technologie | Bereik | Verbruik | Kost | Waarom wel of niet voor de vuilnisbak |
| --- | --- | --- | --- | --- |
| Wifi | redelijk klein | hoog | laag | De batterij is snel leeg en je hebt overal toegangspunten nodig. |
| BLE | zeer klein | laag | laag | Zuinig, maar het bereik is veel te klein. |
| Zigbee | redelijk klein | laag | laag | Zelfde probleem: te kort bereik. |
| 4G/5G | groot | hoog | hoog (abonnement) | Ver genoeg, maar te veel verbruik en een abonnement per toestel. |
| NB-IoT | groot | extreem laag | hoog (abonnement) | Technisch geschikt, maar je betaalt een abonnement. |
| LoRaWAN | groot | extreem laag | laag | Voldoet aan alle vier de eisen. |

De prijs die LoRaWAN daarvoor betaalt, is **snelheid**. Video of spraak versturen kan niet.

Zo kies je:

```mermaid
flowchart TB
    Q1{"Groot bereik<br/>nodig?"}
    Q1 -->|nee| Q2{"Veel data?"}
    Q1 -->|ja| Q3{"Veel data?"}
    Q2 -->|ja| W["Wifi"]:::rad
    Q2 -->|nee| B["BLE of Zigbee"]:::dev
    Q3 -->|ja| G["4G of 5G"]:::bad
    Q3 -->|nee| Q4{"Abonnement<br/>aanvaardbaar?"}
    Q4 -->|nee| L["LoRaWAN"]:::srv
    Q4 -->|ja| N["NB-IoT"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> [!WARNING]
> **Valkuil:** LoRaWAN en NB-IoT hebben in deze tabel hetzelfde bereik en verbruik. Het verschil is de **kost**: NB-IoT werkt met een abonnement bij een operator.

<details>
<summary>Een boer wil 40 bodemsensoren op een groot veld, zonder abonnement, die elk uur een meting sturen. Wat kies je?</summary>

- [ ] Wifi
- [x] LoRaWAN
- [ ] NB-IoT
- [ ] BLE

Groot bereik, extreem laag verbruik en geen abonnement. De metingen zijn klein, dus de lage datarate is geen probleem.

</details>

## 2. LoRa is niet hetzelfde als LoRaWAN

**Waarom het onderscheid telt:** de twee namen lijken op elkaar, maar beschrijven iets anders. Dit is een klassieke examenvraag.

- **LoRa** staat voor *Long Range*. Het is de **radiotechniek**: hoe een bit als radiosignaal door de lucht gaat. In netwerktermen is dit de **fysieke laag (PHY)**.
- **LoRaWAN** (*Wide Area Network*) is het **netwerkprotocol** daarbovenop: wie mag wanneer zenden, hoe een bericht is opgebouwd, hoe het beveiligd is. Dit is de **MAC-laag** (*Medium Access Control*).

Vergelijk het met post: LoRa is de vrachtwagen die iets vervoert, LoRaWAN zijn de afspraken over adressen, enveloppen en wie de brievenbus mag openen.

```mermaid
flowchart TB
    APP["Applicatie<br/>(jouw meting)"]:::dev
    MAC["LoRaWAN MAC<br/>klasse A, B, C"]:::srv
    MOD["LoRa-modulatie<br/>(Chirp Spread Spectrum)"]:::rad
    ISM["Regionale band<br/>EU868, EU433, US915, ..."]:::rad
    APP --> MAC --> MOD --> ISM
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

LoRa zendt in een **ISM-band**: een stuk van het frequentiespectrum dat iedereen zonder licentie mag gebruiken. Dat maakt een eigen netwerk goedkoop. Omdat iedereen die band deelt, gelden er wel regels (zie punt 5).

<details>
<summary>Twee bordjes sturen rechtstreeks LoRa-signalen naar elkaar, zonder gateway of netwerkserver. Wat gebruiken ze?</summary>

- [ ] LoRaWAN klasse C
- [ ] LoRaWAN klasse A
- [x] Enkel LoRa

LoRa is de fysieke laag. LoRaWAN is het netwerkprotocol met gateways, sleutels en klassen.

</details>

## 3. Chirps en de spreidingsfactor

### Wat is een chirp?

**Waarom:** een toestel op kilometers afstand komt heel zwak binnen, vaak tussen andere signalen en ruis. LoRa heeft een signaalvorm nodig die je dan nog herkent.

LoRa gebruikt **Chirp Spread Spectrum (CSS)**. Een **chirp** is een signaal waarvan de frequentie gelijkmatig verandert:

- een **up-chirp** gaat van lage naar hoge frequentie;
- een **down-chirp** gaat van hoge naar lage frequentie.

De chirp doorloopt de hele **bandbreedte** (in Europa meestal 125 kHz). Die chirps dragen de data. Omdat een ontvanger precies weet hoe zo'n veeg eruitziet, vindt hij hem ook terug als het signaal zwak is.

Zo ziet de frequentie van twee up-chirps eruit in de tijd: ze klimt gelijkmatig en springt dan terug.

```mermaid
xychart-beta
    title "Twee up-chirps"
    x-axis "tijd" [a, b, c, d, e, f, g, h, i, j]
    y-axis "frequentie in kHz" 0 --> 125
    line [0, 31, 62, 93, 125, 0, 31, 62, 93, 125]
```

### De spreidingsfactor (SF)

De **spreidingsfactor** bepaalt **hoe lang één chirp duurt**. Ze loopt van SF7 (snel) tot SF12 (traag).

Vergelijk het met praten. Dichtbij kan je snel praten (SF7). Naar iemand aan de overkant van een veld roep je traag en duidelijk (SF12): je wordt beter verstaan, maar één zin duurt veel langer.

| | Lage SF (SF7) | Hoge SF (SF12) |
| --- | --- | --- |
| Duur van een chirp | kort | lang |
| Datasnelheid | hoger | lager |
| Zendtijd (airtime) | kort | lang |
| Bereik en gevoeligheid | kleiner | groter |
| Verbruik per bericht | lager | hoger |

Het verbruik volgt uit de zendtijd: hoe langer de zender aanstaat, hoe meer de batterij levert.

Als vuistregel **halveert de datasnelheid bijna** bij elke stap SF omhoog, bij gelijke bandbreedte en coding rate.

> [!NOTE]
> **Extra (niet uit de slides):** één chirp (een *symbool*) duurt `2^SF / bandbreedte`. Bij 125 kHz is dat 1,024 ms voor SF7 en 32,768 ms voor SF12. Elk symbool draagt SF bits. De nuttige bitrate is `SF x bandbreedte / 2^SF x 4/5`, waarbij 4/5 de coding rate is: van elke 5 verstuurde bits zijn er 4 data, de vijfde dient voor foutcorrectie.

### Rekenvoorbeeld: 10 bytes versturen

Je stuurt 10 bytes meetdata bij 125 kHz. Met de 13 bytes die LoRaWAN eraan toevoegt, gaan er 23 bytes de lucht in.

| SF | Datasnelheid | Zendtijd | Berichten per dag bij 1 % |
| --- | --- | --- | --- |
| SF7 | 5469 bit/s | 62 ms | 14 004 |
| SF8 | 3125 bit/s | 113 ms | 7635 |
| SF9 | 1758 bit/s | 206 ms | 4197 |
| SF10 | 977 bit/s | 371 ms | 2330 |
| SF11 | 537 bit/s | 823 ms | 1049 |
| SF12 | 293 bit/s | 1483 ms | 582 |

Hetzelfde bericht duurt bij SF12 ongeveer **24 keer langer** dan bij SF7. In een grafiek zie je hoe snel de zendtijd oploopt:

```mermaid
xychart-beta
    title "Zendtijd van 10 bytes data (ms)"
    x-axis [SF7, SF8, SF9, SF10, SF11, SF12]
    y-axis "ms" 0 --> 1600
    bar [62, 113, 206, 371, 823, 1483]
```

Probeer het zelf uit:

<LoraSimulatie />

### Adaptive Data Rate (ADR)

**Waarom:** je wil niet dat elk toestel voor de zekerheid op SF12 zendt. Dat kost batterij en houdt de lucht lang bezet.

Met **ADR** wordt de snelheid aangepast aan de verbinding: een toestel dicht bij de gateway gebruikt een lage SF, een toestel ver weg een hoge SF.

```mermaid
flowchart LR
    U["Uplink komt aan"]:::dev --> Q{"Hoe sterk<br/>is het signaal?"}
    Q -->|sterk| L["Lagere SF<br/>sneller, zuiniger"]:::srv
    Q -->|zwak| H["Hogere SF<br/>trager, verder"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

> [!NOTE]
> **Extra (niet uit de slides):** de netwerkserver beslist dit op basis van de signaalkwaliteit van de laatste uplinks. ADR werkt goed bij een toestel dat stilstaat. Bij een bewegend toestel verandert de verbinding te snel.

> [!WARNING]
> **Valkuilen**
>
> - Een **hoge** SF is niet "sneller". Ze is trager, maar reikt verder.
> - Een hogere SF verhoogt het zendvermogen niet. Het toestel zendt **langer**, en daardoor verbruikt het meer.

<details>
<summary>Een toestel schakelt van SF9 naar SF10. Wat gebeurt er?</summary>

- [ ] De datarate verdubbelt en het bereik daalt
- [x] De zendtijd wordt bijna dubbel zo lang en het bereik stijgt
- [ ] Het zendvermogen stijgt

Elke stap omhoog halveert de datarate ongeveer. Het toestel zendt langer, niet harder.

</details>

## 4. De architectuur: de weg van een bericht

**Waarom:** een sensor op batterij kan geen internetverbinding onderhouden. Daarom doet het toestel zo weinig mogelijk en neemt de infrastructuur de rest over.

```mermaid
flowchart LR
    D["End device<br/>(sensor)"]:::dev -.->|"LoRa radio"| G1["Gateway 1"]:::rad
    D -.->|"LoRa radio"| G2["Gateway 2"]:::rad
    G1 -->|"IP"| N["Netwerkserver"]:::srv
    G2 -->|"IP"| N
    N -->|"TCP/IP met TLS"| A["Applicatieserver"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

| Onderdeel | Taak |
| --- | --- |
| **End device** | Meet en zendt. Slaapt de rest van de tijd. |
| **Gateway** (concentrator) | Vangt radioberichten op en stuurt ze door over IP (ethernet, wifi of 4G). |
| **Netwerkserver** | Beheert het netwerk: controleert of een bericht echt is en stuurt het naar de juiste applicatie. |
| **Applicatieserver** | Ontsleutelt de data en doet er iets mee: tonen, opslaan, een melding sturen. |

De **gateway** heeft drie taken:

1. pakketten van veel end devices groeperen en doorsturen naar de netwerkserver;
2. tegelijk luisteren op verschillende frequentiekanalen en met verschillende SF's;
3. vertalen tussen radiosignalen (RF) en IP-pakketten.

Een toestel is **niet aan één gateway gekoppeld**. Het zendt, en elke gateway in de buurt die het hoort, stuurt het bericht door.

> [!NOTE]
> **Extra (niet uit de slides):** de netwerkserver ontvangt daardoor soms dubbele exemplaren en gooit die weg. De gateway kijkt niet in het bericht, hij geeft het enkel door.

Eén bericht, twee gateways:

```mermaid
sequenceDiagram
    participant D as End device
    participant G1 as Gateway 1
    participant G2 as Gateway 2
    participant N as Netwerkserver
    participant A as Applicatie
    D-)G1: LoRa: "bak 80 % vol"
    D-)G2: hetzelfde radiosignaal
    G1->>N: doorsturen via IP
    G2->>N: doorsturen via IP
    Note over N: dubbel exemplaar weggooien,<br/>MIC controleren
    N->>A: één bericht
```

<details>
<summary>Gateway 1 en gateway 2 ontvangen allebei dezelfde uplink. Wat gebeurt er?</summary>

- [ ] De berichten storen elkaar
- [ ] De applicatie krijgt het twee keer
- [x] Beide sturen door en de netwerkserver verwerkt het één keer

Een toestel is niet aan één gateway gekoppeld. Twee ontvangers verhogen de kans dat het bericht aankomt.

</details>

## 5. Regels voor de ether in Europa

**Waarom:** de ISM-band is gratis en gedeeld. Zonder regels zou één druk toestel alle andere blokkeren.

### Duty cycle

De **duty cycle** is het percentage van de tijd dat een toestel mag zenden. In de EU868-band is dat doorgaans **minder dan 1 %**.

`maximale zendtijd per dag = 86 400 s x duty cycle`

| Duty cycle | Zendtijd per dag |
| --- | --- |
| 0,1 % | 86 s |
| 1 % | 864 s |
| 10 % | 8640 s |

**Rekenvoorbeeld.** Een bericht is 2 s in de lucht, de duty cycle is 1 %.

1. Zendtijd per dag: 86 400 x 0,01 = 864 s.
2. Aantal berichten: 864 / 2 = 432 per dag.
3. Gemiddelde tussentijd: 86 400 / 432 = 200 s.

Bij 1 % ziet een dag er zo uit: een heel klein stukje zenden, de rest zwijgen.

```mermaid
%%{init: {"themeVariables": {"pie1": "#3b82f6", "pie2": "#f97316", "pie3": "#a855f7", "pie4": "#22c55e"}}}%%
pie showData
    title Seconden per dag bij 1 %
    "Mag zenden" : 864
    "Moet zwijgen" : 85536
```

Met berichten van 2 s wordt dat dit ritme:

```mermaid
flowchart LR
    Z1["zenden<br/>2 s"]:::bad --> S1["zwijgen<br/>198 s"]:::dev --> Z2["zenden<br/>2 s"]:::bad --> S2["zwijgen<br/>198 s"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> [!NOTE]
> **Extra (niet uit de slides):** na een uitzending van duur `t` moet je bij 1 % nog `99 x t` zwijgen. Na een bericht van 1,48 s (SF12) is dat ongeveer 147 s. Daarnaast heeft het gratis netwerk TTN een eigen, strengere afspraak (*fair use*): 30 s uplink-zendtijd per toestel per dag. Voor het bericht van 10 bytes op SF12 zijn dat maar 20 berichten per dag.

### Dwell time (vooral in de VS)

De **dwell time** beperkt hoe lang je **na elkaar** op één kanaal mag zenden: in de VS maximaal 400 ms. Europa heeft geen dwell time, maar wel de duty cycle.

### De belangrijkste EU868-waarden

| Parameter | Waarde |
| --- | --- |
| Frequentieband | 863 tot 870 MHz |
| Verplichte join-kanalen | 868,10 / 868,30 / 868,50 MHz |
| Verplichte data rates | DR0 tot DR5 |
| Maximaal vermogen | +16 dBm EIRP (40 mW) of +14 dBm ERP (25 mW) |
| Standaard RX2 | 869,525 MHz op DR0 (SF12, 125 kHz) |

Een **data rate (DR)** is een vaste combinatie van spreidingsfactor en bandbreedte.

> [!NOTE]
> **Extra (niet uit de slides):** in EU868 is DR0 = SF12, DR1 = SF11, DR2 = SF10, DR3 = SF9, DR4 = SF8 en DR5 = SF7, telkens bij 125 kHz. Een **hoger** DR-nummer is dus een **lagere** SF.

> [!WARNING]
> **Valkuil:** duty cycle en dwell time niet verwisselen. Duty cycle is een **percentage** over langere tijd (EU), dwell time is een **maximale duur** per uitzending op een kanaal (VS).

<details>
<summary>Een bericht duurt 1,5 s. Hoe vaak mag je het per dag sturen bij een duty cycle van 0,1 %?</summary>

- [ ] 576 keer
- [x] 57 keer
- [ ] 86 keer

86 400 x 0,001 = 86,4 s zendtijd per dag, en 86,4 / 1,5 = 57,6.

</details>

## 6. Berichten: richting en opbouw

### Uplink en downlink

| Richting | Van en naar | Via |
| --- | --- | --- |
| **Uplink** | end device naar netwerkserver | één of meerdere gateways |
| **Downlink** | netwerkserver naar één end device | één gateway |

Uplink is de normale richting. LoRaWAN is **asynchroon** verdeeld: een toestel heeft veel meer uplink- dan downlinkcapaciteit.

### Opbouw van een databericht

**Waarom:** de ontvanger moet weten van wie het bericht komt, of het niet gewijzigd is en voor welke toepassing het dient. Daarom zit je meting verpakt in lagen, zoals een brief in een envelop in een postzak.

```mermaid
flowchart TB
    PHY["Radio<br/>Preamble, PHDR, PHDR_CRC,<br/>PHYPayload, CRC"]:::rad
    PP["PHYPayload<br/>MHDR (1), MACPayload,<br/>MIC (4)"]:::srv
    MP["MACPayload<br/>FHDR, FPort (0 of 1),<br/>FRMPayload"]:::srv
    FH["FHDR<br/>DevAddr (4), FCtrl (1),<br/>FCnt (2), FOpts (0 tot 15)"]:::neu
    PHY -->|"bevat"| PP -->|"bevat"| MP -->|"bevat"| FH
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

De getallen tussen haakjes zijn bytes.

| Veld | Betekenis |
| --- | --- |
| **MHDR** | header die zegt welk soort bericht het is |
| **DevAddr** | adres van het toestel in het netwerk |
| **FCnt** | teller van de berichten |
| **FPort** | poort: voor welk deel van de applicatie de data is |
| **FRMPayload** | jouw eigen data, versleuteld |
| **MIC** | *Message Integrity Code*, om te controleren dat niets gewijzigd is |

**Rekenvoorbeeld.** Tel de vaste velden op zonder FOpts: MHDR 1 + DevAddr 4 + FCtrl 1 + FCnt 2 + FPort 1 + MIC 4 = **13 bytes**. Bij 10 bytes meetdata verstuur je dus 23 bytes. Meer dan de helft is verpakking. Bundel metingen daarom liever in één bericht dan er veel kleine te sturen.

De **payload is beperkt**: volgens de slides 51 tot 241 bytes.

> [!NOTE]
> **Extra (niet uit de slides):** hoeveel je precies mag, hangt af van de data rate. Bij de trage data rates (hoge SF) is het maximum het kleinst, omdat een lang bericht daar heel lang in de lucht zou zijn. De teller FCnt beschermt ook tegen *replay*: een opgenomen bericht opnieuw uitzenden wordt geweigerd.

Zo verdeeld zien die 23 bytes eruit:

```mermaid
%%{init: {"themeVariables": {"pie1": "#3b82f6", "pie2": "#f97316", "pie3": "#a855f7", "pie4": "#22c55e"}}}%%
pie showData
    title Bytes in de lucht bij 10 bytes data
    "Jouw data" : 10
    "DevAddr, FCtrl, FCnt" : 7
    "MIC" : 4
    "MHDR en FPort" : 2
```

<BerichtOntleden />

<details>
<summary>Waarom is één bericht van 20 bytes zuiniger dan vier berichten van 5 bytes?</summary>

- [x] Elk bericht sleept zijn eigen velden en preamble mee
- [ ] Kleine berichten krijgen een hogere SF
- [ ] Vier berichten gebruiken vier gateways

Elk bericht heeft minstens 13 bytes LoRaWAN-velden, dus vier berichten betalen die vier keer.

</details>

## 7. Klassen A, B en C: wanneer luistert het toestel?

**Waarom:** luisteren kost stroom. Een toestel dat altijd luistert, kan je op elk moment iets sturen, maar zijn batterij is snel leeg. De drie klassen zijn drie keuzes in die afweging.

### Klasse A: alleen na zelf zenden

Het toestel zendt wanneer het wil. Daarna opent het twee korte ontvangstvensters, **RX1** en **RX2**, op vaste momenten na de uplink. Daarbuiten slaapt de radio.

Gevolg: wil de server iets sturen, dan moet hij **wachten tot het toestel zelf iets zendt**.

```mermaid
sequenceDiagram
    participant D as End device
    participant N as Netwerk
    D->>N: uplink
    Note over D: wacht (RX1 Delay)
    N-->>D: RX1: mogelijke downlink
    Note over D: wacht (RX2 Delay)
    N-->>D: RX2: tweede kans
    Note over D: slaapt tot de volgende uplink
```

> [!NOTE]
> **Extra (niet uit de slides):** standaard opent RX1 1 s na de uplink en RX2 na 2 s.

### Klasse B: op afgesproken momenten

Klasse B doet alles van klasse A en voegt **geplande ontvangstvensters** toe: de **ping slots**. De gateway zendt regelmatig een **beacon**, een tijdsignaal waarmee het toestel zijn klok gelijkzet. Zo weten beide kanten precies wanneer een ping slot opengaat.

> [!NOTE]
> **Extra (niet uit de slides):** de beacon komt elke 128 seconden.

### Klasse C: altijd

Klasse C doet alles van klasse A, maar **houdt de ontvanger open** zolang het toestel niet zelf zendt. RX2 blijft open tot de volgende uplink. Een downlink komt dus bijna meteen aan, maar het verbruik is hoog.

Naast elkaar in de tijd (rood is zenden, de andere blokken zijn luisteren):

```mermaid
---
displayMode: compact
config:
  gantt:
    barHeight: 36
    barGap: 10
    fontSize: 14
    sectionFontSize: 15
    useWidth: 700
---
gantt
    dateFormat x
    axisFormat %L
    section Klasse A
    Uplink     :crit, 0, 20
    RX1        :active, 40, 48
    RX2        :active, 62, 70
    section Klasse B
    Beacon     :done, 0, 10
    Ping slot  :active, 14, 24
    Uplink     :crit, 30, 46
    RX1        :active, 56, 64
    RX2        :active, 74, 82
    section Klasse C
    Uplink     :crit, 0, 20
    RX2        :active, 20, 40
    RX1        :active, 40, 52
    RX2 open tot volgende uplink :active, 52, 98
```

<KlassenSimulatie />

### Vergelijking

| | Klasse A | Klasse B | Klasse C |
| --- | --- | --- | --- |
| Luistert | na eigen uplink | ook in ping slots | altijd, behalve tijdens zenden |
| Verbruik | laagst | middel | hoogst |
| Wachttijd downlink | tot de volgende uplink | voorspelbaar | bijna geen |
| Voorbeeld | bodemsensor op batterij | klep die op vaste momenten bediend wordt | straatlamp op netstroom |

Welke klasse kies je?

```mermaid
flowchart TB
    Q1{"Moet een commando<br/>bijna meteen aankomen?"}
    Q1 -->|ja| C["Klasse C<br/>netstroom"]:::bad
    Q1 -->|nee| Q2{"Moet het op voorspelbare<br/>momenten aankomen?"}
    Q2 -->|ja| B["Klasse B<br/>beacon en ping slots"]:::rad
    Q2 -->|nee| A["Klasse A<br/>zuinigst"]:::srv
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> [!TIP]
> **Ezelsbrug:** **A** = *All* (de basis die elk toestel kan), **B** = *Beacon*, **C** = *Continu*.

> [!WARNING]
> **Valkuil:** klasse B en C **vervangen** klasse A niet, ze breiden die uit.

<details>
<summary>Een sirene op netstroom moet binnen enkele seconden afgaan na een commando. Welke klasse kies je?</summary>

- [ ] Klasse A
- [ ] Klasse B
- [x] Klasse C

Klasse C luistert altijd. Het hoge verbruik is geen probleem op netstroom.

</details>

## 8. Beveiliging: twee sessiesleutels

**Waarom:** iedereen met een ontvanger kan radiosignalen opvangen. Je wil dat een buitenstaander de data niet kan lezen en geen berichten kan vervalsen.

Alle sleutels zijn **128 bit** (AES). Er zijn twee verschillende taken, met elk een eigen **sessiesleutel**:

| Sleutel | Tussen | Taak |
| --- | --- | --- |
| **NwkSKey** (*Network Session Key*) | toestel en netwerkserver | nagaan dat het bericht echt en ongewijzigd is, via de MIC |
| **AppSKey** (*Application Session Key*) | toestel en applicatieserver | de data versleutelen |
| **AppKey** (*Application Key*) | vaste sleutel van het toestel | bij OTAA de twee sessiesleutels afleiden |

Sessiesleutels zijn **uniek per toestel en per sessie**.

```mermaid
flowchart LR
    D["End device"]:::dev
    N["Netwerkserver<br/>controleert de MIC"]:::srv
    A["Applicatieserver<br/>leest de data"]:::srv
    D -->|"bericht met MIC"| N
    N -->|"versleutelde data"| A
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
```

Wat een afluisteraar tegenkomt:

```mermaid
flowchart LR
    E["Buitenstaander<br/>vangt het signaal op"]:::bad
    E -->|"wil lezen"| L["Geen AppSKey:<br/>data onleesbaar"]:::key
    E -->|"wil aanpassen"| W["Geen NwkSKey:<br/>MIC klopt niet"]:::key
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

Door de taken te scheiden, kan het netwerk een bericht controleren en doorsturen terwijl de inhoud enkel voor de applicatie bedoeld is. Dat heet **end-to-end** beveiliging tussen toestel en applicatieserver.

> [!WARNING]
> **Valkuil:** **Nwk**SKey hoort bij **integriteit** (MIC), **App**SKey bij **geheimhouding** (versleutelen).

<details>
<summary>Iemand past onderweg enkele bytes van een bericht aan. Wat merkt dat op?</summary>

- [ ] De AppSKey versleutelt opnieuw
- [x] De MIC, gecontroleerd met de NwkSKey
- [ ] De teller FPort

De Message Integrity Code klopt niet meer.

</details>

## 9. Een toestel activeren: ABP of OTAA

**Waarom:** voor een toestel berichten kan sturen, moeten beide kanten dezelfde sessiesleutels hebben. Er zijn twee manieren om daaraan te komen.

- **ABP** (*Activation By Personalization*): je zet NwkSKey en AppSKey **vooraf vast** in het toestel. Het kan meteen zenden.
- **OTAA** (*Over-The-Air Activation*): het toestel voert eerst een **join** uit. Bij elke nieuwe verbinding ontstaan **nieuwe** sessiesleutels.

| | ABP | OTAA |
| --- | --- | --- |
| Sessiesleutels | vast in het toestel | nieuw bij elke join |
| Join nodig | nee | ja |
| Veiligheid | lager | hoger |

Bij ABP blijft een gelekte sleutel bruikbaar tot je het toestel zelf aanpast. Daarom kies je normaal **OTAA**.

De twee wegen naar een eerste bericht:

```mermaid
flowchart TB
    subgraph ABP
        direction LR
        P1["Sleutels in het<br/>toestel zetten"]:::key --> P2["Meteen zenden"]:::srv
    end
    subgraph OTAA
        direction LR
        O1["AppKey in het<br/>toestel zetten"]:::key --> O2["Join-request"]:::rad --> O3["Join-accept"]:::rad --> O4["Nieuwe sleutels"]:::key --> O5["Zenden"]:::srv
    end
    ABP ~~~ OTAA
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

### De join stap voor stap (LoRaWAN 1.0.x)

Vooraf kennen zowel het toestel als de serverkant de **AppKey**.

```mermaid
sequenceDiagram
    participant D as End device
    participant N as Netwerkserver
    participant A as Applicatieserver
    D->>N: 1. Join-request (AppEUI, DevEUI)
    Note over N: 2. maakt AppSKey en NwkSKey
    N->>D: 3. Join-accept
    N->>A: 4. geeft de AppSKey door
    Note over N: houdt de NwkSKey zelf
    Note over D: 5. berekent dezelfde sleutels
```

<JoinStappen />

- **DevEUI**: unieke code van 64 bit voor het toestel.
- **AppEUI** (in TTN: **JoinEUI**): code van 64 bit voor de applicatie.
- De **AppKey gaat nooit over de lucht**. Beide kanten berekenen er dezelfde sessiesleutels mee.

Deze werkwijze is die van versie 1.0.x. In 1.1 is ze uitgebreider.

> [!WARNING]
> **Valkuil:** in de join-request zitten AppEUI en DevEUI, **niet** de AppKey en ook geen sessiesleutels.

<details>
<summary>Waarom moeten de sessiesleutels bij OTAA niet over de lucht?</summary>

- [ ] Ze staan al vast in het toestel
- [ ] Ze zijn niet geheim
- [x] Beide kanten berekenen ze zelf met de AppKey

Toestel en server kennen allebei de AppKey en leiden daar dezelfde sleutels uit af.

</details>

## 10. Voordelen, beperkingen en netwerken

### Voordelen

- **Verbruik:** tot 10 jaar op één knoopcelbatterij.
- **Bereik:** ongeveer 3 km in een stad tot ruim 10 km op het platteland.
- **Binnenshuis:** ongeveer 500 m, ook over meerdere verdiepingen.
- **Geen licentiekosten:** de band is vrij.
- **Geolocatie zonder gps:** met **3 gateways** kan het netwerk de positie van een toestel bepalen.
- **Capaciteit:** miljoenen berichten van duizenden gateways.
- **Beveiliging:** end-to-end met AES-128.
- **Verder:** firmware-updates via de ether, roaming tussen netwerken, certificering door de LoRa Alliance en een groot aanbod aan hardware.

Die cijfers gelden niet tegelijk. Tien jaar batterij haal je met weinig en korte berichten, niet bij een toestel dat vaak op SF12 zendt. Het bereik hangt sterk af van de hoogte van de antenne en van wat ertussen staat.

### Beperkingen

- Kleine payload: 51 tot 241 bytes.
- Lage datasnelheid: 250 bit/s tot 5 kbit/s bij 125 kHz, en 11 kbit/s bij 250 kHz met SF7.
- Regels per regio: andere frequenties, duty cycle (EU) of dwell time (VS).
- Veel meer uplink dan downlink.

### Openbaar of privaat netwerk

| Netwerk | Kenmerk |
| --- | --- |
| **The Things Network (TTN)** | publiek, door de community beheerd, gratis |
| **The Things Industries (TTI)** | privaat, voor bedrijven, betalend |
| **ChirpStack** | je host alles zelf |

```mermaid
flowchart TB
    Q{"Wie beheert<br/>het netwerk?"}
    Q -->|"de community, gratis"| T["TTN"]:::srv
    Q -->|"een bedrijf, betalend"| I["TTI"]:::rad
    Q -->|"jijzelf"| C["ChirpStack"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

Andere voorbeelden zijn Datacake en LORIOT.

<details>
<summary>Welk toepassingsgebied past niet bij LoRaWAN?</summary>

- [ ] Een lekdetector in een leiding
- [x] Een bewakingscamera met livebeeld
- [ ] Een parkeersensor

De datarate is veel te laag voor video en de payload en zendtijd zijn beperkt.

</details>

## 11. Praktijk: I-NUCLEO-LRWAN1 en TTN

Dit deel komt uit de extra slides.

### De opstelling

Een **STM32F746G-bord** stuurt **AT-commando's** (tekstcommando's) over een seriële verbinding naar de LoRa-uitbreidingsprint **I-NUCLEO-LRWAN1**.

```mermaid
flowchart TB
    PC["PC met PuTTY"]:::neu <-->|"USART1"| F7["STM32F746G"]:::dev
    F7 <-->|"USART6"| L["I-NUCLEO-LRWAN1"]:::rad
    L -.->|"LoRa"| G["Gateway"]:::rad
    G --> T["TTN"]:::srv
    T <-->|"MQTT"| M["Node-RED of MQTTBox"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
```

### Aansluitschema

De shield past op de Arduino-connectoren. De STM32 geeft door wat de PC typt, en omgekeerd:

```mermaid
flowchart LR
    subgraph P["PC via ST-LINK"]
        pr["ontvangt"]:::neu
        pt["verzendt"]:::neu
    end
    subgraph F["STM32F746G Discovery"]
        a9["PA9: USART1 TX"]:::dev
        b7["PB7: USART1 RX"]:::dev
        c6["D1: PC6, USART6 TX"]:::dev
        c7["D0: PC7, USART6 RX"]:::dev
    end
    subgraph L["I-NUCLEO-LRWAN1"]
        lr["D1: RX van de module"]:::rad
        lt["D0: TX van de module"]:::rad
    end
    pr ---|"USB"| a9
    pt ---|"USB"| b7
    c6 ---|"commando's"| lr
    c7 ---|"antwoorden"| lt
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef neu fill:#f1f5f9,stroke:#64748b,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> [!TIP]
> **TX gaat altijd naar RX**: wat de ene kant verzendt, ontvangt de andere. Voeding en massa komen mee via de Arduino-connectoren.

Problemen met de seriële verbinding:

| Probleem | Oorzaak | Oplossing |
| --- | --- | --- |
| Loopt vast bij `AT+VER` | *overrun*: tekens komen sneller binnen dan ze gelezen worden | overrun-controle uitzetten in CubeMX |
| Tekens gaan verloren met een RTOS | een andere thread is bezig | ontvangen met **interrupts** |
| Tegelijk zenden en ontvangen met interrupts loopt fout | | rechtstreeks naar het register **TDR** schrijven |

### Stap 1: de radio testen zonder netwerk

Twee bordjes sturen rechtstreeks LoRa naar elkaar, dus zonder LoRaWAN. Beide krijgen dezelfde radio-instellingen (onder andere 868 MHz en SF7).

| Ontvanger | Zender |
| --- | --- |
| `ATZ` | `ATZ` |
| `AT+DEFMODE=0` | `AT+DEFMODE=0` |
| `AT+RF=20,868000000,7,0,1,1,8,0` | `AT+RF=20,868000000,7,0,1,1,8,0` |
| `AT+DEFMODE=5` (luisteren) | `AT+DEFMODE=4` (pakket testen) |
| | `AT+TXT=1,01FEDCA987` |

De ontvanger toont dan `+RCV=0,5,01FEDCA987`: 5 bytes ontvangen.

### Stap 2: het toestel registreren in TTN

```mermaid
flowchart LR
    A["Applicatie<br/>maken"]:::srv --> B["End device<br/>toevoegen"]:::srv --> C["DevEUI van het<br/>bord opvragen"]:::dev --> D["AppKey<br/>genereren"]:::key --> E["Join"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

1. Maak in de TTN-console een **applicatie** aan.
2. Voeg een **end device** toe: frequentieplan Europe 863-870 MHz, LoRaWAN 1.0.1.
3. Vraag de **DevEUI** van het bord op met `AT+EUI`.
4. Vul JoinEUI (in de slides allemaal nullen), DevEUI en een gegenereerde **AppKey** in.

De AppKey is geheim. Zet ze niet in code die je op GitHub plaatst.

### Stap 3: joinen via OTAA

```text
AT+NTYP=1
AT+DR=3
AT+RX2DR=3
AT+DC=0
AT+APPEUI=<JoinEUI uit TTN>
AT+AK=<AppKey uit TTN>
AT+JOIN=1
```

| Commando | Betekenis |
| --- | --- |
| `AT+NTYP` | type netwerk instellen |
| `AT+DR=3` | data rate 3 (SF9) |
| `AT+RX2DR=3` | data rate van het venster RX2 |
| `AT+DC=0` | duty cycle-controle uitschakelen |
| `AT+JOIN=1` | joinen |

Lukt het, dan verschijnt `+JoinAccepted` en zie je in de console de join-request en join-accept.

> [!NOTE]
> **Extra (niet uit de slides):** `AT+DC=0` schakelt enkel de controle in de module uit. De wettelijke duty cycle blijft gelden, dus gebruik dit alleen om kort te testen.

### Stap 4: data versturen en ontvangen

`AT+SEND=<poort>,<payload in hex>,<ack>`

- **ack 0** = *unconfirmed*: je verwacht geen bevestiging.
- **ack 1** = *confirmed*: je vraagt een bevestiging.
- De payload is maximaal 64 bytes.

Via **MQTT** krijg je de berichten in je eigen programma:

| Doel | Topic |
| --- | --- |
| Alles ontvangen | `#` |
| Uplinks van één toestel | `v3/{application_id}/devices/{device_id}/up` |
| Downlink versturen | `v3/{application_id}/devices/{device_id}/down/push` |

Je verbindt met `eu1.cloud.thethings.network` op poort 1883, met de gebruikersnaam `<applicatie>@ttn` en een **API key** als wachtwoord.

```mermaid
sequenceDiagram
    participant B as Bord
    participant T as TTN
    participant M as MQTT-client
    B->>T: AT+SEND (uplink)
    T->>M: topic .../up (Base64)
    M->>T: publish op .../down/push
    Note over T: klasse A: bericht wacht
    B->>T: volgende AT+SEND
    T->>B: +RCV=15,3,0A10FF
```

In de MQTT-berichten staat de payload (`frm_payload`) in **Base64**, niet in hex. De downlink publiceer je zo:

```json
{
  "downlinks": [{
    "f_port": 15,
    "frm_payload": "ChD/",
    "priority": "NORMAL"
  }]
}
```

`ChD/` is Base64 voor de bytes `0A 10 FF`. Het bord toont dan `+RCV=15,3,0A10FF`: poort 15, 3 bytes.

Die downlink komt **niet meteen** aan. Het bord is een klasse A-toestel, dus TTN wacht tot het bord zelf een uplink stuurt.

<details>
<summary>Je publiceert een downlink in MQTTBox, maar het bord ontvangt niets. Alles is juist ingesteld. Wat vergeet je?</summary>

- [ ] Het bord opnieuw te registreren
- [x] Eerst een uplink te sturen
- [ ] De payload in hex te zetten

Het bord is klasse A en luistert enkel vlak na een eigen uplink.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| IoT | Internet of Things | apparaten en sensoren op een netwerk |
| LoRa | Long Range | de radiotechniek |
| LoRaWAN | Long Range Wide Area Network | het netwerkprotocol bovenop LoRa |
| NB-IoT | Narrowband IoT | zuinig netwerk met groot bereik via een operator, met abonnement |
| BLE | Bluetooth Low Energy | zuinige Bluetooth met klein bereik |
| Zigbee |  | zuinig netwerk met klein bereik, onder andere voor domotica |
| 4G / 5G | vierde en vijfde generatie mobiel netwerk | snel en ver, maar veel verbruik |
| CSS | Chirp Spread Spectrum | modulatie met stijgende en dalende frequentie |
| SF | Spreading Factor | bepaalt hoe lang een chirp duurt |
| ADR | Adaptive Data Rate | past de snelheid aan de verbinding aan |
| DR | Data Rate | vaste combinatie van SF en bandbreedte |
| ISM-band | Industrial, Scientific and Medical | frequentieband zonder licentie |
| MAC | Medium Access Control | laag die regelt wie wanneer zendt |
| PHY | Physical Layer | de radio zelf |
| RF | Radio Frequency | radiosignaal |
| EIRP / ERP | Effective (Isotropic) Radiated Power | uitgestraald vermogen van zender en antenne samen |
| RX / TX | Receive / Transmit | ontvangen / zenden |
| MIC | Message Integrity Code | controle dat een bericht niet gewijzigd is |
| NwkSKey | Network Session Key | sleutel voor de integriteit |
| AppSKey | Application Session Key | sleutel om de data te versleutelen |
| AppKey | Application Key | vaste sleutel om bij OTAA de sessiesleutels af te leiden |
| AES | Advanced Encryption Standard | versleutelingsmethode |
| ABP | Activation By Personalization | sleutels vooraf in het toestel |
| OTAA | Over-The-Air Activation | nieuwe sleutels via een join |
| DevEUI / AppEUI | Extended Unique Identifier | code van 64 bit voor het toestel en de applicatie |
| TTN / TTI | The Things Network / The Things Industries | gratis publiek / betalend privaat netwerk |
| MQTT | Message Queuing Telemetry Transport | licht protocol met publiceren en abonneren |

## Kort overzicht

| Vraag | Antwoord in één zin |
| --- | --- |
| LoRa of LoRaWAN? | LoRa is de radio, LoRaWAN het protocol erboven. |
| Wat doet de SF? | Hoger is verder, maar trager en meer verbruik. |
| Hoeveel mag ik zenden? | 86 400 s x duty cycle per dag. |
| Wie luistert wanneer? | A na zelf zenden, B ook op vaste momenten, C altijd. |
| Welke sleutel doet wat? | NwkSKey controleert, AppSKey versleutelt. |
| ABP of OTAA? | ABP heeft vaste sleutels, OTAA maakt er nieuwe bij elke join. |

Test jezelf verder met de [tien vragen in de samenvatting](../Hoofdstuk%203%20-%20LoRaWAN%20-%20samenvatting.md) of in de oefenmodus van de site.
