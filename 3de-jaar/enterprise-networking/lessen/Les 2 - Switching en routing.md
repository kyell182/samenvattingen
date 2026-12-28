# Les 2: Switching en routing

Deze les legt uit hoe je een netwerk bouwt dat blijft werken als er iets uitvalt. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 2 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch2). De workshops en opdrachten staan daar, niet hier.

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- uitleggen waarom een lus op laag 2 gevaarlijk is en hoe STP ze voorkomt;
- een root bridge bewust kiezen en controleren;
- een EtherChannel met LACP opbouwen;
- OSPF met meerdere areas lezen;
- uitleggen hoe HSRP de default gateway redundant maakt;
- een storing laag per laag zoeken en een failover bewijzen.

## De route door deze les

```mermaid
flowchart TD
    A[1. Waarom redundantie] --> B[2. Lussen en STP] --> C[3. Root bridge] --> D[4. EtherChannel]
    D --> E[5. OSPF areas] --> F[6. Gateway redundancy] --> G[7. Eén ontwerp] --> H[8. Testen en troubleshooten]
```

## 1. Waarom redundantie?

Vandaele Logistiek scant elk pakket dat het magazijn verlaat. Valt het netwerk een uur uit, dan staan de vrachtwagens stil. Elk onderdeel waarvan de uitval alles platlegt, heet een **single point of failure**. Redundantie betekent dat er een tweede weg is.

Het verkeer van een pc naar een server legt een keten af. Elke schakel kan stuk:

```mermaid
flowchart TD
    A[Pc] --> B[Accesspoort en VLAN] --> C[Uplinks: STP of EtherChannel]
    C --> D[Default gateway: HSRP] --> E[Routing: OSPF] --> F[Server]
```

Vier mechanismen, elk met een eigen taak:

| Mechanisme | Lost op | Lost niet op |
| --- | --- | --- |
| **STP** | een lus tussen switches | het geeft geen extra bandbreedte |
| **EtherChannel** | meerdere kabels als één link gebruiken | uitval van de hele buurswitch |
| **OSPF** | een andere route tussen routers vinden | de gateway van de pc |
| **HSRP** | uitval van de default gateway | een fout in trunks of routing |

![Redundant netwerk met twee distributieswitches, een EtherChannel en een geblokkeerde STP-poort](assets/netwerk-redundant.svg)

In deze tekening heeft SW-1 twee uplinks. **MLS-1** en **MLS-2** zijn *multilayer switches*: ze kunnen schakelen en routeren.

Een tweede kabel tekenen is nog geen redundantie. Ze is pas bewezen als je het eerste pad uitschakelt en de dienst blijft werken.

### Test jezelf

<details>
<summary>Wat is een single point of failure (les 2)?</summary>

- [ ] Een kabel zonder label
- [x] Een onderdeel waarvan de uitval de dienst platlegt
- [ ] Een poort die door STP geblokkeerd is

Als er maar een van is en alles ervan afhangt, is dat het zwakke punt.

</details>

<details>
<summary>Welk mechanisme voorkomt een lus tussen switches?</summary>

- [ ] HSRP
- [x] STP
- [ ] OSPF

STP zet in elke lus een poort stil.

</details>

<details>
<summary>Welk mechanisme gebruikt meerdere kabels als een logische link?</summary>

- [ ] STP
- [ ] HSRP
- [x] EtherChannel

De kabels vormen samen een Port-channel.

</details>

<details>
<summary>Welk mechanisme beschermt de default gateway van een pc?</summary>

- [ ] LACP
- [x] HSRP
- [ ] OSPF

HSRP biedt een virtuele gateway aan.

</details>

<details>
<summary>Welk mechanisme zoekt een andere weg tussen routers?</summary>

- [ ] STP
- [x] OSPF
- [ ] LACP

OSPF is het routeringsprotocol.

</details>

<details>
<summary>Wat lost STP niet op?</summary>

- [ ] Het voorkomt geen broadcast storm
- [ ] Het werkt niet met reservekabels
- [x] Het levert geen extra bandbreedte

STP blokkeert juist een link.

</details>

<details>
<summary>Wat is een multilayer switch?</summary>

- [x] Een switch die ook kan routeren
- [ ] Twee switches in een behuizing
- [ ] Een switch met meer dan 48 poorten

Daarom kan hij de default gateway zijn.

</details>

<details>
<summary>Wanneer is redundantie bewezen?</summary>

- [ ] Als er twee kabels getekend zijn
- [ ] Als beide switches aan staan
- [x] Als het eerste pad uit staat en de dienst blijft werken

Alleen een test toont dat de reserve echt werkt.

</details>

<details>
<summary>Welke schakel komt in de keten na de uplinks?</summary>

- [ ] De pc zelf
- [ ] De accesspoort
- [x] De default gateway

Eerst laag 2, daarna de eerste routerhop.

</details>

<details>
<summary>Waarom wil een magazijn redundantie?</summary>

- [ ] Het maakt elke download dubbel zo snel
- [ ] Het vervangt de beveiliging
- [x] Uitval legt het werk stil

De keuze voor redundantie volgt uit de bedrijfsimpact.

</details>

## 2. Lussen en STP

### Waarom een lus zo erg is

Een IP-pakket heeft een **TTL**: elke router telt af en bij nul verdwijnt het. Een ethernetframe heeft dat niet. In een lus draait een broadcast dus eindeloos rond.

| Gevolg | Wat gebeurt er? |
| --- | --- |
| **Broadcast storm** | broadcasts vermenigvuldigen zich en vullen alle links |
| **MAC-tabel flapping** | een switch ziet hetzelfde MAC-adres telkens op een andere poort |
| **Dienstuitval** | ARP, DHCP en al het andere raken verstopt |

