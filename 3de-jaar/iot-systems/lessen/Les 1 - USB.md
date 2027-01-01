# Les 1: USB

Deze les legt USB stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 1](../samenvattingen/Hoofdstuk%201%20-%20USB%20-%20samenvatting.md).

Blauwe blokken met **Extra** staan niet in de slides.

**Na deze les kan je:**

- uitleggen hoe de bus is opgebouwd en wie er de baas is;
- verklaren hoe een host de snelheid van een apparaat herkent;
- een bitreeks in NRZI met bit stuffing omzetten;
- een transfer opsplitsen in transacties en pakketten;
- het juiste transfertype kiezen;
- de descriptors en de stappen van de enumeratie in volgorde zetten.

## De route door deze les

```mermaid
flowchart LR
    A["Bus en kabel<br/>1 tot 3"]:::rad --> B["Signalen<br/>4 en 5"]:::bad --> C["Data<br/>6 en 7"]:::dev --> D["Zelfbeschrijving<br/>8"]:::key --> E["Insteken<br/>9"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Waarom bestaat USB?

Vroeger had een pc een aparte aansluiting voor bijna elk soort toestel: een voor het toetsenbord, een voor de muis, een voor de printer. Fabrikanten bedachten er nog eigen poorten bij.

**USB** (*Universal Serial Bus*) vervangt die door één aansluiting. De standaard wordt beheerd door **USB-IF**. De ontwerpers wilden vijf dingen:

| Doel | Wat je ervan merkt |
| --- | --- |
| Goedkoop | Zelfs een muis van een paar euro heeft USB. |
| Niet fout aan te sluiten | De stekker past maar op de juiste manier. |
| Meerdere apparaten tegelijk | Via hubs hang je er veel aan. |
| Snel genoeg | Ook printers en harde schijven. |
| Voeding via de kabel | Bij USB 2.0 tot 500 mA bij 5 V. |

**Serieel** betekent dat de bits na elkaar over de lijn gaan.

### Versies

| Versie | Jaar | Naam | Snelheid |
| --- | --- | --- | --- |
| 1.0 en 1.1 | 1996 en 1998 | LowSpeed en FullSpeed | 1,5 en 12 Mbit/s |
| 2.0 | 2000 | HighSpeed | 480 Mbit/s |
| 3.0 (= 3.2 Gen 1) | 2008 | SuperSpeed | 5 Gbit/s |
| 3.1 (Gen 2) | 2013 | SuperSpeed+ | 10 Gbit/s |
| 3.2 (twee lanes) | 2017 | SuperSpeed+ | 20 Gbit/s |
| USB4 | 2019 | | 40 Gbit/s |

```mermaid
xychart-beta
    title "Snelheid per versie (Gbit/s)"
    x-axis ["2.0", "3.0", "3.1", "3.2", "USB4"]
    y-axis "Gbit/s" 0 --> 40
    bar [0.48, 5, 10, 20, 40]