```mermaid
flowchart LR
    A[Broadcast] --> B[SW-1] --> C[MLS-1] --> D[MLS-2] --> B
```

### Wat STP doet

Het **Spanning Tree Protocol** (STP) zet in elke lus één poort stil. De kabel blijft aangesloten als reserve. Valt het actieve pad uit, dan gaat de reserve open.

| Poortrol | Betekenis |
| --- | --- |
| **Root port** | de beste weg van deze switch naar de root bridge |
| **Designated port** | de poort die op dit segment mag doorsturen |
| **Alternate port** | de reserve: stuurt niets door |

De **root bridge** is de switch die STP als middelpunt neemt. Alle paden worden vanaf daar berekend.

Een geblokkeerde poort is dus **niet defect**. Ze doet precies wat ze moet doen.

### Varianten

| Variant | Kenmerk |
| --- | --- |
| **STP** (802.1D) | traag: een reservepoort openen duurt tot ongeveer 50 seconden |
| **RSTP** (802.1w) | veel sneller, de toestand van een stille poort heet *discarding* |
| **Rapid PVST+** | Cisco: RSTP met een aparte boom **per VLAN** |

> [!NOTE]
> **Extra** (niet uit de cursus): de 50 seconden komen van de klassieke timers: 20 seconden wachten (*max age*), 15 seconden *listening* en 15 seconden *learning*.

### PortFast en BPDU Guard

Een poort naar een pc kan geen lus maken. Met **PortFast** gaat ze meteen open. **BPDU Guard** sluit zo'n poort als er toch STP-berichten (**BPDU's**) binnenkomen, want dan hangt er een switch aan.

```text
interface FastEthernet0/5
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
```

| Regel | Wat doet het? |
| --- | --- |
| `interface FastEthernet0/5` | kiest de poort die je instelt |
| `switchport mode access` | maakt er een poort voor een eindtoestel van |
| `spanning-tree portfast` | de poort stuurt meteen door, zonder te wachten |
| `spanning-tree bpduguard enable` | de poort gaat uit zodra er een BPDU binnenkomt |

Zet PortFast **nooit** op een link tussen switches: dan open je zelf de weg voor een lus.

Controleren doe je zo:

```text
show spanning-tree vlan 20
```

| Regel | Wat doet het? |
| --- | --- |
| `show spanning-tree vlan 20` | toont voor VLAN 20 wie de root is en welke rol en toestand elke poort heeft |

### Test jezelf

<details>
<summary>Waarom blijft een frame in een lus rondgaan?</summary>

- [ ] Switches passen NAT toe
- [ ] Broadcasts worden door routers herhaald
- [x] Een ethernetframe heeft geen TTL

Niets telt de rondjes, dus stopt het niet.

</details>

<details>
<summary>Wat is een broadcast storm?</summary>

- [x] Broadcasts die zich vermenigvuldigen en de links vullen
- [ ] Een aanval van buitenaf op de firewall
- [ ] Een storing door onweer

In een lus worden ze telkens opnieuw doorgestuurd.

</details>

<details>
<summary>Wat is MAC-tabel flapping?</summary>

- [ ] Een switch wist elke dag zijn tabel
- [ ] Twee toestellen hebben hetzelfde IP-adres
- [x] Een MAC-adres verschijnt telkens op een andere poort

Het frame komt via verschillende kanten binnen.

</details>

<details>
<summary>Wat doet een alternate port?</summary>

- [ ] Ze is de beste weg naar de root
- [ ] Ze is kapot en moet vervangen worden
- [x] Ze staat klaar als reserve en stuurt niets door

Valt het actieve pad uit, dan kan ze open.

</details>

<details>
<summary>Wat is de root port?</summary>

- [x] De beste weg van een switch naar de root bridge
- [ ] De consolepoort
- [ ] Elke poort van de root bridge

Elke niet-root switch kiest er een per boom.

</details>

<details>
<summary>Wat is het voordeel van RSTP tegenover klassiek STP?</summary>

- [ ] Het heeft geen root bridge nodig
- [ ] Het bundelt links
- [x] Het schakelt veel sneller om

RSTP is de snelle versie, 802.1w.

</details>

<details>
<summary>Wat doet Rapid PVST+?</summary>

- [x] Een snelle spanning tree per VLAN
- [ ] Een boom voor alle VLAN's samen
- [ ] Routing tussen VLAN's

Elk VLAN kan zo een andere root hebben.

</details>

<details>
<summary>Waar zet je PortFast?</summary>

- [ ] Op links tussen switches
- [x] Op poorten naar eindtoestellen
- [ ] Op elke trunk

Op een switchlink zou PortFast een lus kunnen veroorzaken.

</details>

<details>
<summary>Wat doet BPDU Guard?</summary>

- [ ] Alle BPDU's doorsturen
- [ ] De root bridge kiezen
- [x] De poort uitschakelen als er een BPDU binnenkomt

Een BPDU wijst op een switch waar er geen mag zijn.

</details>

<details>
<summary>Welk commando toont de poortrollen van VLAN 20?</summary>

- [ ] show ip route
- [x] show spanning-tree vlan 20
- [ ] show standby brief

De uitvoer toont root, rollen en toestanden.

</details>

## 3. De root bridge kiezen

### Hoe de keuze werkt

Elke switch heeft een **bridge ID**: een *priority*, het VLAN-nummer en het MAC-adres. **De laagste waarde wint.**

```mermaid
flowchart TD
    A[Vergelijk de priority] --> B{Gelijk?}
    B -->|nee| C[Laagste priority wordt root]
    B -->|ja| D[Laagste MAC-adres wordt root]
```

Stel je niets in, dan heeft iedereen priority **32768** en beslist het MAC-adres. Dan wint vaak de **oudste** switch, soms een kleine accessswitch in een hoek. Al het verkeer loopt dan langs de verkeerde plaats.

### Bewust kiezen

Zet de root in de **distributielaag**, waar het verkeer toch naartoe moet. Kies ook een **secondary root** die overneemt.

| Switch | Priority voor VLAN 20 | Rol |
| --- | --- | --- |
| MLS-1 | 4096 | primary root |
| MLS-2 | 8192 | secondary root |
| SW-1 | 32768 | gewone switch |

Op MLS-1:

```text
spanning-tree mode rapid-pvst
spanning-tree vlan 20 priority 4096
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `spanning-tree mode rapid-pvst` | kiest de snelle variant met een boom per VLAN |
| `spanning-tree vlan 20 priority 4096` | verlaagt de priority voor VLAN 20, zodat deze switch root wordt |

Op MLS-2 kan het ook met een snelkoppeling:

```text
spanning-tree vlan 20 root secondary
```

| Regel | Wat doet het? |
| --- | --- |
| `spanning-tree vlan 20 root secondary` | zet de priority op een vaste waarde (28672), onder de standaard 32768, zodat deze switch tweede in rij is |

### Zo kijk je het na

```mermaid
flowchart TD
    A[Kies een VLAN] --> B[Wie is de root?] --> C[Root ports] --> D[Designated en alternate] --> E[Past dit bij het ontwerp?]
```

### Test jezelf

<details>
<summary>Welke switch wordt root bridge?</summary>

- [ ] Die met de hoogste priority
- [x] Die met de laagste bridge ID
- [ ] Die met de meeste poorten

Eerst telt de priority, dan het MAC-adres.

</details>

<details>
<summary>Wat beslist als alle priorities gelijk zijn?</summary>

- [ ] Het hoogste IP-adres
- [x] Het laagste MAC-adres
- [ ] De naam van de switch

Het MAC-adres is de laatste vergelijking.

</details>

<details>
<summary>Wat is de standaard STP-priority?</summary>

- [ ] 100
- [x] 32768
- [ ] 4096

Laat je dit staan, dan beslist het MAC-adres.

</details>

<details>
<summary>Waarom is de standaardkeuze van de root gevaarlijk?</summary>

- [x] Een oude accessswitch kan root worden
- [ ] STP schakelt zich uit
- [ ] Er wordt dan geen enkele root gekozen

Het verkeer loopt dan langs een ongeschikte plaats.

</details>

<details>
<summary>In welke laag zet je de root bridge meestal?</summary>

- [x] De distributielaag
- [ ] Bij de pc's
- [ ] De accesslaag

Daar komt het verkeer toch samen.

</details>

<details>
<summary>Wat is de taak van de secondary root?</summary>

- [x] Root worden als de primary uitvalt
- [ ] Tegelijk met de primary root zijn
- [ ] De broadcasts tellen

Ze heeft de op een na laagste priority.

</details>

<details>
<summary>Welke priority wint: 4096 of 8192?</summary>

- [x] 4096
- [ ] Geen van beide
- [ ] 8192

Bij STP wint de laagste waarde.

</details>

<details>
<summary>Wat doet spanning-tree vlan 20 priority 4096?</summary>

- [ ] Poort 4096 wordt geblokkeerd
- [ ] VLAN 4096 wordt aangemaakt
- [x] De switch krijgt een lage priority voor VLAN 20

Zo wordt de switch root voor dat VLAN.

</details>

<details>
<summary>Wat doet spanning-tree vlan 20 root secondary?</summary>

- [ ] De switch wordt een tweede gateway
- [x] De switch wordt tweede in rij als root
- [ ] De switch blokkeert alle poorten

Het is een snelkoppeling om de priority in te stellen.

</details>

<details>
<summary>Wat controleer je als eerste bij een STP-analyse?</summary>

- [ ] De OSPF-neighbors
- [ ] De kleur van de kabel
- [x] Over welk VLAN het gaat

Bij Rapid PVST+ verschilt de boom per VLAN.

</details>

## 4. EtherChannel en LACP

### Het probleem

Leg je twee kabels tussen MLS-1 en MLS-2, dan ziet STP een lus en blokkeert het er één. Je betaalt voor twee links en gebruikt er één.

Een **EtherChannel** bundelt de kabels tot één logische link, de **Port-channel**. STP ziet dan maar één link en blokkeert niets.

```mermaid
flowchart LR
    subgraph Po1[Port-channel 1]
    A[Gi0/1]
    B[Gi0/2]
    end
    M1[MLS-1] --- Po1 --- M2[MLS-2]
```

Eén kabel stuk? De Port-channel blijft bestaan, met minder capaciteit.

> [!IMPORTANT]
> Twee links van 1 Gbit/s maken geen verbinding van 2 Gbit/s voor één download. Elke **stroom** wordt op basis van MAC- of IP-adressen aan één kabel toegewezen. Veel stromen samen benutten wel beide kabels.

### LACP

Het **Link Aggregation Control Protocol** (LACP) laat de twee switches afspreken welke poorten in de bundel horen.

| Ene kant | Andere kant | Bundel? |
| --- | --- | --- |
| active | active | ja |
| active | passive | ja |
| passive | passive | **nee**, niemand begint |

Alle leden moeten gelijk ingesteld zijn: snelheid en duplex, laag 2 of laag 3, trunkmodus, native VLAN en toegelaten VLAN's.

### Configuratie

```text
interface range GigabitEthernet0/1 - 2
 channel-group 1 mode active