```

**USB4** loopt altijd over een **USB-C**-kabel en **tunnelt** andere protocollen: USB3, DisplayPort (beeld) en PCIe gaan door dezelfde kabel.

```mermaid
flowchart LR
    U["USB3"]:::dev --> R["USB4-router"]:::rad
    D["DisplayPort"]:::dev --> R
    P["PCIe"]:::dev --> R
    R ==>|"één USB-C-kabel"| T["USB4-router"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

**Thunderbolt 4** gebruikt dezelfde stekker, maar eist meer: altijd minstens 40 Gbit/s (USB4: 20), twee 4K-schermen (USB4: één scherm) en een verplichte certificering.

> [!WARNING]
> **Valkuil:** USB-C is de **vorm van de stekker**, niet de snelheid. Een USB-C-kabel kan ook maar USB 2.0 zijn.

<details>
<summary>Welke versie haalt voor het eerst 480 Mbit/s?</summary>

- [ ] USB 1.1
- [x] USB 2.0
- [ ] USB 3.0

USB 2.0 voerde HighSpeed in. SuperSpeed (5 Gbit/s) kwam pas met USB 3.0.

</details>

### Test jezelf

<details>
<summary>Waarvoor staat de afkorting USB?</summary>

- [ ] Universal Signal Board
- [x] Universal Serial Bus
- [ ] Unified System Bus

USB vervangt een reeks aparte aansluitingen door een enkele.

</details>

<details>
<summary>Wat betekent het woord serieel in USB?</summary>

- [ ] De apparaten staan in serie geschakeld voor de voeding
- [x] De bits gaan na elkaar over de lijn
- [ ] Alle bits gaan tegelijk over evenveel draden

Serieel is bit na bit.

</details>

<details>
<summary>Welke organisatie beheert de USB-standaard?</summary>

- [ ] IEEE
- [ ] De LoRa Alliance
- [x] USB-IF

USB-IF staat voor USB Implementers Forum.

</details>

<details>
<summary>Welke snelheid haalt USB 1.1 op zijn hoogst?</summary>

- [ ] 1,5 Mbit/s
- [x] 12 Mbit/s (FullSpeed)
- [ ] 480 Mbit/s

1.0 en 1.1 kennen LowSpeed (1,5) en FullSpeed (12 Mbit/s).

</details>

<details>
<summary>Welke naam en snelheid horen bij USB 3.0?</summary>

- [ ] HighSpeed, 480 Mbit/s
- [x] SuperSpeed, 5 Gbit/s
- [ ] SuperSpeed+, 20 Gbit/s

USB 3.0 heet ook 3.2 Gen 1.

</details>

<details>
<summary>Over welk type kabel loopt USB4 altijd?</summary>

- [ ] Micro-USB
- [ ] USB-A
- [x] USB-C

USB4 gebruikt altijd USB-C.

</details>

<details>
<summary>Wat betekent het dat USB4 andere protocollen tunnelt?</summary>

- [x] USB3, DisplayPort en PCIe gaan samen door dezelfde kabel
- [ ] Elk protocol krijgt een eigen host
- [ ] De kabel wordt fysiek opgesplitst in drie kabels

Tunnelen is het meevervoeren van ander verkeer over dezelfde verbinding.

</details>

<details>
<summary>Wat eist Thunderbolt 4 meer dan USB4?</summary>

- [ ] Een andere stekkervorm
- [ ] Een langere kabel en een eigen voeding
- [x] Altijd minstens 40 Gbit/s, twee 4K-schermen en certificering

Thunderbolt 4 gebruikt dezelfde stekker maar legt de lat hoger.

</details>

<details>
<summary>Zegt de USB-C-stekker iets over de snelheid van een kabel?</summary>

- [ ] Ja, USB-C betekent altijd USB4
- [ ] Ja, USB-C is altijd minstens 10 Gbit/s
- [x] Nee, het is enkel de vorm van de stekker

Een USB-C-kabel kan ook maar USB 2.0 zijn.

</details>

## 2. De bus: één baas en een boom van hubs

**Waarom:** als iedereen tegelijk mag praten, botsen de signalen. USB lost dat eenvoudig op: er is precies **één host** (meestal de pc) die alles bepaalt. Een apparaat spreekt enkel als de host het vraagt. Er is **geen multimaster**.

```mermaid
flowchart TB
    H["HOST met root hub"]:::srv --> M["Muis"]:::dev
    H --> U1["Hub"]:::rad
    H --> S["USB-stick"]:::dev
    U1 --> K["Toetsenbord<br/>met ingebouwde hub"]:::rad
    U1 --> P["Printer"]:::dev
    K --> W["Webcam"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

- De opbouw is een **boom**: elk knooppunt is een **hub** in het midden van een ster.
- Een hub bewaakt de **voeding per tak**.
- Trage en snelle apparaten kunnen samen op de bus.
- Maximaal **127 apparaten** per host.

> [!NOTE]
> **Extra:** waarom 127? Een adres is 7 bits, dus 128 waarden. Adres 0 is gereserveerd voor een apparaat dat nog geen adres heeft.

**USB On-The-Go (OTG):** twee toestellen die allebei host kunnen zijn, spreken af wie het wordt via het **Host Negotiation Protocol**. De ID-pin van de stekker geeft de startrol aan: verbonden met GND is host.

### Host controllers

De **host controller** is de chip in de pc die de bus aanstuurt.

| USB | Controller | Onthoud |
| --- | --- | --- |
| 1.1 | **UHCI** (Intel) | veel werk in software, goedkopere hardware |
| 1.1 | **OHCI** | veel werk in hardware, eenvoudigere software |
| 2.0 | **EHCI** | één type voor HighSpeed |
| 3.x | **xHCI** | één controller voor alle snelheden |

<details>
<summary>Twee apparaten willen op hetzelfde moment data sturen naar de pc. Wat gebeurt er?</summary>

- [ ] De signalen botsen en beide proberen opnieuw
- [x] De host bepaalt de volgorde en vraagt ze een voor een
- [ ] Het snelste apparaat krijgt voorrang

Een apparaat zendt nooit uit zichzelf. De host is de enige master.

</details>

### Test jezelf

<details>
<summary>Hoeveel hosts zijn er op een USB-bus?</summary>

- [ ] Een per hub
- [ ] Zoveel als er apparaten zijn
- [x] Precies een

De host beslist alles; er is geen multimaster.

</details>

<details>
<summary>Wanneer mag een USB-apparaat iets versturen?</summary>

- [ ] Zodra het data heeft
- [ ] Om de beurt in een vaste volgorde die de apparaten zelf regelen
- [x] Alleen als de host erom vraagt

Zo botsen signalen nooit.

</details>

<details>
<summary>Welke vorm heeft de opbouw van een USB-netwerk?</summary>

- [x] Een boom van hubs
- [ ] Een ring
- [ ] Een gedeelde lijn zonder knooppunten

Elk knooppunt is een hub in het midden van een ster.

</details>

<details>
<summary>Wat bewaakt een hub per tak?</summary>

- [ ] De bestandsindeling
- [ ] De encryptiesleutel
- [x] De voeding

Een hub let op het stroomverbruik per poort.

</details>

<details>
<summary>Hoeveel apparaten kan een host hoogstens aansturen?</summary>

- [ ] 128
- [ ] 255
- [x] 127

Een adres is 7 bits en adres 0 is gereserveerd.

</details>

<details>
<summary>Waarvoor is adres 0 gereserveerd?</summary>

- [x] Voor een apparaat dat nog geen adres heeft
- [ ] Voor de eerste hub
- [ ] Voor de host zelf

Na een reset spreekt de host het apparaat op adres 0 aan.

</details>

<details>
<summary>Welk protocol regelt bij On-The-Go wie de host wordt?</summary>

- [ ] Attribute Protocol
- [ ] Hypertext Transfer Protocol
- [x] Host Negotiation Protocol

Twee toestellen die allebei host kunnen zijn spreken het zo af.

</details>

<details>
<summary>Wat is de host controller?</summary>

- [x] De chip in de pc die de bus aanstuurt
- [ ] De driver van een muis
- [ ] De stekker met de ID-pin

Zonder host controller geen bus.

</details>

<details>
<summary>Welke host controller bedient alle snelheden?</summary>

- [ ] EHCI
- [x] xHCI
- [ ] UHCI

xHCI hoort bij USB 3.x en doet alles.

</details>

## 3. De kabel

**Waarom vier draden volstaan:** twee voor voeding en twee voor data.

| Pin | Naam | Taak |
| --- | --- | --- |
| 1 | VBUS | +5 V |
| 2 | D- | data |
| 3 | D+ | data |
| 4 | GND | massa (bij mini en micro: de **ID**-pin, en GND wordt pin 5) |

Bij mini en micro zegt de **ID**-pin wie de host is (*On-The-Go*): aan de A-stekker hangt ze aan GND, aan de B-stekker is ze niet aangesloten.

### Aansluitschema

![USB-kabel: VBUS, D-, D+ en GND tussen host en apparaat](assets/usb-kabel.svg)

D+ en D- zijn **getwist**: ze draaien om elkaar heen. De ontvanger kijkt naar het **verschil** tussen beide. Storing raakt beide draden even hard en valt zo weg.

![Differentieel signaal: storing op beide draden valt weg in het verschil](assets/usb-differentieel.svg)

**USB 3.0** voegt twee afgeschermde paren toe (**TX** en **RX**) voor SuperSpeed. D+ en D- blijven bestaan voor USB 2.0.

> [!NOTE]
> **USB-C** heeft 24 pinnen, symmetrisch in twee rijen (A en B) zodat de stekker in beide richtingen past: vier keer VBUS en GND, twee paren SuperSpeed **TX** en twee paren **RX**, D+ en D-, **CC** en **SBU**.

### Test jezelf

<details>
<summary>Uit welke vier draden bestaat een USB 2.0-kabel?</summary>

- [ ] TX, RX, CLK en GND
- [ ] VBUS, SDA, SCL en GND
- [x] VBUS, D-, D+ en GND

Twee draden voor voeding en twee voor data.

</details>

<details>
<summary>Welke spanning staat er op VBUS?</summary>

- [ ] 12 V
- [x] 5 V
- [ ] 3,3 V

VBUS levert de voeding.

</details>

<details>
<summary>Waarom zijn D+ en D- getwist?</summary>

- [ ] Om de kabel sterker te maken
- [x] Storing raakt beide draden even hard en valt weg in het verschil
- [ ] Om de voeding te verdubbelen

De ontvanger kijkt naar het verschil tussen beide.

</details>

<details>
<summary>Wat bekijkt de ontvanger bij een differentieel signaal?</summary>

- [ ] Enkel de spanning op D+
- [x] Het verschil tussen D+ en D-
- [ ] De som van D+ en D-

Gelijke storing op beide draden verdwijnt zo.

</details>

<details>
<summary>Wat geeft de ID-pin bij mini en micro aan?</summary>

- [ ] De snelheid van het apparaat
- [x] Wie de host is bij On-The-Go
- [ ] Het serienummer

Aan de A-stekker hangt ze aan GND.

</details>

<details>
<summary>Aan welke stekker is de ID-pin met GND verbonden?</summary>

- [x] Aan de A-stekker
- [ ] Aan beide stekkers
- [ ] Aan de B-stekker

Wie de A-kant heeft, begint als host.

</details>

<details>
<summary>Welke pin is GND bij een mini- of micro-stekker?</summary>

- [x] Pin 5
- [ ] Pin 1
- [ ] Pin 4

Pin 4 is daar de ID-pin.

</details>

<details>
<summary>Wat voegt USB 3.0 toe aan de kabel?</summary>

- [x] Twee afgeschermde paren TX en RX
- [ ] Een aparte klokdraad
- [ ] Een tweede VBUS van 12 V

D+ en D- blijven bestaan voor USB 2.0.

</details>

<details>
<summary>Hoeveel pinnen heeft een USB-C-stekker?</summary>

- [x] 24
- [ ] 4
- [ ] 9

Twee symmetrische rijen, A en B.

</details>

<details>
<summary>Waarom past een USB-C-stekker in beide richtingen?</summary>

- [ ] De stekker heeft een draaibaar binnenwerk
- [ ] Er zijn maar twee pinnen
- [x] De pinnen zijn symmetrisch in twee rijen verdeeld

Rij A en rij B spiegelen elkaar.

</details>

## 4. Signalen op de lijn

### Hoe weet de host welke snelheid je hebt?

**Waarom:** de host moet het weten **voor** er ook maar één bit verstuurd is.

Het apparaat trekt met een **pull-up** (ongeveer 1,5 kohm) één datalijn naar 3,3 V. De hub trekt beide lijnen met een zwakkere **pull-down** (ongeveer 15 kohm) naar massa. De pull-up wint, dus die lijn is hoog.

Zo teken je een **FullSpeed**-apparaat: de twee pull-downs van 15 kohm zitten **bij de host**, de ene pull-up van 1,5 kohm zit **bij het apparaat** aan **D+**.

![Aansluitschema FullSpeed: pull-up van 1,5 kohm aan D+, pull-downs van 15 kohm bij de host](assets/usb-fullspeed.svg)

Bij **LowSpeed** verhuist alleen de pull-up naar **D-**:

![Aansluitschema LowSpeed: pull-up van 1,5 kohm aan D-, pull-downs van 15 kohm bij de host](assets/usb-lowspeed.svg)

<UsbTekenen />

Na de overschakeling naar **HighSpeed** werkt de lijn anders: beide lijnen krijgen dan aan beide kanten een afsluitweerstand van **45 ohm** naar GND, en hoog is nog maar ongeveer 400 mV.

### Het schema lezen: een spanningsdeler

Kijk naar de lijn met de pull-up. De stroom loopt van 3,3 V door **1,5 kohm** (in het apparaat) naar de datalijn, en dan door **15 kohm** (in de hub) naar GND. Twee weerstanden in serie: een **spanningsdeler**.

$$
U_{D+} = 3{,}3\ \text{V} \cdot \frac{15\ \text{k}\Omega}{1{,}5\ \text{k}\Omega + 15\ \text{k}\Omega} = 3{,}0\ \text{V}
$$

3,0 V valt binnen "hoog" (2,8 tot 3,6 V). De andere lijn heeft alleen de pull-down en ligt dus op 0 V.

| Situatie | D+ | D- | Besluit van de hub |
| --- | --- | --- | --- |
| niets ingeplugd | 0 V | 0 V | geen apparaat (SE0) |
| pull-up aan D+ | 3,0 V | 0 V | FullSpeed (misschien HighSpeed) |
| pull-up aan D- | 0 V | 3,0 V | LowSpeed |

**Waarom 1,5 tegenover 15 kohm:** omdat de pull-up tien keer kleiner is, krijgt de lijn ongeveer 90 % van de 3,3 V. Waren beide even groot, dan bleef er maar 1,65 V over: niet hoog en niet laag.

<details>
<summary>De pull-up is 1,5 kohm, de pull-down 15 kohm en de voeding 3,3 V. Welke spanning staat op de datalijn?</summary>

- [x] 3,0 V
- [ ] 3,3 V
- [ ] 0,3 V

Spanningsdeler: 3,3 x 15 / (1,5 + 15) = 3,0 V.

</details>

```mermaid
flowchart TB
    Q{"Welke lijn<br/>is hoog?"}
    Q -->|geen| N["SE0: niets<br/>aangesloten"]:::bad
    Q -->|"D-"| L["LowSpeed"]:::dev
    Q -->|"D+"| C{"Chirp K<br/>tijdens reset?"}
    C -->|nee| F["FullSpeed"]:::rad
    C -->|ja| H["HighSpeed"]:::srv
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

> [!TIP]
> **Ezelsbrug:** D **plus** is **meer** snelheid, D **min** is **minder**.

### J, K en SE0

D+ en D- zijn bijna altijd elkaars tegengestelde. Er zijn dus maar twee "normale" toestanden op de bus, en die heten **J** en **K**. Het zijn **geen bits**: het zijn namen voor wie van de twee lijnen hoog is.

- **J** is de toestand van de bus in rust: de lijn met de pull-up is hoog.
- **K** is het omgekeerde van J.
- **SE0** (*single ended zero*) is de uitzondering: **beide** lijnen laag.

| Snelheid | J | K |
| --- | --- | --- |
| Full Speed | D+ hoog (3,0 V), D- laag | D+ laag, D- hoog |
| Low Speed | D- hoog, D+ laag | D- laag, D+ hoog |
| High Speed | stroom in D+ (0,4 V) | stroom in D- (0,4 V) |

Waarom niet gewoon "D+ hoog"? Omdat de pull-up bij Low Speed op D- zit. Door J en K te gebruiken gelden dezelfde regels voor elke snelheid: **een 0 is een wissel (J naar K of K naar J), een 1 is geen wissel** (zie NRZI).

#### SE0: beide lijnen laag

Normaal is altijd een van de twee lijnen hoog. **Beide laag** kan dus geen data zijn, en daarom gebruikt USB het als apart signaal. Wat het betekent hangt af van **hoe lang** het duurt.

![SE0 als einde van een pakket, als reset en wanneer niets is aangesloten](assets/usb-se0.svg)

| Duur van SE0 | Betekenis | Wie veroorzaakt het |
| --- | --- | --- |
| ongeveer 2 bittijden, daarna J | **EOP**: einde van een pakket (Low en Full Speed) | de zender |
| minstens 10 ms | **reset** | de hub |
| blijft duren | **niets aangesloten** | niemand: de pull-downs van 15 kohm houden beide lijnen laag |

High Speed gebruikt SE0 niet als einde van een pakket: daar is de rusttoestand al SE0, en een pakket eindigt met een bewuste **fout op de bit stuffing**.

<details>
<summary>Beide datalijnen zijn 10 ms laag. Wat gebeurt er?</summary>

- [x] De hub reset het apparaat
- [ ] Een pakket eindigt
- [ ] Het apparaat stuurt een nul

Een einde van een pakket duurt maar ongeveer 2 bittijden. Data kan het niet zijn, want bij J en K is altijd een lijn hoog.

</details>

| Snelheid | Laag | Hoog |
| --- | --- | --- |
| Low en FullSpeed | 0 tot 0,3 V | 2,8 tot 3,6 V |
| HighSpeed | -10 tot 10 mV | 360 tot 440 mV |

### HighSpeed afspreken: de chirp

De pull-up kan maar twee dingen zeggen: D+ of D-. Voor de derde snelheid is er daarom een gesprek nodig. Een HighSpeed-apparaat meldt zich **eerst als FullSpeed** en onderhandelt **tijdens de reset**.

```mermaid
sequenceDiagram
    participant D as Apparaat
    participant H as Hub
    Note over D,H: D+ op 3,0 V door de pull-up
    H->>D: reset: beide lijnen laag (SE0)
    D->>H: Chirp K: ik kan HighSpeed
    loop om beurten
        H->>D: K, dan J
    end
    Note over D: na 3 K-J paren: pull-up weg,<br/>45 ohm aan
    Note over D,H: einde reset, verder op 480 Mbit/s
```

| Fase | Wie doet iets | Wat gebeurt er op de lijn |
| --- | --- | --- |
| 1. Rust | pull-up van het apparaat | J: D+ 3,0 V, D- 0 V |
| 2. Reset | hub | SE0: de hub trekt beide lijnen laag, minstens 10 ms |
| 3. Chirp K | apparaat | stuurt stroom in D-: ongeveer 0,8 V |
| 4. K-J paren | hub | afwisselend stroom in D- en D+: ongeveer 0,8 V |
| 5. Terminatie | apparaat | pull-up weg, 45 ohm naar GND: nog ongeveer 0,4 V |

Zo verandert de spanning op de actieve lijn:

```mermaid
xychart-beta
    x-axis ["1. rust", "2. reset", "3. chirp K", "4. K-J", "5. 45 ohm"]
    y-axis "volt" 0 --> 3.5
    bar [3.0, 0.02, 0.8, 0.8, 0.4]
```

Antwoordt de hub niet met K-J paren (een oude hub), dan houdt het apparaat zijn pull-up en blijft het **FullSpeed**.

Het hele verloop als signaal (de tijd is niet op schaal):

![Signaal op D+ en D- tijdens de speed negotiation: J, SE0, chirp K, K-J paren en High Speed](assets/usb-jk-signaal.svg)

1. **J:** de pull-up houdt D+ op 3,0 V. De hub ziet een Full Speed-apparaat.
2. **SE0:** de hub reset de bus: beide lijnen op 0 V.
3. **Chirp K:** nog tijdens de reset duwt het apparaat stroom in D-. Een oude hub negeert dit.
4. **K J K J K J:** een High Speed-hub antwoordt door afwisselend D- en D+ aan te sturen. Zes wissels na elkaar kunnen geen toevallige storing zijn.
5. **data:** het apparaat schakelt de pull-up uit en de terminatie aan. De spanningen halveren naar 0,4 V, en in rust staan nu beide lijnen op 0 V.

Probeer het zelf: kies een apparaat en een hub, en volg de weerstanden en de spanningen.

<UsbSnelheid />

### Waarom 800 mV en daarna 400 mV?

HighSpeed stuurt geen spanning maar een vaste **stroom** in de lijn. De spanning volgt uit de wet van Ohm en hangt dus af van de weerstand die de stroom ziet.

![HighSpeed: 45 ohm naar massa aan beide kanten](assets/usb-terminatie.svg)

| Moment | Weerstand die de stroom ziet | Spanning |
| --- | --- | --- |
| tijdens de chirp: maar een kant afgesloten | 45 ohm | 17,8 mA x 45 ohm = **800 mV** |
| daarna: beide kanten afgesloten | 45 // 45 = 22,5 ohm | 17,8 mA x 22,5 ohm = **400 mV** |

De 45 ohm aan beide kanten is de **terminatie**: ze past bij de kabel (90 ohm differentieel) en voorkomt dat het signaal aan het einde terugkaatst. Bij 480 Mbit/s zou zo een reflectie de volgende bits verstoren.

> [!NOTE]
> **Extra (niet uit de slides):** de stroom van 17,8 mA, de kabelimpedantie van 90 ohm en de timing (chirp K minstens 1 ms, elke K of J van de hub 40 tot 60 microseconden) komen uit de USB 2.0-specificatie.

<details>
<summary>Waarom halveert de spanning van 800 mV naar 400 mV zodra het apparaat overschakelt?</summary>

- [x] Er komt een tweede weerstand van 45 ohm parallel, dus dezelfde stroom ziet 22,5 ohm
- [ ] De stroombron levert maar half zoveel stroom
- [ ] De voedingsspanning daalt tijdens de reset

De stroom blijft gelijk, de weerstand halveert, dus volgens U = I x R halveert ook de spanning.

</details>

### Voeding

De kabel levert **5 V** op VBUS. Hoeveel **stroom** een apparaat daaruit mag halen, spreekt USB af in vaste porties.

**Wat is een unit load?** Dat is zo een portie: **1 unit load = 100 mA** (bij USB 2.0). Het is geen aparte grootheid, gewoon een afkorting voor "100 mA". Een apparaat krijgt dus 1 portie of maximaal 5 porties.

| Aantal | Stroom | Vermogen bij 5 V (P = U x I) | Genoeg voor |
| --- | --- | --- | --- |
| 1 unit load | 100 mA | 0,5 W | muis, toetsenbord |
| 5 unit loads | 500 mA | 2,5 W | externe schijf |

**Waarom porties?** De hub moet zijn voeding verdelen over al zijn poorten. Met vaste porties weet de host of er nog genoeg is, en kan hij een apparaat **weigeren** als dat niet zo is.

![Voeding: low-power en high-power halen stroom uit de bus, self-powered heeft een eigen voeding](assets/usb-voeding.svg)

| Soort apparaat | Van de bus | Voorbeeld |
| --- | --- | --- |
| **Low-power** (bus-powered) | altijd max. 100 mA | muis |
| **High-power** (bus-powered) | eerst max. 100 mA, na configuratie max. 500 mA | externe schijf |
| **Self-powered** | max. 100 mA, de rest uit een eigen voeding | printer |

### Hoe krijgt een apparaat 500 mA?

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Apparaat
    Note over D: ingeplugd: max. 100 mA
    H->>D: geef je configuration descriptor
    D->>H: ik heb 500 mA nodig
    alt de poort kan dat leveren
        H->>D: SET_CONFIGURATION
        Note over D: nu max. 500 mA
    else niet genoeg over
        Note over H,D: apparaat wordt niet geconfigureerd
    end
```

Het apparaat zegt wat het nodig heeft in het veld **bMaxPower** van de configuration descriptor. Dat veld telt in stappen van **2 mA**: de waarde 250 betekent dus 500 mA.

**Rekenvoorbeeld:** een hub zonder eigen voeding krijgt zelf 500 mA. Zijn eigen elektronica verbruikt tot 100 mA, er blijft 400 mA over voor **4 poorten** van elk 100 mA. Een externe schijf van 500 mA werkt daar dus niet op.

> [!WARNING]
> **Valkuil:** een apparaat mag niet meteen 500 mA trekken. Dat mag pas **na** de configuratie.

> [!NOTE]
> **Extra (niet uit de slides):** bMaxPower, het rekenvoorbeeld met de hub en de waarden van USB 3.0 (1 unit load = 150 mA, maximaal 6 = 900 mA) komen uit de USB-specificatie.

<details>
<summary>In de descriptor staat bMaxPower = 50. Hoeveel stroom vraagt het apparaat?</summary>

- [x] 100 mA, dus 1 unit load
- [ ] 50 mA
- [ ] 500 mA

bMaxPower telt per 2 mA: 50 x 2 = 100 mA.

</details>

<details>
<summary>Bij het insteken is enkel D- hoog. Wat weet de host?</summary>

- [x] Het is een LowSpeed-apparaat
- [ ] Het is een FullSpeed-apparaat
- [ ] Het apparaat staat in reset

De plaats van de pull-up geeft de snelheid aan: D- is LowSpeed, D+ is FullSpeed (of hoger na de chirp).

</details>

### Test jezelf

<details>
<summary>Waar zitten de pull-downweerstanden van 15 kohm?</summary>

- [ ] Bij het apparaat
- [x] Bij de host of hub
- [ ] In het midden van de kabel

De pull-up van 1,5 kohm zit bij het apparaat.

</details>

<details>
<summary>Aan welke datalijn hangt de pull-up van een LowSpeed-apparaat?</summary>

- [ ] Aan allebei
- [ ] D+
- [x] D-

Full Speed gebruikt D+, Low Speed D-.

</details>

<details>
<summary>Wat is J bij Full Speed?</summary>

- [x] D+ hoog en D- laag
- [ ] D- hoog en D+ laag
- [ ] Beide laag

J is de rusttoestand: de lijn met de pull-up is hoog.

</details>

<details>
<summary>Als wat meldt een HighSpeed-apparaat zich eerst?</summary>

- [x] Als FullSpeed
- [ ] Meteen als HighSpeed
- [ ] Als LowSpeed

Daarna onderhandelt het tijdens de reset via de chirp.

</details>

<details>
<summary>Wat doet een HighSpeed-apparaat als de hub niet met K-J paren antwoordt?</summary>

- [ ] Het wordt LowSpeed
- [x] Het blijft FullSpeed werken
- [ ] Het schakelt zichzelf uit

Een oude hub negeert de chirp.

</details>

<details>
<summary>Welke afsluitweerstand komt er bij HighSpeed van elke datalijn naar GND?</summary>

- [ ] 90 kohm aan de kant van de hub
- [ ] 1,5 kohm aan de kant van het apparaat
- [x] 45 ohm aan beide kanten

De terminatie voorkomt terugkaatsing.

</details>

## 5. NRZI en bit stuffing

### Het probleem: er is geen klok

USB stuurt **geen kloksignaal** mee. De ontvanger heeft zijn eigen klok en leest op het midden van elke bit. Die klok loopt nooit precies gelijk met die van de zender. Elke **flank** op de lijn is een kans om weer gelijk te zetten. Zonder flanken schuift de ontvanger langzaam op, tot hij een bit te veel of te weinig telt.

### De regel van NRZI

**NRZI** (*Non Return to Zero Inverted*) codeert een bit niet als hoog of laag, maar als **wel of niet wisselen**:

| Databit | Op de lijn |
| --- | --- |
| 0 | **wisselen**: J wordt K, of K wordt J (flank) |
| 1 | **niet** wisselen |

### Stap voor stap: 0110 1010

De lijn start in rust op J.

| Bit | 0 | 1 | 1 | 0 | 1 | 0 | 1 | 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wisselen? | ja | nee | nee | ja | nee | ja | nee | ja |
| Lijn | K | K | K | J | J | K | K | J |

**Terugrekenen** doet de ontvanger door elke toestand met de vorige te vergelijken: **anders is 0, gelijk is 1**. Het maakt dus niet uit of D+ en D- verwisseld zouden zijn: enkel de wissels tellen.

### Bit stuffing

Nullen geven altijd een flank, maar een lange reeks **enen** geeft er geen enkele. Daarom voegt de zender na **zes enen** na elkaar een extra **0** in. Zo zitten er hoogstens zeven bittijden tussen twee flanken. De ontvanger telt mee en gooit de 0 na zes enen weer weg, ook als de volgende databit toevallig al een 0 was.

![NRZI met een stuffbit na zes enen: bits, J en K, en de signalen op D+ en D-](assets/usb-nrzi.svg)

De data is hier `0111 1111 10`. De oranje kolom is de stuffbit: op de lijn staan elf bits voor tien databits. Ziet de ontvanger na zes enen **geen** wissel, dan is het een **stuffingfout**.

### SYNC is gewoon NRZI

Elk pakket begint met **SYNC**: de data `0000 0001`. Zeven nullen geven zeven wissels, dus een regelmatige blokgolf om de klok op gelijk te zetten. De laatste 1 wisselt niet, en die dubbele K zegt: "hierna begint de inhoud".

![SYNC: de data 0000 0001 wordt op de lijn KJKJKJKK](assets/usb-sync.svg)

Typ zelf bits in, klik op een kolom en lees wat er gebeurt:

<NrziSimulatie />

<details>
<summary>De lijn staat op J. Daarna zie je K, K, J, K. Welke data is verstuurd?</summary>

- [x] 0100
- [ ] 1011
- [ ] 0010

Vergelijk telkens met de vorige toestand. J naar K is anders (0), K naar K gelijk (1), K naar J anders (0), J naar K anders (0).

</details>

### Begin en einde van een pakket

| Deel | Low en FullSpeed | HighSpeed |
| --- | --- | --- |
| **SYNC**: klok gelijkzetten | 3 x KJ, dan KK | 15 x KJ, dan KK |
| **EOP**: einde | SE0, dan J | een bewuste stuffingfout: 8 bits zonder flank |

NRZI geldt tot en met USB 2.0. SuperSpeed gebruikt 8b/10b, SuperSpeed+ 128b/132b.

<details>
<summary>Hoeveel bits gaan er op de lijn voor de data 1111111111111 (dertien enen)?</summary>

- [ ] 13
- [ ] 14
- [x] 15

Na elke zes enen komt een extra 0: na de zesde en na de twaalfde. 13 + 2 = 15.

</details>

### Test jezelf

<details>
<summary>Waarom heeft de ontvanger bij USB flanken nodig?</summary>

- [ ] Zonder flanken stijgt de spanning te hoog
- [ ] Flanken leveren de voeding
- [x] Er is geen klokdraad en op elke flank zet hij zijn klok gelijk

Anders telt hij een bit te veel of te weinig.

</details>

<details>
<summary>Wat doet de NRZI-codering bij een databit 0?</summary>

- [ ] De lijn gaat naar SE0
- [ ] De lijn blijft gelijk
- [x] De lijn wisselt

0 is wisselen, 1 is niet wisselen.

</details>

<details>
<summary>Wat doet de NRZI-codering bij een databit 1?</summary>

- [ ] De lijn wordt altijd J
- [x] De lijn blijft in dezelfde toestand
- [ ] De lijn wisselt van J naar K

Alleen een 0 geeft een flank.

</details>

<details>
<summary>Hoe rekent de ontvanger NRZI terug?</summary>

- [ ] J is altijd 1 en K altijd 0
- [x] Anders dan de vorige toestand is 0, gelijk is 1
- [ ] Hij telt de spanning op

Enkel de wissels tellen.

</details>

<details>
<summary>Na hoeveel enen na elkaar voegt de zender een 0 in?</summary>

- [x] Na zes
- [ ] Na acht
- [ ] Na drie

Dat is bit stuffing.

</details>

<details>
<summary>Waarom is bit stuffing nodig?</summary>

- [x] Een lange reeks enen geeft anders geen enkele flank
- [ ] Om fouten te herstellen
- [ ] Om de data te versleutelen

De extra 0 dwingt een flank af.

</details>

<details>
<summary>Wat heet het als de ontvanger na zes enen geen wissel ziet?</summary>

- [x] Een stuffingfout
- [ ] Een reset
- [ ] Een NAK

De verwachte stuffbit ontbreekt.

</details>

<details>
<summary>Welke data vormt het SYNC-patroon?</summary>

- [x] 0000 0001
- [ ] 1111 1110
- [ ] 0101 0101

Zeven wissels en dan een keer niet.

</details>

<details>
<summary>Hoe eindigt een pakket bij Low en Full Speed?</summary>

- [ ] Met acht bits zonder flank
- [ ] Met een tweede SYNC
- [x] Met SE0 gevolgd door J

HighSpeed gebruikt daarvoor een bewuste stuffingfout.

</details>

## 6. Endpoints, pakketten en frames

### Endpoints

**Waarom:** een apparaat moet verschillende soorten data uit elkaar houden. Daarom heeft het meerdere **buffers**, en elke buffer heet een **endpoint**. De host spreekt altijd een **adres, endpoint en richting** aan.

- **IN** en **OUT** bekijk je altijd **vanuit de host**. IN is naar de host toe.
- **EP0 IN en EP0 OUT** heeft elk apparaat. Ze dienen voor instellen en status.
- Het apparaat kan de host niet dwingen om te lezen. Het zet data klaar en wacht.

```mermaid
flowchart LR
    H["HOST"]:::srv
    H -->|OUT| O0["EP0 OUT"]:::rad
    I0["EP0 IN"]:::rad -->|IN| H
    H -->|OUT| O1["EP1 OUT"]:::dev
    I1["EP1 IN"]:::dev -->|IN| H
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

### Het endpointadres: nummer en richting in een byte

In de *endpoint descriptor* (punt 8) staat van elk endpoint het adres, als **een byte** in hexadecimale vorm. Daarin zitten twee dingen:

- **bit 7** (de hoogste): de richting. 1 is **IN**, 0 is **OUT**.
- **bits 3 tot 0**: het nummer van het endpoint, van 0 tot 15.

![Endpointadres 0x81 opgesplitst: bit 7 is de richting, bits 3 tot 0 het nummer](assets/usb-endpointadres.svg)

| Byte | Binair | Bit 7 | Nummer | Endpoint |
| --- | --- | --- | --- | --- |
| `0x81` | 1000 0001 | 1 = IN | 1 | EP1 IN |
| `0x01` | 0000 0001 | 0 = OUT | 1 | EP1 OUT |
| `0x82` | 1000 0010 | 1 = IN | 2 | EP2 IN |
| `0x02` | 0000 0010 | 0 = OUT | 2 | EP2 OUT |

**Snelle truc:** begint het met **8**, dan is het IN; begint het met **0**, dan OUT. Het laatste cijfer is het nummer.

### Transfer, transactie, pakket

Dit is de kern van het hoofdstuk. Een grote opdracht wordt in steeds kleinere stukken verdeeld.

```mermaid
flowchart TB
    T["TRANSFER<br/>bv. descriptor opvragen"]:::srv --> X["meerdere TRANSACTIES"]:::dev
    X --> K["1. Token<br/>wie en wat?"]:::rad
    X --> D["2. Data<br/>de inhoud"]:::rad
    X --> S["3. Handshake<br/>goed ontvangen?"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

| Pakket | PID's | Inhoud |
| --- | --- | --- |
| Token | IN, OUT, SETUP, SOF | adres (7 bits), endpoint (4), CRC5 |
| Data | DATA0, DATA1 (ook DATA2, MDATA) | 0 tot 1024 bytes, CRC16 |
| Handshake | ACK, NAK, STALL, NYET | enkel de PID |

- **ACK**: goed ontvangen.
- **NAK**: nu niet, probeer later opnieuw.
- **STALL**: fout, of de vraag wordt niet ondersteund.

De **PID** (*Packet ID*) zegt welk soort pakket het is: 4 bits type, gevolgd door dezelfde 4 bits omgekeerd als controle.

### IN en OUT naast elkaar

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Apparaat
    Note over H,D: IN-transactie
    H->>D: Token IN
    D->>H: Data
    H->>D: ACK
    Note over H,D: OUT-transactie
    H->>D: Token OUT
    H->>D: Data
    D->>H: ACK
```

> [!TIP]
> **Ezelsbrug:** het **token** komt altijd van de host. De **handshake** komt van wie de data **ontving**.

### Frames

De host verdeelt de tijd in vaste stukken. Elk stuk begint met een **SOF**-pakket (*Start Of Frame*) met een framenummer.

| Snelheid | Lengte |
| --- | --- |
| Low en FullSpeed | 1 ms |
| HighSpeed | 125 microseconden (8 per ms) |

```mermaid
flowchart LR
    S1["SOF 41"]:::bad --> A["muis"]:::dev --> B["stick"]:::rad --> C["webcam"]:::srv --> S2["SOF 42"]:::bad --> D["stick"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

<details>
<summary>Een muis stuurt een klik naar de pc. Welke richting is dat, en wie verstuurt het token?</summary>

- [ ] OUT, en de muis verstuurt het token
- [x] IN, en de host verstuurt het token
- [ ] IN, en de muis verstuurt het token

IN is vanuit de host bekeken: data komt binnen. Een token komt altijd van de host.

</details>

### Test jezelf

<details>
<summary>Wat is een endpoint?</summary>

- [x] Een buffer in het apparaat
- [ ] De laatste hub van de boom
- [ ] De stekker aan het uiteinde van de kabel

Zo houdt een apparaat soorten data uit elkaar.

</details>

<details>
<summary>Vanuit wie bekijk je IN en OUT?</summary>

- [ ] Vanuit het apparaat
- [x] Vanuit de host
- [ ] Vanuit de hub

IN is naar de host toe.

</details>

<details>
<summary>Welk endpoint heeft elk USB-apparaat?</summary>

- [ ] EP2 OUT
- [ ] EP1 IN
- [x] EP0, in beide richtingen

EP0 dient voor instellen en status.

</details>

<details>
<summary>Welke richting geeft bit 7 gelijk aan 1 in een endpointadres?</summary>

- [x] IN
- [ ] OUT
- [ ] Beide richtingen

0x81 is dus EP1 IN.

</details>

<details>
<summary>Welk endpoint is 0x82?</summary>

- [x] EP2 IN
- [ ] EP8 IN
- [ ] EP2 OUT

8 betekent IN, het laatste cijfer is het nummer.

</details>

<details>
<summary>Welke soorten pakketten zijn token-pakketten?</summary>

- [x] IN, OUT, SETUP en SOF
- [ ] DATA0 en DATA1
- [ ] ACK, NAK en STALL

Het token komt altijd van de host.

</details>

<details>
<summary>Wat betekent een NAK?</summary>

- [ ] Het apparaat is losgekoppeld
- [ ] Goed ontvangen
- [x] Nu niet, probeer later opnieuw

STALL is een fout of niet ondersteunde vraag.

</details>

<details>
<summary>Wie stuurt de handshake?</summary>

- [ ] Altijd de hub
- [x] Wie de data ontving
- [ ] Altijd de host

Bij OUT is dat het apparaat, bij IN de host.

</details>

<details>
<summary>Hoe lang duurt een microframe bij HighSpeed?</summary>

- [ ] 1 ms
- [x] 125 microseconden
- [ ] 10 ms

Er passen er 8 in 1 ms.

</details>

## 7. De vier transfertypes

**Waarom vier:** een toetsenbord, een webcam en een USB-stick hebben heel andere wensen.

| | Control | Interrupt | Isochroon | Bulk |
| --- | --- | --- | --- | --- |
| Voor | instellen | kleine data, snel | audio en video | veel data |
| Voorbeeld | elk apparaat (EP0) | muis, toetsenbord | webcam, headset | stick, printer |
| Bandbreedte | | regelmatig gepolld | **gegarandeerd** | wat overblijft |
| Handshake | ja | ja | **nee** | ja |
| Max. bytes bij HighSpeed | 64 | 1024 | 1024 | 512 |

```mermaid
flowchart TB
    Q1{"Apparaat<br/>instellen?"} -->|ja| C["Control"]:::srv
    Q1 -->|nee| Q2{"Is op tijd belangrijker<br/>dan foutloos?"}
    Q2 -->|ja| I["Isochroon"]:::bad
    Q2 -->|nee| Q3{"Klein en snel<br/>nodig?"}
    Q3 -->|ja| N["Interrupt"]:::dev
    Q3 -->|nee| B["Bulk"]:::rad
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111
```

### Control: in drie fasen

1. **SETUP**: de host stuurt de vraag (8 bytes).
2. **DATA** (niet altijd): de gegevens, in een of meer transacties.
3. **STATUS**: een leeg datapakket in de **omgekeerde richting** om te bevestigen.

```mermaid
sequenceDiagram
    participant H as Host
    participant D as Apparaat
    Note over H,D: SETUP
    H->>D: SETUP, DATA0: Get Descriptor
    D->>H: ACK
    Note over H,D: DATA
    H->>D: IN
    D->>H: DATA1: 8 bytes
    H->>D: IN
    D->>H: DATA0: 8 bytes
    H->>D: IN
    D->>H: DATA1: 2 bytes
    Note over H,D: STATUS
    H->>D: OUT, DATA1: 0 bytes
    D->>H: ACK
```

De ACK's van de host in de DATA-fase staan niet getekend. **DATA0 en DATA1 wisselen af**: zo merk je dat een pakket ontbreekt of dubbel is.

De 8 bytes van SETUP:

| Veld | Bytes | Betekenis |
| --- | --- | --- |
| `bmRequestType` | 1 | richting (bit 7), soort en ontvanger |
| `bRequest` | 1 | welke vraag |
| `wValue` | 2 | parameter, bv. welk soort descriptor |
| `wIndex` | 2 | index, bv. welke interface of taal |
| `wLength` | 2 | aantal bytes in de DATA-fase |

**Rekenvoorbeeld.** Een device descriptor is 18 bytes en EP0 kan 8 bytes per pakket aan. 18 = 8 + 8 + 2, dus **drie** IN-transacties.

Pakketgrootte van EP0: LowSpeed 8, FullSpeed 8, 16, 32 of 64, HighSpeed altijd 64 bytes.

### Interrupt: eigenlijk polling

> [!WARNING]
> **Valkuil:** bij een interrupt-transfer kan het apparaat de host **niet onderbreken**. De host vraagt regelmatig na. Hoe vaak, staat in de endpoint descriptor (`bInterval`).

```mermaid
sequenceDiagram
    participant H as Host
    participant M as Muis
    H->>M: IN: iets nieuws?
    M->>H: NAK: nee
    Note over M: gebruiker klikt
    H->>M: IN: iets nieuws?
    M->>H: Data: knop ingedrukt
    H->>M: ACK
```

### Isochroon en bulk

- **Isochroon:** token en data, **geen handshake**. Een fout pakket wordt niet opnieuw gestuurd. Bij geluid is een tikje minder erg dan een vertraging.
- **Bulk:** met handshake, dus betrouwbaar, maar **zonder garantie op snelheid**.

<details>
<summary>Welk transfertype gebruikt een webcam voor het livebeeld?</summary>

- [ ] Bulk
- [ ] Interrupt
- [x] Isochroon

Het beeld moet op tijd aankomen. Een verloren stukje opnieuw sturen heeft geen zin.

</details>

### Test jezelf

<details>
<summary>Welk transfertype dient om een apparaat in te stellen?</summary>

- [ ] Isochroon
- [x] Control
- [ ] Bulk

Control loopt via EP0.

</details>

<details>
<summary>Welk transfertype gebruikt een USB-stick?</summary>

- [ ] Isochroon
- [ ] Interrupt
- [x] Bulk

Veel data, betrouwbaar, zonder snelheidsgarantie.

</details>

<details>
<summary>Welk transfertype gebruikt een toetsenbord?</summary>

- [ ] Bulk
- [ ] Isochroon
- [x] Interrupt

Kleine data die snel moet aankomen.

</details>

<details>
<summary>Welk transfertype heeft geen handshake?</summary>

- [x] Isochroon
- [ ] Control
- [ ] Bulk

Een fout pakket wordt niet herhaald.

</details>

<details>
<summary>Welke drie fasen heeft een control-transfer?</summary>

- [ ] IN, OUT en SOF
- [x] SETUP, DATA en STATUS
- [ ] SYNC, DATA en EOP

De DATA-fase is er niet altijd.

</details>

<details>
<summary>Hoeveel bytes is het SETUP-datapakket?</summary>

- [ ] 64
- [ ] 18
- [x] 8

Daarin zitten onder andere bRequest en wLength.

</details>

<details>
<summary>Waarvoor wisselen DATA0 en DATA1 af?</summary>

- [x] Om een ontbrekend of dubbel pakket te merken
- [ ] Om de snelheid te kiezen
- [ ] Om de richting aan te geven

De ontvanger weet welk van de twee hij verwacht.

</details>

<details>
<summary>Kan een apparaat bij een interrupt-transfer de host onderbreken?</summary>

- [ ] Ja, met een SETUP-token
- [ ] Ja, via een extra draad
- [x] Nee, de host vraagt regelmatig na

Het interval staat in bInterval.

</details>

<details>
<summary>Hoeveel IN-transacties zijn nodig voor 18 bytes met pakketten van 8 bytes?</summary>

- [x] Drie
- [ ] Twee
- [ ] Achttien

8 + 8 + 2.

</details>

## 8. Descriptors: het apparaat beschrijft zichzelf

**Waarom:** de host wil zonder jouw hulp weten wat er is ingestoken. Daarom bewaart elk apparaat een reeks **descriptors**: vaste tabellen met eigenschappen.

```mermaid
flowchart TB
    D["Device<br/>VID, PID, USB-versie"]:::key --> C["Configuration<br/>voeding en stroom"]:::key
    C --> I1["Interface 0<br/>een functie"]:::rad
    C --> I2["Interface 1<br/>een andere functie"]:::rad
    I1 --> E1["Endpoint IN"]:::dev
    I1 --> E2["Endpoint OUT"]:::dev
    I2 --> E3["Endpoint IN"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
    classDef key fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Descriptor | Type | Belangrijkste inhoud |
| --- | --- | --- |
| Device | 01h | `bcdUSB`, `idVendor`, `idProduct`, `bDeviceClass`, `bMaxPacketSize0`, `bNumConfigurations` |
| Configuration | 02h | `bNumInterfaces`, self- of bus-powered, `bMaxPower` |
| String (niet verplicht) | 03h | leesbare tekst in Unicode. String 0 is de lijst met talen |
| Interface | 04h | `bNumEndpoints`, `bInterfaceClass` |
| Endpoint | 05h | adres en richting, transfertype, `wMaxPacketSize`, `bInterval` |

- Er is **één configuratie** tegelijk actief, maar er kunnen **meerdere interfaces** samen werken.
- **EP0 heeft geen endpoint descriptor.**

**Twee rekenvoorbeelden**

- `bMaxPower` telt in stappen van 2 mA. De waarde 50 betekent 100 mA.
- `bEndpointAddress` 0x81 is **EP1 IN**: zie [het endpointadres](#het-endpointadres-nummer-en-richting-in-een-byte) in punt 6.

### Klassen

Een **klasse** is een afspraak voor een soort apparaat, zodat het besturingssysteem een standaarddriver kan gebruiken.

| | HID | CDC |
| --- | --- | --- |
| Voluit | Human Interface Device | Communication Device Class |
| Voor | muis, toetsenbord, joystick | seriële communicatie |
| Voordeel | compact en zelfbeschrijvend | verschijnt als virtuele COM-poort |
| Nadeel | | beperkt, bv. geen interrupt OUT |

Een HID-apparaat heeft extra een **report descriptor** die beschrijft hoe zijn data eruitziet: hoeveel waarden, hoeveel bits en welk bereik.

```mermaid
flowchart LR
    I["Interface"]:::rad --> H["HID descriptor"]:::srv --> R["Report descriptor<br/>verplicht"]:::srv
    H --> P["Physical descriptor<br/>optioneel"]:::dev
    classDef dev fill:#dbeafe,stroke:#2563eb,color:#111
    classDef srv fill:#dcfce7,stroke:#16a34a,color:#111
    classDef rad fill:#ffedd5,stroke:#ea580c,color:#111
```

<details>
<summary>Wat betekent het endpointadres 0x02?</summary>

- [ ] EP2 IN
- [x] EP2 OUT
- [ ] EP0 met twee bytes

Bit 7 is 0, dus OUT. De onderste bits geven nummer 2.

</details>

### Test jezelf

<details>
<summary>Wat zijn descriptors?</summary>

- [x] Vaste tabellen waarmee een apparaat zichzelf beschrijft
- [ ] De drivers op de pc
- [ ] De draden in de kabel

Zo weet de host wat er is ingestoken.

</details>

<details>
<summary>In welke descriptor staan idVendor en idProduct?</summary>

- [x] De device descriptor
- [ ] De string descriptor
- [ ] De endpoint descriptor

Die heeft type 01h.

</details>

<details>
<summary>In welke descriptor staat bMaxPower?</summary>

- [ ] De device descriptor
- [ ] De interface descriptor
- [x] De configuration descriptor

Het veld telt in stappen van 2 mA.

</details>

<details>
<summary>Hoeveel configuraties zijn er tegelijk actief?</summary>

- [ ] Twee
- [ ] Zoveel als er interfaces zijn
- [x] Een

Binnen die configuratie kunnen meerdere interfaces samen werken.

</details>

<details>
<summary>Welk endpoint heeft geen endpoint descriptor?</summary>

- [ ] EP1
- [ ] EP15
- [x] EP0

EP0 heeft elk apparaat sowieso.

</details>

<details>
<summary>Wat bevat string descriptor 0?</summary>

- [ ] Het serienummer
- [x] De lijst met talen
- [ ] De naam van de fabrikant

String descriptors zijn niet verplicht.

</details>

<details>
<summary>Wat is het voordeel van een apparaatklasse?</summary>

- [ ] De kabel mag langer zijn
- [ ] Het apparaat krijgt meer stroom
- [x] Het besturingssysteem kan een standaarddriver gebruiken

Een klasse is een afspraak voor een soort apparaat.

</details>

<details>
<summary>Tot welke klasse behoort een joystick?</summary>

- [ ] CDC
- [x] HID
- [ ] Geen enkele

HID is Human Interface Device.

</details>

<details>
<summary>Als wat verschijnt een CDC-apparaat op de pc?</summary>

- [x] Als een virtuele COM-poort
- [ ] Als een toetsenbord
- [ ] Als een schijf

CDC dient voor seriele communicatie.

</details>

## 9. Plug-and-play: de enumeratie

**Waarom:** jij steekt alleen een stekker in, maar de host weet dan nog niets: niet welk apparaat het is, niet welke driver erbij hoort, en het apparaat heeft nog geen adres. **Enumeratie** is het vragenrondje dat dat oplost.

Er zijn drie spelers. De **host** beslist alles, de **hub** bedient de poort (voeding, detectie, reset) en het **apparaat** antwoordt. Vier fasen:

| Fase | Stappen | Wat de host te weten komt |
| --- | --- | --- |
| 1. Merken dat er iets is | 1 tot 3 | er zit iets op poort X |
| 2. Snelheid en reset | 4 tot 7 | Low, Full of High Speed |
| 3. Kennismaken | 8 tot 10 | pakketgrootte, adres, descriptors |
| 4. In gebruik nemen | 11 en 12 | welke driver en configuratie |

<SpelerSimulatie naam="usb-enumeratie" />

Hetzelfde in een schema:

```mermaid
sequenceDiagram
    participant H as Host
    participant U as Hub
    participant D as Apparaat
    Note over U,D: 1. voeding, max. 100 mA
    D->>U: 2. D+ of D- hoog
    U->>H: 3. melding via interrupt endpoint
    H->>U: Get Port Status
    U->>H: 4. Low of Full Speed
    H->>U: 5. Set Port Feature: reset
    U->>D: SE0, minstens 10 ms
    D->>U: 6. Chirp K (enkel High Speed)
    U->>D: K J K J K J
    H->>U: 7. reset voorbij?
    H->>D: 8. Get Descriptor, 8 bytes (adres 0)
    H->>D: 9. Set Address
    H->>D: 10. Get Descriptor, alles
    D->>H: descriptors
    Note over H: 11. driver zoeken en laden
    H->>D: 12. Set Configuration
```

Onderweg verandert de toestand van het apparaat:

| Toestand | Vanaf | Adres | Maximale stroom |
| --- | --- | --- | --- |
| **Powered** | insteken | nog geen | 100 mA |
| **Default** | na de reset | 0 | 100 mA |
| **Address** | na Set Address | 1 tot 127 | 100 mA |
| **Configured** | na Set Configuration | 1 tot 127 | wat in `bMaxPower` staat, max. 500 mA |

**VID en PID** (*Vendor ID* en *Product ID*) zijn twee getallen uit de device descriptor. Een fabrikant koopt een VID bij de USB-IF en kiest zelf de PID's. Je ziet ze in Windows onder Apparaatbeheer, bijvoorbeeld `USB\VID_13FD&PID_1840`.

> [!TIP]
> **Waarom eerst maar 8 bytes opvragen?** De host weet nog niet hoe groot de pakketten van EP0 zijn. 8 bytes kan altijd, en het achtste byte is precies `bMaxPacketSize0`.

<details>
<summary>Op welk adres spreekt de host een apparaat aan net na de reset?</summary>

- [x] Adres 0
- [ ] Adres 1
- [ ] Het adres dat in de device descriptor staat

Na een reset luistert elk apparaat op adres 0 tot de host met Set Address een eigen adres geeft.

</details>

### Test jezelf

<details>
<summary>Wat is enumeratie?</summary>

- [ ] Het nummeren van de pinnen
- [ ] Het verdelen van frames
- [x] Het vragenrondje waarmee de host een nieuw apparaat leert kennen

Daarna kent de host het apparaat en de driver.

</details>

<details>
<summary>Wie merkt op dat er iets op een poort is aangesloten?</summary>

- [x] De hub
- [ ] Het apparaat stuurt zelf een bericht
- [ ] De driver

De hub bedient de poort: voeding, detectie en reset.

</details>

<details>
<summary>Op welk moment wordt de snelheid van het apparaat duidelijk?</summary>

- [x] In de fase van snelheid en reset
- [ ] Na Set Configuration
- [ ] Pas bij het laden van de driver

Dat is de tweede fase.

</details>

<details>
<summary>In welke toestand is een apparaat net na de reset?</summary>

- [ ] Powered
- [ ] Configured
- [x] Default

Het luistert dan op adres 0.

</details>

<details>
<summary>Welke toestand volgt op Set Address?</summary>

- [x] Address
- [ ] Default
- [ ] Configured

Het apparaat krijgt een adres van 1 tot 127.

</details>

<details>
<summary>Vanaf welke toestand mag een apparaat tot 500 mA trekken?</summary>

- [x] Configured
- [ ] Address
- [ ] Powered

Eerder is het maximum 100 mA.

</details>

<details>
<summary>Waarom vraagt de host eerst maar 8 bytes van de device descriptor?</summary>

- [ ] De rest is geheim
- [x] Hij kent de pakketgrootte van EP0 nog niet
- [ ] Meer past niet in de kabel

Het achtste byte is bMaxPacketSize0.

</details>

<details>
<summary>Wie kiest de PID van een apparaat?</summary>

- [x] De fabrikant zelf
- [ ] De host bij het insteken
- [ ] De USB-IF

De VID koopt de fabrikant bij de USB-IF.

</details>

<details>
<summary>Met welk verzoek neemt de host een apparaat in gebruik, als laatste stap?</summary>

- [ ] Set Address
- [ ] Get Descriptor
- [x] Set Configuration

Daarna is het apparaat Configured.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| USB | Universal Serial Bus | één standaardaansluiting voor allerlei apparaten |
| USB-IF | USB Implementers Forum | organisatie die de standaard beheert |
| OTG | On-The-Go | twee toestellen spreken af wie host is |
| UHCI | Universal Host Controller Interface | host controller voor USB 1.1, veel werk in software |
| OHCI | Open Host Controller Interface | host controller voor USB 1.1, veel werk in hardware |
| EHCI | Enhanced Host Controller Interface | host controller voor USB 2.0 |
| xHCI | Extensible Host Controller Interface | host controller voor alle snelheden |
| PCIe | Peripheral Component Interconnect Express | snelle verbinding voor uitbreidingskaarten |
| VBUS | voedingslijn van de bus | de +5 V in de kabel |
| SE0 | Single Ended Zero | beide datalijnen laag |
| NRZI | Non Return to Zero Inverted | codering waarbij een 0 het signaal omkeert |
| SYNC | synchronisatie | begin van een pakket, om de klok gelijk te zetten |
| EOP | End Of Packet | einde van een pakket |
| EP | Endpoint | buffer in het apparaat |
| PID (pakket) | Packet Identifier | zegt welk soort pakket het is |
| PID (apparaat) | Product ID | nummer van het product |
| VID | Vendor ID | nummer van de fabrikant |
| SOF | Start Of Frame | pakket dat een nieuw frame begint |
| CRC | Cyclic Redundancy Check | controlegetal om fouten te vinden |
| ACK / NAK | Acknowledge / Negative Acknowledge | goed ontvangen / nu niet |
| STALL |  | fout of niet ondersteunde vraag |
| HID | Human Interface Device | klasse voor muis, toetsenbord, joystick |
| CDC | Communication Device Class | klasse voor seriële communicatie |
| COM-poort | communicatiepoort | seriële poort op de pc |

## Kort overzicht

| Vraag | Antwoord in één zin |
| --- | --- |
| Wie is de baas? | Eén host, apparaten antwoorden enkel. |
| Hoe herkent de host de snelheid? | Aan de lijn met de pull-up, en aan de chirp voor HighSpeed. |
| Wat doet NRZI? | 0 keert om, 1 niet, met een extra 0 na zes enen. |
| Transfer, transactie, pakket? | Van groot naar klein. |
| Welk type zonder handshake? | Isochroon. |
| Volgorde descriptors? | Device, configuration, interface, endpoint. |

Test jezelf verder met de [twaalf vragen in de samenvatting](../samenvattingen/Hoofdstuk%201%20-%20USB%20-%20samenvatting.md) of in de oefenmodus van de site.