interface Port-channel1
 switchport mode trunk
 switchport trunk allowed vlan 20,30,40,50,99
```

| Regel | Wat doet het? |
| --- | --- |
| `interface range GigabitEthernet0/1 - 2` | stelt twee poorten tegelijk in |
| `channel-group 1 mode active` | voegt ze toe aan bundel 1 en start de LACP-onderhandeling |
| `interface Port-channel1` | kiest de logische link die daardoor bestaat |
| `switchport mode trunk` | de bundel draagt meerdere VLAN's |
| `switchport trunk allowed vlan 20,30,40,50,99` | alleen deze VLAN's mogen over de trunk |

> [!NOTE]
> **Extra** (niet uit de cursus): op sommige toestellen moet je eerst `switchport trunk encapsulation dot1q` geven voor `switchport mode trunk` aanvaard wordt.

```text
show etherchannel summary
show interfaces trunk
```

| Regel | Wat doet het? |
| --- | --- |
| `show etherchannel summary` | toont de bundels en welke poorten echt meedoen (vlag `P`) |
| `show interfaces trunk` | toont welke VLAN's over elke trunk gaan |

### De grens

Een gewone EtherChannel eindigt aan elke kant in **één logische switch**. SW-1 kan dus niet één bundel maken met een kabel naar MLS-1 en een naar MLS-2. Dat kan alleen als die twee zich als één toestel gedragen (stacking, virtual switching of MLAG).

Let ook op een **gedegradeerde** bundel: valt één kabel uit, dan merkt geen gebruiker iets. Zonder monitoring ontdek je het pas als de tweede uitvalt.

### Test jezelf

<details>
<summary>Waarom bundel je twee links met EtherChannel?</summary>

- [x] Anders blokkeert STP er een
- [ ] Anders is er geen VLAN mogelijk
- [ ] Om routing uit te schakelen

STP ziet de bundel als een link.

</details>

<details>
<summary>Hoe heet de logische link die ontstaat?</summary>

- [x] Port-channel
- [ ] SVI
- [ ] Trunkgroep 802.1Q

Je stelt de trunk op die interface in.

</details>

<details>
<summary>Wat gebeurt er als een lid van de bundel uitvalt?</summary>

- [ ] STP maakt een nieuwe root
- [x] De Port-channel blijft met minder capaciteit
- [ ] De hele Port-channel valt uit

De andere leden nemen het verkeer over.

</details>

<details>
<summary>Hoe snel kan een enkele stroom over twee links van 1 Gbit/s?</summary>

- [ ] Precies 500 Mbit/s
- [ ] Altijd 2 Gbit/s
- [x] Hoogstens 1 Gbit/s

Een stroom wordt aan een kabel toegewezen.

</details>

<details>
<summary>Welke combinatie vormt geen LACP-bundel?</summary>

- [ ] active en passive
- [ ] active en active
- [x] passive en passive

Niemand start de onderhandeling.

</details>

<details>
<summary>Wat doet channel-group 1 mode active?</summary>

- [ ] HSRP-groep 1 actief maken
- [ ] VLAN 1 activeren
- [x] De poort bij bundel 1 voegen en LACP starten

De poorten onderhandelen met de overkant.

</details>

<details>
<summary>Wat moet bij alle leden gelijk zijn?</summary>

- [ ] De beschrijving van de poort
- [x] De trunkinstellingen en de snelheid
- [ ] De kabellengte

Verschillen verhinderen de bundel.

</details>

<details>
<summary>Kan SW-1 een gewone bundel maken naar twee losse distributieswitches?</summary>

- [ ] Ja, altijd
- [x] Nee, een bundel heeft een logische buur nodig
- [ ] Alleen met PortFast

Daarvoor heb je stacking of MLAG nodig.

</details>

<details>
<summary>Welk commando toont welke leden echt meedoen?</summary>

- [x] show etherchannel summary
- [ ] show standby
- [ ] show ip ospf neighbor

De vlag P betekent dat een poort gebundeld is.

</details>

<details>
<summary>Waarom moet je een gedegradeerde bundel melden?</summary>

- [x] Gebruikers merken niets, maar de reserve is weg
- [ ] OSPF stopt meteen
- [ ] De trunk stuurt dan geen VLAN's meer

Bij de volgende uitval is er wel impact.

</details>

## 5. OSPF met meerdere areas

### Kort: OSPF

**OSPF** is een routeringsprotocol. Routers worden **neighbors**, wisselen informatie over hun links uit en berekenen elk de beste weg. Valt een link weg, dan rekenen ze opnieuw.

### Waarom areas?

In één groot netwerk kent elke router elk detail, en elke wijziging laat iedereen herrekenen. **Areas** verdelen het netwerk in stukken.

![Drie OSPF-areas: area 0 verbindt de andere areas](assets/netwerk-ospf-areas.svg)

**Area 0** is de **backbone**. Elke andere area moet ermee verbonden zijn.

| Rol | Betekenis |
| --- | --- |
| **Internal router** | alle interfaces in dezelfde area |
| **Backbone router** | minstens één interface in area 0 |
| **ABR** (Area Border Router) | verbindt een area met area 0 |
| **ASBR** (AS Boundary Router) | brengt routes van buiten OSPF binnen |

Een area is geen VLAN en geen subnet: het is een grens voor de routeringsinformatie.

### Samenvatten

Een ABR kan meerdere subnetten als één route doorgeven (**summarization**). Vier subnetten `172.20.4.0/24` tot `172.20.7.0/24` passen samen in `172.20.4.0/22`.

> [!NOTE]
> **Extra** (niet uit de cursus): reken het na in het derde octet. 4, 5, 6 en 7 zijn binair `000001xx`. De eerste 6 bits zijn gelijk, dus 16 + 6 = `/22`.

Dit lukt alleen met een logisch adresplan. Vat je te ruim samen, dan trek je verkeer aan voor netwerken die je niet hebt: het verdwijnt in een **black hole**.

### Configuratie

Op MLS-1:

```text
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.3 area 0
 network 172.16.20.0 0.0.0.255 area 10
 passive-interface default
 no passive-interface GigabitEthernet0/24
```

| Regel | Wat doet het? |
| --- | --- |
| `router ospf 1` | start OSPF-proces 1 (het nummer geldt alleen op dit toestel) |
| `router-id 1.1.1.1` | geeft de router een vaste naam binnen OSPF |
| `network 10.0.0.0 0.0.0.3 area 0` | interfaces in dit /30-netwerk doen mee in area 0 |
| `network 172.16.20.0 0.0.0.255 area 10` | het gebruikersnetwerk komt in area 10 |
| `passive-interface default` | op geen enkele interface worden nog hello's gestuurd |
| `no passive-interface GigabitEthernet0/24` | behalve op de link naar de andere router |

Een **passive interface** adverteert haar netwerk nog wel, maar zoekt daar geen neighbors. Zo kan een pc niet doen alsof hij een router is.

`0.0.0.255` is een **wildcardmasker**: het omgekeerde van `255.255.255.0`.

### De routingtabel lezen

```text
O IA  172.20.4.0/24 [110/3] via 10.0.0.2
```

| Deel | Wat betekent het? |
| --- | --- |
| `O IA` | geleerd via OSPF, uit een andere area (*inter-area*) |
| `172.20.4.0/24` | het doelnetwerk |
| `[110/3]` | administratieve afstand 110, kost 3 |
| `via 10.0.0.2` | de volgende router |

| Code | Betekenis |
| --- | --- |
| `O` | route uit de eigen area |
| `O IA` | route uit een andere area |
| `O*E2` | externe default route |

De default route deelt de router aan de rand uit met:

```text
router ospf 1
 default-information originate
```

| Regel | Wat doet het? |
| --- | --- |
| `router ospf 1` | gaat naar de instellingen van OSPF |
| `default-information originate` | vertelt de andere routers "naar buiten gaat via mij", alleen als deze router zelf een default route heeft |

### Controleren

| Commando | Wat doet het? |
| --- | --- |
| `show ip ospf neighbor` | toont de buren en hun toestand (`FULL` is goed) |
| `show ip protocols` | toont welke netwerken en passive interfaces actief zijn |
| `show ip ospf interface` | toont per interface de area |
| `show ip route ospf` | toont de routes die OSPF heeft geleerd |

Zitten de twee kanten van een link in een **verschillende area**, dan worden ze geen neighbors, ook al lukt een ping.

### Test jezelf

<details>
<summary>Hoe heet de backbone area van OSPF?</summary>

- [x] Area 0
- [ ] Area 1
- [ ] Area 10

Alle andere areas hangen eraan.

</details>

<details>
<summary>Waarom verdeel je OSPF in areas?</summary>

- [x] Routers hoeven minder detail bij te houden
- [ ] Om VLAN's te vervangen
- [ ] Om STP uit te zetten

Wijzigingen blijven ook beter lokaal.

</details>

<details>
<summary>Wat is een ABR?</summary>

- [ ] Een router die externe routes invoert
- [ ] Een switch zonder routing
- [x] Een router die een area met area 0 verbindt

ABR staat voor Area Border Router.

</details>

<details>
<summary>Wat is een ASBR?</summary>

- [x] Een router die routes van buiten OSPF binnenbrengt
- [ ] De root bridge
- [ ] Een router binnen een area

Hij staat op de grens van het OSPF-domein.

</details>

<details>
<summary>Welk netwerk vat de vier /24-netten 172.20.4.0 tot 172.20.7.0 samen?</summary>

- [ ] 172.20.4.0/23
- [x] 172.20.4.0/22
- [ ] 172.20.0.0/16 precies

Vier /24-netten op een geschikte grens zijn een /22.

</details>

<details>
<summary>Wat is het risico van te ruim samenvatten?</summary>

- [ ] De priority daalt
- [ ] Er ontstaat een laag 2-lus
- [x] Verkeer verdwijnt in een black hole

De router trekt verkeer aan voor netwerken die hij niet heeft.

</details>

<details>
<summary>Wat doet een passive interface?</summary>

- [x] Haar netwerk adverteren zonder neighbors te zoeken
- [ ] De interface uitschakelen
- [ ] Alleen neighbors zoeken

Zo zijn er geen hello's op gebruikersnetwerken.

</details>

<details>
<summary>Wat betekent de code O IA?</summary>

- [x] Een OSPF-route uit een andere area
- [ ] Een rechtstreeks verbonden net
- [ ] Een statische route

IA staat voor inter-area.

</details>

<details>
<summary>Wat gebeurt er als beide kanten van een link in een andere area zitten?</summary>

- [x] Ze worden geen neighbors
- [ ] Ze bundelen de link
- [ ] De route wordt extern

De area moet op een link overeenkomen.

</details>

<details>
<summary>Wat doet default-information originate?</summary>

- [ ] OSPF op nul zetten
- [ ] Een default route op de pc zetten
- [x] De default route aan andere OSPF-routers doorgeven

Zonder extra optie moet de router zelf een default route hebben.

</details>

## 6. Gateway redundancy

### Het probleem

Een pc stuurt alles buiten haar eigen subnet naar de **default gateway**. Valt die uit, dan is de pc nog verbonden, maar ze raakt niet buiten haar VLAN. Dat er een tweede router staat, helpt niet: de pc kent zijn adres niet.

### De oplossing: een virtueel adres

Protocollen voor de eerste routerhop heten **FHRP** (First Hop Redundancy Protocol). Twee toestellen delen één **virtueel IP-adres** en één virtueel MAC-adres.

![HSRP: de pc gebruikt een virtueel adres dat door de active switch wordt beantwoord](assets/netwerk-hsrp.svg)

| Protocol | Kenmerk |
| --- | --- |
| **HSRP** | van Cisco, rollen *active* en *standby* |
| **VRRP** | open standaard, rollen *master* en *backup* |

Drie adressen die je niet mag verwarren:

| Adres | Voorbeeld | Wie gebruikt het? |
| --- | --- | --- |
| virtuele gateway | `172.16.20.1` | de pc's als default gateway |
| echt adres MLS-1 | `172.16.20.2` | beheer en routing |
| echt adres MLS-2 | `172.16.20.3` | beheer en routing |

<StappenSpeler reeks="hsrp-failover" />

### Priority, preempt en tracking

| Instelling | Wat doet het? | Zonder |
| --- | --- | --- |
| **priority** | de hoogste wordt active (standaard 100) | toeval bepaalt wie active is |
| **preempt** | een betere switch pakt de rol terug na herstel | het verkeer blijft via de reserve |
| **tracking** | priority daalt als een uplink uitvalt | een gateway zonder uitweg blijft active |

Let op de richting: bij STP wint de **laagste** priority, bij HSRP de **hoogste**.

Op MLS-1:

```text
track 1 interface GigabitEthernet0/24 line-protocol
interface Vlan20
 ip address 172.16.20.2 255.255.255.0
 standby 20 ip 172.16.20.1
 standby 20 priority 110
 standby 20 preempt
 standby 20 track 1 decrement 20
```

| Regel | Wat doet het? |
| --- | --- |
| `track 1 interface GigabitEthernet0/24 line-protocol` | houdt in de gaten of de uplink werkt |
| `interface Vlan20` | de routerinterface van VLAN 20 (**SVI**) |
| `ip address 172.16.20.2 255.255.255.0` | het echte adres van MLS-1 |
| `standby 20 ip 172.16.20.1` | het virtuele adres van HSRP-groep 20 |
| `standby 20 priority 110` | hoger dan de standaard 100, dus voorkeur als active |
| `standby 20 preempt` | neemt de active rol terug na herstel |
| `standby 20 track 1 decrement 20` | uplink uit: priority wordt 90, lager dan MLS-2 |

MLS-2 krijgt `172.16.20.3`, hetzelfde virtuele adres en priority 100, ook met `preempt`.

```text
show standby brief
```

| Regel | Wat doet het? |
| --- | --- |
| `show standby brief` | toont per groep wie active en standby is, de priority en het virtuele adres |

HSRP beschermt alleen de eerste hop. Het vervangt STP, EtherChannel en OSPF niet. En je stelt het **per VLAN** in: vergeet je VLAN 99, dan blijft het beheernetwerk kwetsbaar.

### Test jezelf

<details>
<summary>Wat gebeurt er als de enige default gateway uitvalt?</summary>

- [ ] Alle VLAN's verdwijnen
- [x] Pc's raken niet meer buiten hun subnet
- [ ] Pc's verliezen meteen hun link

Binnen het eigen VLAN werkt verkeer nog.

</details>

<details>
<summary>Waar staat FHRP voor?</summary>

- [ ] Fast Host Routing Protocol
- [x] First Hop Redundancy Protocol
- [ ] Forwarding Hierarchy Root Protocol

Het beschermt de eerste routerhop.

</details>

<details>
<summary>Welk adres stel je op de pc in als gateway?</summary>

- [ ] Het echte adres van MLS-2
- [x] Het virtuele IP-adres
- [ ] Het echte adres van MLS-1

Alleen zo kan de andere switch overnemen.

</details>

<details>
<summary>Wat is het verschil tussen HSRP en VRRP?</summary>

- [ ] HSRP werkt op laag 1
- [ ] VRRP is van Cisco, HSRP is open
- [x] HSRP is van Cisco, VRRP is een open standaard

Ze doen verder iets gelijkaardigs.

</details>

<details>
<summary>Welke switch wordt HSRP-active?</summary>

- [ ] Die met de laagste priority
- [ ] Die met het laagste VLAN-nummer
- [x] Die met de hoogste priority

Dit is omgekeerd aan STP.

</details>

<details>
<summary>Wat doet preempt?</summary>

- [x] Een betere switch neemt de active rol terug
- [ ] Het virtuele adres wissen
- [ ] De uplink bewaken

Zonder preempt blijft de reserve active.

</details>

<details>
<summary>Waarvoor dient tracking?</summary>

- [ ] De MAC-tabel wissen
- [x] De priority verlagen als een uplink uitvalt
- [ ] De pakketten van een pc volgen

Zo blijft een gateway zonder uitweg niet active.

</details>

<details>
<summary>Priority 110 met decrement 20: welke priority blijft bij uitval van de uplink?</summary>

- [ ] 110
- [ ] 130
- [x] 90

110 min 20 is 90, lager dan 100.

</details>

<details>
<summary>Wat doet standby 20 ip 172.16.20.1?</summary>

- [x] Het virtuele adres van groep 20 instellen
- [ ] Een route toevoegen
- [ ] Het echte adres van de SVI instellen

Het echte adres staat in ip address.

</details>

<details>
<summary>Welk commando toont wie active en standby is?</summary>

- [ ] show vlan brief
- [ ] show etherchannel summary
- [x] show standby brief

Ook priority en virtueel adres staan erin.

</details>

## 7. De mechanismen als één ontwerp

### STP-root en HSRP-active uitlijnen

Maak per VLAN dezelfde switch root **en** active. Anders maakt het verkeer een omweg:

```mermaid
flowchart TD
    A[Pc in VLAN 20] --> B[STP stuurt naar MLS-1] --> C[HSRP active is MLS-2] --> D[Frame gaat over de link tussen MLS-1 en MLS-2] --> E[MLS-2 routeert]
```

Het werkt, dus een ping verraadt niets. Een goed gespreid ontwerp ziet er zo uit:

| VLAN | Functie | STP-root | HSRP active |
| --- | --- | --- | --- |
| 20 | Staff | MLS-1 | MLS-1 |
| 30 | IT | MLS-1 | MLS-1 |
| 40 | Servers | MLS-2 | MLS-2 |
| 50 | Guests | MLS-2 | MLS-2 |
| 99 | Management | MLS-1 | MLS-1 |

Zo werken beide switches, en elk is reserve voor de andere.

### Foutdomeinen

Twee onderdelen zijn pas redundant als **dezelfde storing** ze niet samen uitschakelt. Een **foutdomein** is alles wat door één storing geraakt wordt.

| Ziet er redundant uit | Gemeenschappelijk zwak punt |
| --- | --- |
| twee kabels in dezelfde kabelgoot | één graafschade |
| twee switches op dezelfde stekkerdoos | één stroomuitval |
| twee uplinks op dezelfde lijnkaart | één defecte kaart |
| HSRP met maar één route naar buiten | de router erachter |

### Test jezelf

<details>
<summary>Welke switch maak je per VLAN root en HSRP-active?</summary>

- [x] Dezelfde switch
- [ ] Altijd twee verschillende
- [ ] Een accessswitch

Zo maakt het verkeer geen omweg.

</details>

<details>
<summary>Wat gebeurt er als root en active niet samenvallen?</summary>

- [x] Frames maken een omweg over de link tussen de switches
- [ ] Het verkeer stopt altijd volledig
- [ ] STP schakelt uit

Het werkt, maar langs een langer pad.

</details>

<details>
<summary>Waarom ontdek je die mismatch niet met een ping?</summary>

- [x] De ping slaagt gewoon
- [ ] Ping gebruikt alleen STP
- [ ] Ping werkt niet met VLAN's

Je moet STP en HSRP zelf vergelijken.

</details>

<details>
<summary>Hoe benut je beide distributieswitches?</summary>

- [ ] Door HSRP uit te zetten
- [ ] Door alle priorities gelijk te maken
- [x] Voor sommige VLAN's de ene active, voor andere de andere

Elke switch is dan reserve voor de andere.

</details>

<details>
<summary>Wat is een foutdomein?</summary>

- [ ] Een IP-subnet met fouten
- [ ] Een lijst van logberichten
- [x] Alles wat door een storing samen geraakt wordt

Redundante delen horen in verschillende foutdomeinen.

</details>

<details>
<summary>Wat is het zwakke punt van twee kabels in een kabelgoot?</summary>

- [ ] Ze vormen altijd een lus
- [ ] Ze mogen geen trunk zijn
- [x] Een schade treft ze allebei

Fysiek liggen ze in hetzelfde foutdomein.

</details>

<details>
<summary>Twee switches op een stekkerdoos: wat is het risico?</summary>

- [ ] STP kiest geen root
- [x] Een stroomuitval treft beide
- [ ] LACP werkt niet

De voeding is dan het single point of failure.

</details>

<details>
<summary>Welke root past bij VLAN 40 als MLS-2 er HSRP-active is?</summary>

- [ ] SW-1
- [ ] MLS-1
- [x] MLS-2

Root en active worden uitgelijnd.

</details>

<details>
<summary>Is HSRP genoeg als er maar een router naar buiten is?</summary>

- [ ] Ja, HSRP dekt alles
- [x] Nee, die router blijft een single point of failure
- [ ] Alleen met preempt

HSRP beschermt alleen de eerste hop.

</details>

<details>
<summary>Waarom documenteer je primary en secondary per VLAN?</summary>

- [x] Om te weten welk gedrag je moet verwachten en testen
- [ ] Om de VLAN's te verwijderen
- [ ] Omdat de switch anders niet start

Zonder verwachting zie je geen afwijking.

</details>

## 8. Testen en troubleshooten

### Laag per laag

Zoek de **eerste** schakel die niet klopt. Heeft een VLAN geen trunk, dan hoef je niet naar OSPF te kijken.

| Vraag | Bewijs |
| --- | --- |
| Zijn de interfaces up? | `show ip interface brief` |
| Bestaat het VLAN en loopt het over de trunk? | `show vlan brief`, `show interfaces trunk` |
| Welk pad is actief? | `show spanning-tree vlan 20` |
| Is de bundel volledig? | `show etherchannel summary` |
| Wie is de gateway? | `show standby brief` |
| Zijn er neighbors en routes? | `show ip ospf neighbor`, `show ip route` |
| Werkt de dienst? | ping, traceroute en de toepassing zelf |

### Control plane en data plane

De **control plane** is het overleg tussen toestellen (STP-rollen, neighbors, routes). De **data plane** is het echte verkeer dat daarvan gebruikmaakt. Controleer beide: een neighbor kan `FULL` zijn terwijl jouw subnet ontbreekt, en een ping kan slagen terwijl het reservepad stuk is.

### Een failovertest in vier fasen

```mermaid
flowchart TD
    A[Baseline: noteer rollen en routes] --> B[Schakel precies één ding uit] --> C[Kijk wat overneemt] --> D[Herstel en kijk opnieuw]
```

| Test | Actie | Verwacht |
| --- | --- | --- |
| STP | actieve uplink uit | de reservepoort gaat doorsturen |
| EtherChannel | één lid uit | Port-channel blijft up |
| HSRP | active switch uit | standby wordt active, zelfde virtueel adres |
| Tracking | uplink van de active switch uit | de andere switch neemt over |
| OSPF | één routed link uit | een andere route draagt het verkeer |

### Van vaststelling naar advies

| Onderdeel | Voorbeeld |
| --- | --- |
| requirement | beheer blijft mogelijk bij uitval van één distributieswitch |
| observatie | de beheer-pc gebruikt het echte adres van MLS-1 als gateway |
| risico en impact | valt MLS-1 uit, dan kan IT niets herstellen op afstand |
| maatregel | HSRP op VLAN 99 en het virtuele adres op de pc |
| acceptatietest | schakel MLS-1 uit en bereik een switch in VLAN 99 |

In een labo test je met enkele pings. In productie horen daar monitoring, een herstelplan en gemeten hersteltijden bij.

### Test jezelf

<details>
<summary>Waar begin je te zoeken bij een storing?</summary>

- [ ] Bij het protocol dat je het best kent
- [ ] Altijd bij OSPF
- [x] Bij de eerste schakel die niet klopt

Fouten lager in de keten maken latere controles zinloos.

</details>

<details>
<summary>Wat hoort bij de control plane?</summary>

- [x] STP-rollen, neighbors en routes
- [ ] De kabels
- [ ] De frames van gebruikers

Dat is de informatie waarmee toestellen beslissen.

</details>

<details>
<summary>Wat hoort bij de data plane?</summary>

- [x] Het echte doorsturen van verkeer
- [ ] De keuze van de root
- [ ] De OSPF-buren

De data plane gebruikt de beslissingen.

</details>

<details>
<summary>Waarom is een FULL neighbor niet genoeg?</summary>

- [ ] FULL betekent dat er een fout is
- [ ] Neighbors gebruiken geen IP
- [x] Het gewenste subnet kan toch ontbreken

Controleer ook de routingtabel en het verkeer.

</details>

<details>
<summary>Wat is de eerste fase van een failovertest?</summary>

- [x] De baseline noteren
- [ ] De configuratie wissen
- [ ] Alles tegelijk uitschakelen

Zonder nulmeting kan je niets vergelijken.

</details>

<details>
<summary>Waarom schakel je maar een ding tegelijk uit?</summary>

- [x] Dan weet je wat het gevolg veroorzaakt
- [ ] Omdat LACP dat eist
- [ ] Anders start STP niet

Oorzaak en gevolg blijven zo duidelijk.

</details>

<details>
<summary>Waarom test je ook het herstel?</summary>

- [ ] Om de priority te wissen
- [x] Terugkeren kan andere problemen tonen
- [ ] Herstel gaat altijd vanzelf goed

Denk aan preempt en opnieuw opgebouwde neighbors.

</details>

<details>
<summary>Welk commando toont of interfaces up zijn?</summary>

- [x] show ip interface brief
- [ ] show vlan brief
- [ ] show standby

Het geeft per interface de status.

</details>

<details>
<summary>Welk bewijs toont dat een VLAN over de trunk gaat?</summary>

- [ ] show ip route
- [ ] show standby brief
- [x] show interfaces trunk

De uitvoer noemt de toegelaten VLAN's.

</details>

<details>
<summary>Wat hoort bij een goed advies?</summary>

- [ ] Alleen een screenshot
- [ ] Alleen de commando's
- [x] Observatie, risico, impact, maatregel en test

Zo kan iemand anders beslissen en controleren.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| STP | Spanning Tree Protocol | houdt laag 2 vrij van lussen |
| RSTP | Rapid Spanning Tree Protocol | snellere versie van STP |
| Rapid PVST+ | Rapid Per VLAN Spanning Tree | Cisco: RSTP per VLAN |
| BPDU | Bridge Protocol Data Unit | bericht van STP |
| LACP | Link Aggregation Control Protocol | spreekt een bundel van links af |
| MLAG | Multi-chassis Link Aggregation | bundel over twee switches die samenwerken |
| OSPF | Open Shortest Path First | routeringsprotocol |
| ABR | Area Border Router | router tussen areas |
| ASBR | Autonomous System Boundary Router | router die externe routes binnenbrengt |
| FHRP | First Hop Redundancy Protocol | redundante default gateway |
| HSRP | Hot Standby Router Protocol | FHRP van Cisco |
| VRRP | Virtual Router Redundancy Protocol | open FHRP |
| SVI | Switch Virtual Interface | routerinterface van een VLAN |
| TTL | Time To Live | teller die rondlopende pakketten stopt |

## Kort overzicht

- Redundantie geldt voor het hele pad, niet voor één protocol.
- STP blokkeert bewust een poort; kies zelf de root bridge.
- EtherChannel maakt van meerdere kabels één logische link naar één buur.
- OSPF-areas hangen allemaal aan area 0; een passive interface adverteert zonder neighbors.
- HSRP geeft pc's een virtuele gateway; priority, preempt en tracking bepalen wie active is.
- Lijn STP-root en HSRP-active uit per VLAN.
- Test elke storing apart, met een baseline en bewijs voor en na.
