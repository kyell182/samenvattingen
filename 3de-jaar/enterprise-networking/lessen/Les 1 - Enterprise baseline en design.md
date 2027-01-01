# Les 1: Enterprise baseline en design

Deze les legt stap voor stap uit wanneer een netwerk niet alleen **werkt**, maar ook **goed ontworpen** is. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 1 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch1). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 1](../samenvattingen/Hoofdstuk%201%20-%20Enterprise%20baseline%20en%20design%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- het verschil uitleggen tussen een werkend en een professioneel netwerk;
- een netwerk beoordelen op schaalbaarheid, betrouwbaarheid, security en beheerbaarheid;
- in zones denken en een securityregelmatrix opstellen;
- de basisdocumentatie van een netwerk maken;
- een netwerk methodisch onderzoeken en een risico goed formuleren.

## De route door deze les

```mermaid
flowchart TD
    A[1. Werkend of professioneel] --> B[2. Vier kwaliteiten] --> C[3. Zones] --> D[4. Documentatie]
    D --> E[5. Analysemethode] --> F[6. Show-commando's] --> G[7. Advies geven] --> H[8. Lab en productie]
```

## 1. Werkend of professioneel?

Stel: Vandaele Logistiek heeft een router, een switch, enkele VLAN's, DHCP en NAT. Iedereen kan pingen en op internet. Is het netwerk dan in orde? Voor een labo-oefening misschien, voor een bedrijf niet. Morgen komt er een afdeling bij, valt er een kabel uit of hangt een bezoeker zijn laptop aan het netwerk.

De vraag verschuift van "krijgen toestellen verbinding?" naar "werkt **gewenst** verkeer voorspelbaar, wordt **ongewenst** verkeer aantoonbaar tegengehouden en kan iemand anders dit beheren?"

| Werkend netwerk | Professioneel netwerk |
| --- | --- |
| Toestellen hebben verbinding | De verbindingen zijn bewust ontworpen |
| VLAN's staan er omdat het moest | VLAN's passen in een zonemodel |
| ACL's blokkeren iets | Elke ACL hoort bij een eis |
| Problemen lost men op door te proberen | Troubleshooting gebeurt methodisch |
| Weinig documentatie | Documentatie hoort bij het beheer |

Een paar woorden uit dat voorbeeld, want de rest van de les bouwt erop:

| Woord | Wat het is | Waarom je het nodig hebt |
| --- | --- | --- |
| **Router** | verbindt verschillende IP-netwerken en kiest de weg | zonder router praat het ene netwerk niet met het andere |
| **Switch** | verbindt toestellen binnen een netwerk | elk toestel krijgt er een poort op |
| **VLAN** (*Virtual LAN*) | verdeelt een switch in gescheiden virtuele netwerken | bijvoorbeeld medewerkers en gasten apart op dezelfde hardware |
| **DHCP** (*Dynamic Host Configuration Protocol*) | deelt automatisch IP-adressen en instellingen uit | niemand hoeft elke laptop met de hand in te stellen |
| **NAT** (*Network Address Translation*) | vertaalt interne adressen naar een publiek adres | interne adressen zijn op internet niet bruikbaar |
| **ACL** (*Access Control List*) | lijst met regels die verkeer toelaat of weigert | zo beperk je wie waar bij mag |
| **Ping** | stuurt een testpakketje en wacht op antwoord | snelle controle of een adres bereikbaar is |
| **Trunk** | een link die meerdere VLAN's tegelijk vervoert | anders heb je per VLAN een kabel nodig |

**Professioneel** betekent dus niet: meer of duurdere toestellen. Het betekent dat je van elke keuze kan zeggen **waarom** ze er is en dat je kan **aantonen** dat ze doet wat bedoeld was. **Voorspelbaar** wil zeggen dat je vooraf kan voorspellen wat een pakket zal doen, ook na een wijziging of bij een storing.

### De redeneerketen

Alles begint bij wat het bedrijf nodig heeft. Een **requirement** is een eis: wat moet wel en niet kunnen.

```mermaid
flowchart TD
    A[Bedrijfsbehoefte] --> B[Requirement: wat wel, wat niet]
    B --> C[Ontwerp: zones, VLAN's, subnetten]
    C --> D[Configuratie: trunks, routing, ACL's, NAT]
    D --> E[Operationele toestand: wat doet het netwerk echt]
    E --> F[Testbewijs: klopt het met de eis]
    F -.->|verschil gevonden| C
```

Lees het schema van boven naar onder, met een voorbeeld:

1. **Bedrijfsbehoefte:** "Bezoekers willen tijdens een vergadering hun mail lezen."
2. **Requirement:** bezoekers kunnen op internet, maar niet bij interne servers of beheer. Een goede eis zegt dus ook wat **niet** mag.
3. **Ontwerp:** je beslist op papier hoe je dat oplost: een eigen gast-VLAN, een eigen subnet en een filter.
4. **Configuratie:** je tikt dat in op switch en router.
5. **Operationele toestand:** wat de toestellen op dit moment echt doen. Een kabel kan los zijn, een poort kan in het verkeerde VLAN staan, een filter kan nergens toegepast zijn.
6. **Testbewijs:** je probeert het uit en vergelijkt met de eis.

De volgorde is belangrijk. Begin je bij de configuratie, dan weet je achteraf niet meer of een regel nodig was.

### Vijf niveaus van zekerheid

De belangrijkste denkfout is "de ACL staat er, dus het is beveiligd". Houd deze vijf uit elkaar:

| Niveau | Voorbeeld | Wat weet je nog niet? |
| --- | --- | --- |
| Requirement | Gasten mogen enkel naar internet | of het ontwerp dat kan |
| Ontwerp | Gasten krijgen een eigen VLAN | of de configuratie klopt |
| Configuratie | Er bestaat een ACL met deny-regels | of die ACL actief is |
| Operationele toestand | De ACL hangt op een interface en de tellers lopen | of alle gevallen juist zijn |
| Testbewijs | Gast bereikt internet, niet het intranet | hoe het zit met wat je niet testte |

> [!TIP]
> **Onthoud:** configuratie is wat je **bedoelt**, de toestand en de test tonen wat er **gebeurt**.

**Wat is een goede test?** Je schrijft **vooraf** op wat je verwacht, en pas dan voer je ze uit:

| Test | Verwacht | Werkelijk | Besluit |
| --- | --- | --- | --- |
| gast-laptop opent een externe website | werkt | werkt | in orde |
| gast-laptop opent het intranet | geblokkeerd | de pagina opent | **eis niet gehaald** |

Zonder de kolom "verwacht" zou de tweede regel als een geslaagde verbinding lijken. Een **gerichte test** is een test die precies een eis nabootst: juiste bron, juist doel en juiste dienst.

Een test heeft ook grenzen. Slaagt "gast opent het intranet niet", dan weet je niets over de fileserver, over de beheerpagina van de switch of over een tweede weg via wifi. Je bewijst enkel wat je getest hebt. Daarom kies je meerdere testen die samen de eis afdekken.

**Waarom ping niet genoeg is als beoordeling:** ping zegt enkel "dit adres antwoordt". Het zegt niets over wat niet mag, niets over wat gebeurt bij groei of uitval, en niets over of een collega het netwerk begrijpt.

### Test jezelf

<details>
<summary>Welke vraag stelt een beheerder van een professioneel netwerk naast de vraag of er verbinding is?</summary>

- [ ] Welke kleur hebben de poorten
- [x] Wordt ongewenst verkeer aantoonbaar tegengehouden
- [ ] Hoe lang zijn de kabels

Gewenst verkeer moet werken en ongewenst verkeer moet beperkt worden.

</details>

<details>
<summary>Wat is een requirement?</summary>

- [ ] Een testresultaat
- [x] Een eis: wat wel en niet moet kunnen
- [ ] Een configuratieregel op de router

Alles vertrekt van de eis.

</details>

<details>
<summary>Wat komt in de redeneerketen vlak voor het ontwerp?</summary>

- [ ] De configuratie
- [ ] Het testbewijs
- [x] De requirement

Eerst weten wat nodig is, dan ontwerpen.

</details>

<details>
<summary>Wat bewijst een ACL in de configuratie?</summary>

- [ ] Dat de testen geslaagd zijn
- [x] Enkel dat de regels geconfigureerd zijn
- [ ] Dat het netwerk beveiligd is

Plaats, richting en effect moet je nog controleren.

</details>

<details>
<summary>Op welk niveau van zekerheid hoort de vaststelling dat de tellers van een toegepaste ACL oplopen?</summary>

- [ ] Requirement
- [x] Operationele toestand
- [ ] Ontwerp

Het toont wat het netwerk nu doet.

</details>

<details>
<summary>Wat levert het sterkste bewijs dat een eis gehaald wordt?</summary>

- [ ] Een mooie topologietekening
- [ ] Een volledige running-config
- [x] Gerichte testen met een vooraf bepaald verwacht resultaat

Zonder verwacht resultaat zegt een test weinig.

</details>

<details>
<summary>Wat weet je na een geslaagde test niet?</summary>

- [x] Of niet-geteste diensten en paden ook kloppen
- [ ] Welke bron je gebruikte
- [ ] Of het geteste pad werkt

Een test bewijst enkel wat je test.

</details>

<details>
<summary>Hoe verhouden configuratie en testen zich?</summary>

- [ ] Ze bewijzen altijd hetzelfde
- [ ] Testen komen voor de requirement
- [x] Configuratie toont de bedoeling, testen tonen het effect

Daarom heb je beide nodig.

</details>

<details>
<summary>Waarom is ping naar alles geen voldoende beoordeling van een bedrijfsnetwerk?</summary>

- [ ] Ping is enkel voor switches
- [ ] Ping werkt nooit tussen VLANs
- [x] Het zegt niets over wat niet mag, over groei of over beheer

Bereikbaarheid is maar een deel.

</details>

## 2. De vier kwaliteiten van een enterprise netwerk

Enterprise betekent niet gewoon "groot". Het betekent dat het netwerk gecontroleerd kan meegroeien.

```mermaid
mindmap
  root((Enterprise netwerk))
    Schaalbaarheid
      groeiruimte
      logisch IP-plan
    Betrouwbaarheid
      redundantie
      failover getest
    Security
      least privilege
      allow en deny testen
    Beheerbaarheid
      documentatie
      naamgeving
```

| Kwaliteit | Vraag | Bewijs |
| --- | --- | --- |
| Schaalbaarheid | Kan het groeien zonder herbouw? | adresruimte, capaciteitsplan |
| Betrouwbaarheid | Blijft de dienst werken bij een fout? | failovertest |
| Security | Kan men enkel wat nodig is? | regelmatrix, allow- en deny-testen |
| Beheerbaarheid | Kan iemand anders dit onderhouden? | documentatie, logging, back-up |

Een **kwaliteit** is een eigenschap die je niet ziet aan een werkende ping. Elke kwaliteit heeft een vraag en een **bewijs**: iets wat je aan iemand anders kan tonen.

### Schaalbaarheid

Zet je alle medewerkers in een enkel VLAN met subnet `172.16.10.0/24`, dan zitten ze in een **broadcast domain**, kan je per afdeling geen aparte regels maken en moet je alles hernummeren als het vol raakt. Verdeel per functie en laat ruimte over.

**Schaalbaarheid** betekent dus: je kan gebruikers, VLAN's, switches, locaties of diensten toevoegen zonder het ontwerp te herdoen.

Twee begrippen uit dat voorbeeld:

- Een **broadcast domain** is de groep toestellen die elkaars **broadcasts** ontvangen. Een broadcast is een bericht aan iedereen, bijvoorbeeld "wie heeft dit IP-adres?". Hoe groter de groep, hoe meer toestellen elk bericht moeten verwerken en hoe meer er bij een besmet toestel binnen bereik zijn.
- Een **prefix** zoals `/24` zegt hoeveel van de 32 bits van een IPv4-adres het netwerk aanduiden. De rest zijn **hostbits**, voor de toestellen. Twee adressen gaan altijd verloren: het netwerkadres en het broadcastadres.

| Prefix | Hostbits | Bruikbare adressen |
| --- | --- | --- |
| `/24` | 8 | 254 |
| `/25` | 7 | 126 |
| `/26` | 6 | 62 |

**Rekenvoorbeeld.** Een `/24` heeft 8 hostbits: 2^8 - 2 = **254** bruikbare adressen. Telt Staff nu 90 toestellen en groeit dat 20 % per jaar, dan zijn dat na 5 jaar 90 x 1,2^5 = **224** toestellen. Dat past nog net. Een `/26` (62 adressen) was nu al te klein.

> [!NOTE]
> **Extra (niet uit de cursus):** dit rekenvoorbeeld. Grotere subnetten zijn niet automatisch beter: een groot broadcast domain is ook een grote zone om te beveiligen.

### Betrouwbaarheid

Een **single point of failure** (SPOF) is een onderdeel waarvan de uitval een dienst of het hele netwerk platlegt. Doet een enkele router alle inter-VLAN routing over een enkele kabel, dan zijn dat twee SPOF's.

```mermaid
flowchart LR
    subgraph Kwetsbaar
      R1[Router] --- S1[Core switch] --- P1[Alle VLAN's]
    end
    subgraph Beter
      R2[Router A] --- S2[Core switch]
      R3[Router B] --- S2
      S2 --- P2[Alle VLAN's]
    end
```

Redundantie die je nooit test, is een vermoeden. Een **failovertest** schakelt bewust een link uit en controleert of het verkeer het andere pad neemt, en ook of alles netjes terugkeert.

**Redundantie** is een reserve voorzien: een tweede link, toestel of voeding. **Failover** is het overschakelen naar die reserve wanneer het eerste onderdeel uitvalt. Een betrouwbaar netwerk vraagt niet dat niets ooit stukgaat, wel dat de belangrijke dienst dan blijft werken. In de tekening blijft de core switch overigens zelf nog een SPOF: redundantie neemt zelden alles weg.

### Security

**Least privilege**: een gebruiker of toestel krijgt enkel de toegang die nodig is. Test daarom altijd in **paren**:

| Test | Voorbeeld | Toont aan |
| --- | --- | --- |
| Positief | Staff opent het intranet | wat nodig is, werkt |
| Negatief | Een gast probeert hetzelfde | de grens houdt stand |

Een ping is niet genoeg: een server kan ping blokkeren en toch zijn website aanbieden. Test de **dienst** uit de eis.

Een **dienst** is wat een server aanbiedt op een bepaalde **poort**: een website op TCP 443 (HTTPS), beheer op TCP 22 (SSH). Ping gebruikt een ander protocol, **ICMP**, zonder poorten. Daardoor kan ping geblokkeerd zijn terwijl de website gewoon open staat, en omgekeerd.

### Beheerbaarheid

Een netwerk dat enkel de bouwer begrijpt, is slecht beheerbaar. Proef: geef je documentatie aan iemand die het netwerk niet bouwde. Vindt die de gateway van een VLAN en de plaats van een ACL zonder alle configuraties te lezen?

In een beheerbaar netwerk is er minstens: een overzicht van VLAN's en IP-adressen, namen die iets zeggen (`SW-GELIJKVLOERS` in plaats van `Switch1`), een lijst van wat waarom gefilterd wordt, **logging** (toestellen houden bij wat er gebeurt) en een **back-up** van de configuraties.

### Niets is gratis

| Verbetering | Wint | Kost |
| --- | --- | --- |
| Extra uplink | beschikbaarheid | STP, EtherChannel of routing moet dat pad beheren, anders krijg je een loop |
| Fijnere segmentatie | kleinere fout- en vertrouwensdomeinen | meer VLAN's, regels en papier |
| Strikte ACL | kleiner aanvalsoppervlak | een vergeten eis blokkeert echt werk |
| Centrale dienst | eenvoudiger beheer | de dienst wordt zelf kritiek |
| Meer logging | betere analyse | opslag, juiste klok en iemand die kijkt |

Enkele woorden uit die tabel:

- Een **uplink** is de verbinding van een switch naar het toestel erboven.
- Een **switching loop** ontstaat als switches in een kring verbonden zijn zonder bescherming. Een broadcast blijft dan eindeloos rondgaan en vermenigvuldigt zich, tot het netwerk vastloopt. Een extra kabel kan het netwerk dus net **minder** betrouwbaar maken.
- **STP** (*Spanning Tree Protocol*) voorkomt zo'n lus door een van de paden tijdelijk te blokkeren. **EtherChannel** bundelt meerdere kabels tot een logische link. Beide komen in les 2.
- **Segmentatie** is het netwerk opdelen in kleinere stukken. Een fout of aanval blijft dan in een stuk.
- Het **aanvalsoppervlak** is alles wat een aanvaller kan proberen te bereiken.

Er bestaat dus geen "maximaal" netwerk. Je kiest wat de winst waard is, op basis van wat een uitval of misbruik het bedrijf zou kosten.

### Test jezelf

<details>
<summary>Welke vier kwaliteiten beoordeel je bij een enterprise netwerk?</summary>

- [ ] Snelheid, prijs, kleur en merk
- [ ] Bereik, airtime, duty cycle en kost
- [x] Schaalbaarheid, betrouwbaarheid, security en beheerbaarheid

Ze komen telkens met bewijs.

</details>

<details>
<summary>Wat betekent schaalbaarheid?</summary>

- [ ] Zo groot mogelijke subnetten gebruiken
- [ ] Altijd de snelste switch kopen
- [x] Kunnen groeien zonder telkens opnieuw te ontwerpen

Groeiruimte en een herhaalbaar model.

</details>

<details>
<summary>Hoeveel bruikbare adressen heeft een subnet met prefix 24?</summary>

- [x] 254
- [ ] 256
- [ ] 62

8 hostbits geven 256 adressen, min netwerk en broadcast.

</details>

<details>
<summary>Wat is een single point of failure?</summary>

- [ ] Een poort zonder VLAN
- [ ] Een foute ping
- [x] Een onderdeel waarvan de uitval een dienst of het netwerk platlegt

Bijvoorbeeld een enkele router voor alle VLANs.

</details>

<details>
<summary>Wat doe je bij een failovertest?</summary>

- [ ] De configuratie wissen
- [ ] Enkel het schema bekijken
- [x] Bewust iets uitschakelen en kijken of het alternatief werkt en later herstelt

Ongeteste redundantie is een vermoeden.

</details>

<details>
<summary>Wat is least privilege?</summary>

- [x] Enkel de toegang geven die nodig is
- [ ] Alles blokkeren
- [ ] Iedereen dezelfde rechten geven

Niet meer en niet minder.

</details>

<details>
<summary>Wat is een negatieve test?</summary>

- [ ] Een test die mislukt door een fout van de tester
- [ ] Een ping zonder antwoord naar een uitgeschakelde pc
- [x] Controleren dat verboden verkeer echt geblokkeerd wordt

Ze toont dat de grens standhoudt.

</details>

<details>
<summary>Waarom is een ping niet altijd genoeg om security te testen?</summary>

- [x] Ping kan geblokkeerd zijn terwijl de dienst open staat, of omgekeerd
- [ ] Ping versleutelt het verkeer
- [ ] Ping gebruikt poort 443

Test de dienst uit de eis.

</details>

<details>
<summary>Wanneer is een netwerk goed beheerbaar?</summary>

- [ ] Als enkel de bouwer het kent
- [x] Als iemand anders het met de documentatie kan begrijpen en veilig wijzigen
- [ ] Als er geen ACLs zijn

Overdraagbaarheid is de proef.

</details>

<details>
<summary>Welk nieuw risico brengt een tweede uplink zonder loopvrij ontwerp?</summary>

- [ ] Te weinig IP-adressen
- [ ] Een trager DNS-antwoord
- [x] Een switching loop

Meer onderdelen vragen ook beheer.

</details>

## 3. Denken in zones

Een **zone** is een deel van het netwerk met een doel en een **vertrouwensniveau**.

| Begrip | Laag | Is |
| --- | --- | --- |
| **VLAN** | 2 | een technische scheiding op de switch |
| **Subnet** | 3 | een IP-adresbereik |
| **Zone** | ontwerp | een keuze op basis van functie, risico en rechten |

Een zone kan uit meerdere VLAN's bestaan. En een VLAN is pas een echte grens als **routing en filtering** het beleid afdwingen.

Zo ziet Vandaele Logistiek er logisch uit, met elke zone in een eigen kleur:

![Logische topologie van Vandaele Logistiek](./assets/netwerk-zones.svg)

| Zone | Vertrouwen | Waarom |
| --- | --- | --- |
| Internet | zeer laag | niet van het bedrijf |
| Guests | laag | onbekende toestellen |
| Staff | gemiddeld tot hoog | eigen medewerkers |
| Servers | hoog | bevatten data en diensten |
| Management | zeer hoog | wie daar binnen is, beheert de infrastructuur |

Een laag vertrouwde zone krijgt **nooit vanzelf** toegang tot een hogere.

**Vertrouwen** zegt hoe zeker je bent dat toestellen in die zone zich goed gedragen, en hoeveel schade er is als het misgaat. Een laptop van het bedrijf wordt bijgewerkt en beheerd, een laptop van een bezoeker niet. Een server bevat de gegevens zelf, en wie in de managementzone zit, kan de regels van het hele netwerk aanpassen.

Voorbeeld van een zone met meerdere VLAN's: een school heeft een VLAN voor studenten en een VLAN voor personeel. Beide vallen onder de zone "interne gebruikers" als ze dezelfde rechten krijgen.

### De securityregelmatrix

Voor je iets configureert, schrijf je op wie met wie mag praten. Een bruikbare matrix noemt bron, doel, dienst, actie, wie de noodzaak bevestigt en hoe je het bewijst.

| Bron | Doel | Dienst | Actie | Bewijs |
| --- | --- | --- | --- | --- |
| Staff | Intranet | HTTPS (443) | allow | pagina opent |
| Guests | Internet | web en DNS | allow | externe site opent |
| Guests | alle interne netten | alle IP | deny | negatieve testen |
| IT | Management | SSH (22) | allow | aanmelden lukt |
| Staff | Management | alle IP | deny | verbinding faalt |

Zonder matrix groeit een netwerk zo: een toepassing werkt niet, iemand voegt een brede regel toe, het werkt, niemand noteert waarom, en een half jaar later durft niemand de regel nog te verwijderen.

Elke regel lees je als een zin: "**Staff** mag naar het **intranet** met **HTTPS**." **Allow** betekent toelaten, **deny** weigeren. De kolom "Bewijs" zegt hoe je later nagaat dat de regel klopt. In een echt bedrijf noteer je er ook de **eigenaar** bij: wie kan bevestigen dat de toegang nog nodig is.

De gebruikte diensten: **HTTPS** is beveiligd webverkeer (TCP 443), **DNS** (*Domain Name System*) zet namen zoals `www.voorbeeld.be` om naar IP-adressen (poort 53), **SSH** (*Secure Shell*) is versleuteld beheer op afstand (TCP 22).

### Waar staat het controlepunt?

```mermaid
flowchart LR
    H[Bronhost] --> V[Access VLAN] --> G[Default gateway] --> C{ACL of firewall} --> D[Doelzone]
    C -->|deny| X[Weggegooid]
```

Filteren werkt alleen waar het verkeer **werkelijk langskomt**: zet je de ACL op een andere interface, dan verandert er niets.

![De ACL staat inbound op de subinterface van de gasten](./assets/netwerk-acl.svg)

Het verkeer tussen twee VLAN's gaat altijd via de **default gateway**: het adres waar een toestel alles naartoe stuurt wat niet in zijn eigen subnet ligt. Daar zet je daarom het controlepunt. Een **ACL** kijkt per pakket naar afzender, bestemming en eventueel poort. Een **firewall** doet hetzelfde, maar kan meer (zie punt 8). **Inbound** betekent: controleren op het moment dat het pakket de interface **binnenkomt**.

Verkeer tussen twee toestellen **in hetzelfde VLAN** komt niet langs de gateway. De ACL op de router houdt dat dus niet tegen; daarvoor dient client isolation.

### Voorbeeld: het gastennetwerk

Gasten naar internet lijkt eenvoudig, maar stel ook deze vragen: mogen ze DNS van het bedrijf gebruiken? Printers? Elkaar? De loginpagina van een switch?

- **Captive portal:** de webpagina waar een gast eerst de voorwaarden aanvaardt of zich aanmeldt.
- **Client isolation:** gasten kunnen elkaar niet bereiken.

Zo kan de ACL eruitzien:

```text
ip access-list extended GUEST-IN
 permit udp any eq 68 any eq 67
 permit icmp 172.16.50.0 0.0.0.255 host 172.16.50.1
 deny   ip   172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255
 permit ip   172.16.50.0 0.0.0.255 any
!
interface GigabitEthernet0/0.50
 ip access-group GUEST-IN in
```

| Regel | Wat doet het? |
| --- | --- |
| `ip access-list extended GUEST-IN` | maakt een **extended** ACL met de naam `GUEST-IN`. Extended kan filteren op bron, doel, protocol en poort. |
| `permit udp any eq 68 any eq 67` | laat UDP van poort 68 (DHCP-client) naar poort 67 (DHCP-server) door. Zo krijgt een gast een adres. |
| `permit icmp 172.16.50.0 0.0.0.255 host 172.16.50.1` | een gast mag zijn eigen gateway pingen. `host` betekent exact dat ene adres. |
| `deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255` | weigert al het IP-verkeer van gasten naar elk intern adres `172.16.x.x`. |
| `permit ip 172.16.50.0 0.0.0.255 any` | laat al het andere verkeer van gasten door: dat is het internet. |
| `!` | enkel een scheidingsregel, doet niets. |
| `interface GigabitEthernet0/0.50` | gaat naar de **subinterface** van VLAN 50, de gateway van de gasten. |
| `ip access-group GUEST-IN in` | **past de ACL toe** op verkeer dat hier binnenkomt. Zonder deze regel doet de ACL niets. |

De laatste regel is ruimer dan de matrix: ze laat alle IP naar het internet door. Wil je enkel web en DNS, vervang ze dan door permits voor TCP 80 en 443 en voor DNS (poort 53).

**Voorbeeld:** een gast (`172.16.50.60`) opent het intranet op `172.16.40.10`. De router test van boven naar onder: de DHCP-regel past niet (andere poorten), de ping-regel past niet (geen ping naar de gateway), de `deny`-regel past wel, want het doel begint met `172.16`. Het pakket verdwijnt en de router kijkt niet verder. Surft de gast naar een publiek adres, dan passen de eerste drie regels niet en laat de laatste het door.

In de wildcard mask betekent een `0` "dit deel moet exact kloppen" en `255` "dit deel mag alles zijn". `172.16.0.0 0.0.255.255` is dus elk adres dat begint met `172.16`.

Een router leest **van boven naar onder** en stopt bij de eerste regel die past. Past er geen, dan wordt het pakket geweigerd (de *implicit deny*). De **wildcard mask** `0.0.0.255` is het omgekeerde van `255.255.255.0`.

> [!NOTE]
> **Extra (niet uit de cursus):** de uitgeschreven commando's. De eerste regel laat DHCP door; zonder die regel krijgt een nieuwe gast geen adres. Werkt de DNS-server intern, dan is daar ook een `permit` voor nodig, boven de `deny`.

Probeer het uit. Kies wat er op de router staat en kijk welke testen slagen:

<SpelerSimulatie naam="gastennetwerk-test" />

Een **captive portal** en **client isolation** regel je meestal niet met deze ACL, maar op de wifi-apparatuur of switch.

### De managementzone

Hier zitten de beheeradressen van switches en routers, de firewallinterface en de monitoring- en logservers. Is die zone bereikbaar vanuit elk VLAN, dan kan elke besmette laptop proberen in te loggen op je infrastructuur.

Beperk de toegang tot IT of een beheerserver, gebruik **SSH** in plaats van Telnet, gebruik sterke authenticatie en log mislukte pogingen.

| Model | Betekenis | Let op |
| --- | --- | --- |
| **In-band** | beheer over dezelfde kabels als het gewone verkeer | eenvoudig, maar filteren is cruciaal |
| **Out-of-band** | een apart beheerpad | ook bruikbaar als het datanet stuk is, maar duurder |

Een **jump host** is een extra beveiligde server die je als enige tussenstap naar de toestellen gebruikt.

**Telnet** stuurt alles, ook je wachtwoord, leesbaar over het netwerk; SSH versleutelt het. **Sterke authenticatie** betekent meer dan een zwak gedeeld wachtwoord, bijvoorbeeld een persoonlijk account met een tweede controle.

Out-of-band is handig omdat je een toestel nog kan bereiken als het gewone netwerk door een fout plat ligt. Bij in-band sluit je jezelf met een verkeerde regel soms zelf buiten.

### Test jezelf

<details>
<summary>Wat is een zone?</summary>

- [ ] Een enkele switchpoort
- [x] Een deel van het netwerk met een doel en een vertrouwensniveau
- [ ] Een ander woord voor een kabel

Het is een ontwerpkeuze.

</details>

<details>
<summary>Op welke laag werkt een VLAN?</summary>

- [ ] Laag 3
- [x] Laag 2
- [ ] Laag 7

Een subnet hoort bij laag 3.

</details>

<details>
<summary>Kan een zone uit meerdere VLANs bestaan?</summary>

- [ ] Nee, altijd precies een
- [x] Ja
- [ ] Enkel voor management

Bijvoorbeeld studenten en medewerkers als interne gebruikers.

</details>

<details>
<summary>Wanneer wordt een VLAN een echte vertrouwensgrens?</summary>

- [ ] Zodra het een naam heeft
- [x] Als routing en filtering het beleid afdwingen
- [ ] Zodra er DHCP is

Zonder filtering kan verkeer gewoon gerouteerd worden.

</details>

<details>
<summary>Welke zone heeft het hoogste vertrouwensniveau?</summary>

- [x] Management
- [ ] Internet
- [ ] Guests

Daar beheer je de infrastructuur.

</details>

<details>
<summary>Wat leg je vast in een securityregelmatrix?</summary>

- [x] Welke bron welk doel met welke dienst wel of niet mag bereiken
- [ ] De wachtwoorden van de beheerders
- [ ] Welke kabel in welke poort zit

Het liefst met eigenaar en bewijs.

</details>

<details>
<summary>In welke volgorde leest een router de regels van een ACL?</summary>

- [x] Van boven naar onder, de eerste die past wint
- [ ] Van onder naar boven
- [ ] Alle regels samen, deny wint altijd

Daarom is de volgorde belangrijk.

</details>

<details>
<summary>Wat gebeurt er met een pakket dat op geen enkele ACL-regel past?</summary>

- [x] Het wordt geweigerd
- [ ] Het wordt teruggestuurd naar een switch
- [ ] Het wordt doorgelaten

Dat is de implicit deny.

</details>

<details>
<summary>Wat is een captive portal?</summary>

- [ ] Een beveiligde beheerserver
- [ ] Een reservepad voor management
- [x] Een webpagina waar een gast voorwaarden aanvaardt of zich aanmeldt

Pas daarna krijgt de gast toegang.

</details>

<details>
<summary>Wat is out-of-band management?</summary>

- [ ] Beheer via het gast-VLAN
- [x] Beheer via een apart pad, los van het gewone verkeer
- [ ] Beheer zonder wachtwoord

Handig als het datanetwerk stuk is.

</details>

## 4. Documentatie

Zonder documentatie begint elke storing met uitzoeken hoe het netwerk in elkaar zit.

Maak altijd onderscheid tussen wat je **wil** en wat er **is**:

| Begrip | Betekenis | Voorbeeld |
| --- | --- | --- |
| **Desired state** | hoe het hoort volgens het ontwerp | gasten enkel naar internet |
| **Current state** | wat configuratie en testen nu tonen | gast bereikt het intranet |
| **Gap** | het verschil | het beleid wordt niet afgedwongen |
| **Actie** | de wijziging | filter op het juiste pad |
| **Validatie** | de test die het bewijst | internet werkt, intranet niet |

### Wat documenteer je?

| Document | Beantwoordt |
| --- | --- |
| Topologietekening | welke toestellen en verbindingen? |
| VLAN-tabel | welke VLAN's, met welk doel? |
| IP-adresplan | welke subnetten en gateways? |
| Zoneschema | welke vertrouwensniveaus? |
| Routingoverzicht | waar wordt over het pad beslist? |
| Securityregelmatrix | wat mag wel en niet? |
| Testplan | hoe bewijs je dat? |
| Risicolijst | wat moet eerst beter? |

De drie begrippen uit de eerste tabel samen, met een voorbeeld: volgens het ontwerp mogen gasten enkel naar internet (desired), een test toont dat ze het intranet openen (current), het verschil is de **gap**, de actie is de ACL toepassen en de validatie is dezelfde test herhalen. Zonder dat onderscheid lees je een mooie tekening als bewijs, terwijl ze enkel toont wat ooit de bedoeling was.

### Fysiek of logisch?

| Topologie | Toont | Helpt bij |
| --- | --- | --- |
| **Fysiek** | toestellen, kabels, poorten | "welke kabel is stuk?" |
| **Logisch** | VLAN's, subnetten, zones, routing | "wie kan bij wie?" |

De tekening bij punt 3 is een logische topologie.

Stel: een printer doet niets meer. In de **fysieke** topologie zoek je op welke switchpoort en kabel hij hangt. Stel: de printer antwoordt, maar enkel voor een afdeling. Dan kijk je in de **logische** topologie in welk VLAN en subnet hij zit en welke regels ertussen staan.

### IP-adresplan

| VLAN | Naam | Subnet | Gateway | DHCP-range |
| --- | --- | --- | --- | --- |
| 20 | Staff | `172.16.20.0/24` | `.1` | `.50` tot `.200` |
| 30 | IT | `172.16.30.0/24` | `.1` | `.50` tot `.100` |
| 40 | Servers | `172.16.40.0/24` | `.1` | geen, vaste adressen |
| 50 | Guests | `172.16.50.0/24` | `.1` | `.50` tot `.200` |
| 99 | Management | `172.16.99.0/24` | `.1` | geen |

Lees een rij zo: VLAN 20 heet Staff, gebruikt de adressen `172.16.20.1` tot `.254`, met de router op `.1`. De **DHCP-range** is het stuk dat automatisch uitgedeeld wordt. De adressen erbuiten (hier `.2` tot `.49`) houd je vrij voor toestellen met een vast adres, zoals printers, zodat DHCP nooit hetzelfde adres nog eens weggeeft.

Een **DNS-record** is de regel die een naam aan een adres koppelt, bijvoorbeeld `intranet` naar `172.16.40.10`.

Servers krijgen een **vast** adres: verandert het, dan wijzen DNS-records en ACL's naar het verkeerde toestel.

Een **VLAN zonder naam of doel** is verdacht: niemand durft het te verwijderen, en het staat misschien op elke trunk.

### Documentatie veroudert

Zet bij elk document: titel en bereik, datum of versie, eigenaar, bron (gezien, uit de configuratie of aangenomen), laatste controle en bekende afwijkingen.

Dat zijn de **metadata**: gegevens over het document zelf. Een tekening zonder datum of eigenaar kan drie jaar oud zijn zonder dat iemand het merkt.

Goed bewijs is **relevant, herhaalbaar, gedateerd, verklaard en veilig** (zonder wachtwoorden of sleutels). Niet "ping werkte", maar:

```text
Vraag:     is management enkel bereikbaar vanuit IT?
Bron:      IT-pc 172.16.30.50
Doel:      SW-1 172.16.99.11, SSH (TCP 22)
Verwacht:  allow
Werkelijk: verbinding opent
Conclusie: positieve test slaagt, deny-testen volgen vanuit Staff en Guests
```

| Eigenschap | Betekenis |
| --- | --- |
| relevant | toont net wat de vraag beantwoordt, niet de volledige configuratie |
| herhaalbaar | iemand anders kan dezelfde test met dezelfde bron en hetzelfde doel doen |
| gedateerd | je weet wanneer de toestand zo was |
| verklaard | er staat bij wat de uitvoer betekent |
| veilig | wachtwoorden en sleutels (**secrets**) zijn verwijderd of gemaskeerd |

In het voorbeeld is `SW-1` een switch en `172.16.99.11` zijn beheeradres.

### Test jezelf

<details>
<summary>Wat is de desired state?</summary>

- [ ] De laatste back-up
- [ ] Wat de testen vandaag tonen
- [x] Hoe het netwerk volgens het ontwerp hoort te zijn

De current state is wat er echt is.

</details>

<details>
<summary>Wat is een gap?</summary>

- [x] Het verschil tussen gewenste en werkelijke toestand
- [ ] Een vrije switchpoort
- [ ] Een ontbrekende kabel in het rek

Daaruit volgt een actie en een validatie.

</details>

<details>
<summary>Welke topologie toont VLANs, subnetten en zones?</summary>

- [x] De logische topologie
- [ ] Geen van beide
- [ ] De fysieke topologie

Fysiek gaat over kabels en poorten.

</details>

<details>
<summary>Welke topologie helpt bij de vraag welke kabel stuk kan zijn?</summary>

- [ ] De securityregelmatrix
- [x] De fysieke topologie
- [ ] De logische topologie

Ze toont toestellen, kabels en poorten.

</details>

<details>
<summary>Waarom krijgen servers een vast adres?</summary>

- [ ] DHCP werkt niet in een servernetwerk
- [ ] Vaste adressen zijn sneller
- [x] Anders wijzen DNS-records en ACLs na een wijziging naar het verkeerde toestel

Houd ook de DHCP-range apart.

</details>

<details>
<summary>Waarom is een VLAN zonder naam of doel een probleem?</summary>

- [ ] Het kan geen IP-adressen krijgen
- [ ] Het gebruikt dubbel zoveel stroom
- [x] Niemand durft het te verwijderen en het kan op trunks staan

Elk VLAN krijgt naam, doel en eigenaar.

</details>

<details>
<summary>Welke metadata zet je bij netwerkdocumentatie?</summary>

- [ ] De wachtwoorden van de toestellen
- [ ] Enkel de titel
- [x] Datum, eigenaar, bron en laatste controle

Zo weet je hoe betrouwbaar ze is.

</details>

<details>
<summary>Wat is een goede bewijsnotitie?</summary>

- [ ] Een screenshot zonder datum
- [x] Vraag, bron, doel, verwacht, werkelijk en conclusie
- [ ] Ping werkte

Iemand anders moet de test kunnen herhalen.

</details>

<details>
<summary>Wat hoort zeker niet in een analyseverslag?</summary>

- [ ] Het gebruikte commando
- [x] Wachtwoorden en sleutels
- [ ] Het tijdstip van de controle

Maskeer secrets.

</details>

## 5. Een netwerk methodisch analyseren

Meteen commando's typen en wat pingen voelt actief, maar je slaat vragen over. Werk in stappen:

```mermaid
flowchart TD
    A[1. Verken de topologie] --> B[2. VLAN's en subnetten] --> C[3. Routing en NAT] --> D[4. Zones en regels]
    D --> E[5. Gericht testen] --> F[6. Risico's benoemen] --> G[7. Verbeteringen] --> H[8. Conclusie]
```

In elke stap doorloop je dezelfde kleine cyclus:

```mermaid
flowchart LR
    V[Vraag] --> W[Verwachting] --> O[Observatie] --> G[Vergelijking] --> C[Conclusie] --> V
```

Die cyclus voorkomt dat je zomaar iets probeert. Voorbeeld:

| Onderdeel | Invulling |
| --- | --- |
| Vraag | kan een gast de interne webserver bereiken? |
| Verwachting | nee, want gasten zijn een laag vertrouwde zone |
| Observatie | de webpagina opent |
| Vergelijking | het gedrag wijkt af van het beleid |
| Conclusie | de grens wordt voor deze dienst niet afgedwongen |
| Volgende vraag | ontbreekt de filter, staat hij verkeerd of is er een ander pad? |

| Stap | Wat noteer je? |
| --- | --- |
| 1. Topologie (eerst kijken, niets wijzigen) | toestellen, uplinks, mogelijke SPOF's |
| 2. VLAN's en subnetten | ID, naam, subnet, gateway, poorten, trunks |
| 3. Routing en NAT | waar inter-VLAN routing, default route en NAT zitten |
| 4. Zones en regels | toegelaten en verboden stromen, actieve ACL's |
| 5. Testen | bron, doel, verwacht, werkelijk, conclusie |

Na de vijf stappen in de tabel volgen nog: 6 risico's benoemen, 7 verbeteringen voorstellen en 8 een conclusie trekken.

Waarom eerst de topologie? Is de uplink van een switch down, dan is elke server erachter onbereikbaar. Wie meteen ACL's controleert, zoekt op de verkeerde plaats. Enkele woorden uit de tabel:

- **Inter-VLAN routing:** verkeer van het ene VLAN naar het andere sturen. Dat doet een router of een **multilayer switch** (een switch die ook kan routeren).
- **Default route:** de weg voor alles waarvoor geen specifiekere route bestaat, meestal richting internet.

**NAT** (*Network Address Translation*) vertaalt adressen; **PAT** laat veel private toestellen een publiek adres delen door ook de poort te vertalen.

**PAT** staat voor *Port Address Translation*. Voorbeeld, met een publiek adres uit een documentatiereeks:

| Intern (voor vertaling) | Extern (na vertaling) |
| --- | --- |
| `172.16.20.50:51000` | `203.0.113.5:40001` |
| `172.16.20.51:51000` | `203.0.113.5:40002` |

Beide laptops delen een adres. De router onthoudt de poortnummers en weet zo voor wie het antwoord is.

> [!WARNING]
> **Valkuil:** vind je iets onverwachts, bewaar dan eerst de beginsituatie. Wie meteen wijzigt, wist het bewijs van de oorzaak.

### Een risico goed formuleren

Niet "security is niet goed", maar: "gasten bereiken het intranet, dus een besmet toestel van een bezoeker kan de server aanvallen."

Een volledig risico bevat: het **bedrijfsmiddel**, de **blootstelling**, de **oorzaak**, de **impact**, het **bewijs** en de **prioriteit**.

Prioriteit volgt uit **waarschijnlijkheid** en **impact**:

| | Impact laag | Impact middel | Impact hoog |
| --- | --- | --- | --- |
| **Kans hoog** | middel | hoog | **eerst** |
| **Kans middel** | laag | middel | hoog |
| **Kans laag** | laag | laag | middel |

> [!NOTE]
> **Extra (niet uit de cursus):** de rangschikking in deze matrix is een voorbeeld. De cursus vraagt enkel dat je kans en impact beoordeelt.

Een **risico** is iets wat kan misgaan met gevolgen. Met de onderdelen uit de zin hierboven: het bedrijfsmiddel is wat je wil beschermen (de server), de blootstelling is hoe het bereikbaar is (vanuit het gastennet), de oorzaak is waarom (bijvoorbeeld een ontbrekende filter), de impact is de schade, het bewijs is de test die het toont en de prioriteit is de volgorde waarin je het aanpakt.

### Een verbetering is toetsbaar

| Vaag | Concreet |
| --- | --- |
| Security verbeteren | gasten blokkeren naar `172.16.0.0/16` |
| Redundantie toevoegen | tweede uplink tussen access- en coreswitch |
| Management beveiligen | SSH enkel vanaf `172.16.30.0/24` |
| ACL's opruimen | per ACL de eis noteren |

Een volledig verbeterpunt noemt: scope, eis, implementatie, **acceptatietest**, neveneffect, **rollback** (hoe je veilig terugkeert) en welke documenten mee wijzigen.

**Scope** is wat er precies verandert (welke zone, dienst of toestel) en de **eis** is het gedrag dat je wil bekomen. Een **acceptatietest** is de test die moet slagen voor de wijziging aanvaard wordt. Een **neveneffect** is verkeer dat je onbedoeld raakt. De **rollback** bedenk je voor je begint, bijvoorbeeld: de ACL van de interface halen en de vorige configuratie terugzetten.

Voorbeeld van een volledig punt: "Scope: gast-VLAN. Eis: enkel internet. Implementatie: `GUEST-IN` inbound toepassen. Test: internet werkt, intranet niet. Neveneffect: een gast die een interne printer gebruikte, kan dat niet meer. Rollback: ACL van de interface halen. Documentatie: regelmatrix bijwerken."

### Test jezelf

<details>
<summary>Wat doe je als eerste bij een onbekend netwerk?</summary>

- [x] De topologie verkennen zonder iets te wijzigen
- [ ] De ACLs verwijderen
- [ ] Alle toestellen herstarten

Kijken voor je aanpast.

</details>

<details>
<summary>Welke cyclus herhaal je in elke stap van de analyse?</summary>

- [x] Vraag, verwachting, observatie, vergelijking, conclusie
- [ ] Ping, ping, ping
- [ ] Configureren, herstarten, hopen

Elke observatie scherpt de volgende vraag aan.

</details>

<details>
<summary>Waarvoor staat NAT?</summary>

- [x] Network Address Translation
- [ ] Network Access Table
- [ ] Native Access Trunk

Het vertaalt IP-adressen.

</details>

<details>
<summary>Wat doet PAT?</summary>

- [x] Veel private toestellen een publiek adres laten delen via poortnummers
- [ ] VLANs over een trunk vervoeren
- [ ] Pakketten versleutelen

Port Address Translation.

</details>

<details>
<summary>Waarom wijzig je niet meteen iets als je iets onverwachts ziet?</summary>

- [ ] Wijzigen kan niet in een router
- [ ] Het kost te veel stroom
- [x] Je wist mogelijk het bewijs van de oorzaak

Bewaar eerst de beginsituatie.

</details>

<details>
<summary>Welke twee zaken bepalen de prioriteit van een risico?</summary>

- [x] Waarschijnlijkheid en impact
- [ ] Aantal VLANs en poorten
- [ ] Prijs en merk

Hoog en hoog eerst.

</details>

<details>
<summary>Welk risico is het best geformuleerd?</summary>

- [ ] Security is niet goed
- [x] Gasten bereiken het intranet, dus een besmet toestel kan de server aanvallen
- [ ] Er is iets met VLAN 50

Oorzaak en impact zijn benoemd.

</details>

<details>
<summary>Wat maakt een verbetering toetsbaar?</summary>

- [ ] Een lange uitleg zonder test
- [ ] Het woord veiliger
- [x] Scope, eis en een acceptatietest

Je moet kunnen nagaan of ze werkt.

</details>

<details>
<summary>Wat is een rollback?</summary>

- [x] De manier om veilig terug te keren als een wijziging misloopt
- [ ] Een tweede uplink
- [ ] Een test die verboden verkeer blokkeert

Bedenk die voor je wijzigt.

</details>

## 6. Show-commando's als meetinstrument

Eerst de **vraag**, dan het commando. Door de volledige `show running-config` scrollen en zeggen "ik zie niets fout" is geen analyse.

Een **show-commando** vraagt informatie op aan een Cisco-toestel en wijzigt niets. De **running-config** is de volledige configuratie die op dit moment actief is.

| Vraag | Commando | Bewijst niet dat... |
| --- | --- | --- |
| Welke VLAN's en accesspoorten? | `show vlan brief` | het VLAN over de trunks geraakt |
| Welke trunks, welke VLAN's? | `show interfaces trunk` | de overkant juist staat |
| Welke interfaces zijn up, met welk IP? | `show ip interface brief` | routing en ACL's kloppen |
| Welke routes? | `show ip route` | er een weg terug is |
| Welke ACL-regels? | `show access-lists` | de ACL ergens toegepast is |
| Waar en in welke richting? | `show running-config`, gericht | elke stroom getest is |
| Wordt er vertaald? | `show ip nat translations` | DNS en filtering kloppen |

Wat elk commando je toont:

| Commando | Wat je in de uitvoer leest |
| --- | --- |
| `show vlan brief` | per VLAN het nummer, de naam en de **accesspoorten** (poorten voor een eindtoestel, in precies een VLAN) |
| `show interfaces trunk` | welke poorten trunk zijn, welke VLAN's erover mogen en het **native VLAN** (het VLAN dat zonder label over de trunk gaat) |
| `show ip interface brief` | per interface het IP-adres en de status `up` of `down`; `administratively down` betekent dat iemand ze uitgeschakeld heeft |
| `show ip route` | gekende netwerken: `C` is rechtstreeks aangesloten, `S` statisch ingevoerd, `S*` de default route |
| `show access-lists` | de regels in volgorde, met tellers (**matches**): hoeveel pakketten op die regel pasten |
| `show running-config` | onder een interface de regel `ip access-group ... in` of `out`, en de NAT-instellingen |
| `show ip nat translations` | welk intern adres en poort op dit moment naar welk extern adres vertaald worden |

Een **subinterface** (bijvoorbeeld `G0/0.50`) is een virtuele interface op een fysieke poort, een per VLAN. Zo routeert een router meerdere VLAN's over een kabel (*router-on-a-stick*). Voor NAT duid je aan welke interface **inside** (intern) en welke **outside** (richting internet) is.

Elke rij in de eerste tabel heeft een grens. `show vlan brief` kijkt enkel naar deze ene switch: VLAN 40 kan hier bestaan en toch niet op de trunk staan. `show access-lists` toont de regels, ook van een ACL die nergens hangt.

Werk van onder naar boven: eerst de indeling, dan de paden, dan de regels, dan testen.

```mermaid
flowchart LR
    A[VLAN's] --> B[Trunks] --> C[Interfaces] --> D[Routes] --> E[ACL's] --> F[NAT] --> G[Testen]
```

Typische vondsten:

| Je ziet | Mogelijk probleem |
| --- | --- |
| Een pc van een medewerker in VLAN 50 | verkeerde rechten door een verkeerde poort |
| VLAN 40 ontbreekt op een trunk | servers onbereikbaar, hoewel het VLAN "bestaat" |
| Alle VLAN's op elke trunk | fouten en risico's verspreiden zich verder |
| Een subinterface is *administratively down* | geen gateway, los van elke ACL |
| Geen default route | lokaal werkt alles, internet niet |
| `permit ip any any` bovenaan | alles eronder wordt nooit bereikt |
| NAT inside en outside verwisseld | geen vertalingen, geen internet |

Spreken ontwerp, configuratie, output en test elkaar tegen? Dan is dat verschil zelf je belangrijkste vondst.

> [!NOTE]
> **Extra** (niet uit de cursus): **Voorbeeld van vraag naar conclusie:** "Waarom bereiken clients het internet niet, terwijl hun gateway wel antwoordt?" `show ip route` toont geen regel met `S*` en geen *gateway of last resort*. Conclusie: de default route ontbreekt. Staat ze er wel, dan is NAT de volgende vraag: verschijnen er regels in `show ip nat translations` nadat een client iets opvraagt?

### Test jezelf

<details>
<summary>Wat komt eerst, de vraag of het commando?</summary>

- [x] De vraag
- [ ] Dat maakt niet uit
- [ ] Het commando

Zonder vraag verdrink je in output.

</details>

<details>
<summary>Welk commando toont VLANs en accesspoorten?</summary>

- [x] show vlan brief
- [ ] show ip route
- [ ] show ip nat translations

Het toont de lokale VLAN-database en poorten.

</details>

<details>
<summary>Welk commando toont welke VLANs over een trunk mogen?</summary>

- [ ] show access-lists
- [ ] show vlan brief
- [x] show interfaces trunk

Daar zie je ook het native VLAN.

</details>

<details>
<summary>Welk commando toont of een interface up is en welk IP ze heeft?</summary>

- [ ] show running-config, als eerste en enige
- [x] show ip interface brief
- [ ] show ip route

Een snel laag 3-overzicht.

</details>

<details>
<summary>Welk commando toont de routingtabel?</summary>

- [ ] show interfaces trunk
- [x] show ip route
- [ ] show vlan brief

Daar zie je ook de default route.

</details>

<details>
<summary>Wat toont show access-lists niet altijd?</summary>

- [ ] De naam van de ACL
- [x] Waar de ACL toegepast is
- [ ] Welke regels er staan

Controleer de interfaceconfiguratie.

</details>

<details>
<summary>Wat bewijst show vlan brief niet?</summary>

- [ ] Welke poort in welk VLAN zit
- [ ] Welke VLANs lokaal bestaan
- [x] Dat het VLAN over de trunks tot elders geraakt

Het is lokale informatie.

</details>

<details>
<summary>Clients bereiken hun gateway maar niet het internet. Wat controleer je onder meer?</summary>

- [ ] Of de gasten elkaar zien
- [ ] Of de VLAN-namen mooi zijn
- [x] Of er een default route en NAT is

Zonder default route blijft het lokaal werken.

</details>

<details>
<summary>Wat is het effect van permit ip any any bovenaan een ACL?</summary>

- [x] De regels eronder worden nooit bereikt
- [ ] De ACL wordt automatisch verwijderd
- [ ] Al het verkeer wordt geweigerd

De eerste passende regel wint.

</details>

<details>
<summary>Wat doe je als ontwerp, configuratie en test elkaar tegenspreken?</summary>

- [ ] Het ontwerpdocument blind geloven
- [x] Het verschil zelf als vondst noteren en onderzoeken
- [ ] De test negeren

De afwijking is informatie.

</details>

## 7. Van vaststelling naar advies

Bij Vandaele Logistiek zie je dit: gasten krijgen een adres en raken op internet, maar ook het intranet en het switchbeheer antwoorden. Op de router staat een ACL `GUEST-IN`. In de documentatie staat alleen dat het gastennet "werkt".

"Er is een ACL en de gast heeft internet, dus het is in orde" is de foute conclusie. Doe dit:

```mermaid
sequenceDiagram
    participant A as Analist
    participant N as Netwerk
    A->>A: eis reconstrueren (gasten enkel internet)
    A->>N: zit de testclient echt in VLAN 50?
    N-->>A: ja
    A->>N: wat staat in GUEST-IN?
    N-->>A: een juiste deny-regel
    A->>N: waar is GUEST-IN toegepast?
    N-->>A: op geen enkele interface
    A->>N: allow- en deny-testen
    N-->>A: alles is bereikbaar
    A->>A: risico, advies en acceptatietesten
```

Volg de stappen in het schema:

1. **Eis reconstrueren.** Niemand schreef op wat "het gastennet werkt" betekent. Je vraagt het na: gasten enkel internet. Zonder die norm kan je niet zeggen of iets fout is.
2. **Bron controleren.** Heeft de testlaptop een adres in `172.16.50.0/24` en zit zijn poort in VLAN 50? Zit hij in Staff, dan zegt de test niets over gasten.
3. **Inhoud van de ACL bekijken** met `show access-lists`: de `deny` staat er.
4. **Toepassing controleren** met `show running-config` bij de subinterface: de regel `ip access-group GUEST-IN in` ontbreekt.
5. **Testen** wat moet werken en wat niet mag: alles is bereikbaar.

Daarna pas formuleer je het risico:

| Onderdeel van het risico | Invulling |
| --- | --- |
| Bedrijfsmiddel | intranet en switchbeheer |
| Blootstelling | gasten hebben een gerouteerd pad naar interne zones |
| Oorzaak | de ACL bestaat, maar is niet toegepast |
| Impact | een onbekend of besmet toestel kan interne systemen aanvallen |
| Bewijs | de negatieve test slaagt terwijl blokkeren verwacht was |
| Prioriteit | hoog: het kan nu al, en het raakt gevoelige zones |

Na de wijziging voer je niet enkel de deny-testen uit. Een **regressietest** controleert of wat vroeger juist werkte, nog altijd werkt: Staff moet het intranet nog openen.

Een goede eindconclusie is genuanceerd: "Het netwerk biedt basisconnectiviteit, maar is nog niet enterprise-ready: gasten bereiken interne zones en er is geen actueel IP-plan."

De prioriteit is hoog omdat beide factoren uit punt 5 hoog zijn: de **kans** (de weg staat nu al open, iedere bezoeker kan hem gebruiken) en de **impact** (het gaat om het intranet en het beheer van de switches).

Het advies zelf klinkt zo: "Pas `GUEST-IN` inbound toe op de gast-subinterface. Controleer daarna dat gasten nog een adres krijgen en op internet raken, dat het intranet en het switchbeheer geweigerd worden en dat Staff het intranet nog opent. Werk de regelmatrix en het testverslag bij." Gaat er iets mis, dan is de rollback het weghalen van die ene regel op de interface.

Een conclusie zegt dus drie dingen: wat werkt, welke risico's blijven en wat eerst moet. "Alles werkt" en "niets is goed" helpen de opdrachtgever niet om te beslissen.

### Test jezelf

<details>
<summary>Waarom is de conclusie dat er een ACL is en de gast internet heeft dus alles in orde is fout?</summary>

- [ ] ACLs werken niet op gasten
- [ ] Een gast mag nooit internet hebben
- [x] Aanwezigheid en bereikbaarheid bewijzen de security niet

Je moet ook de deny-testen doen.

</details>

<details>
<summary>Wat doe je eerst in de analyse van het gastennetwerk?</summary>

- [x] De eis reconstrueren
- [ ] De ACL wissen
- [ ] Een nieuwe router bestellen

Zonder norm kan je niet vergelijken.

</details>

<details>
<summary>Waarom controleer je het VLAN en adres van de testclient?</summary>

- [ ] Om de client te herstarten
- [ ] Om de batterij te sparen
- [x] Om zeker te zijn dat je echt vanuit de gastzone test

Anders zegt de test niets over gasten.

</details>

<details>
<summary>Wat was in het voorbeeld de oorzaak van het probleem?</summary>

- [x] De ACL bestond maar was niet toegepast
- [ ] De ACL had geen naam
- [ ] De router had geen voeding

Configuratie zonder effect.

</details>

<details>
<summary>Wat is in het voorbeeld het bedrijfsmiddel dat risico loopt?</summary>

- [x] Intranet en switchbeheer
- [ ] De gastlaptop
- [ ] De externe testserver

Die wil je beschermen.

</details>

<details>
<summary>Waarom krijgt dit risico een hoge prioriteit?</summary>

- [x] De blootstelling bestaat nu en raakt gevoelige zones
- [ ] Omdat gasten weinig zijn
- [ ] Omdat de router duur is

Kans en impact zijn hoog.

</details>

<details>
<summary>Wat controleert een regressietest?</summary>

- [ ] Dat verboden verkeer geblokkeerd is
- [ ] Dat de documentatie gedateerd is
- [x] Dat wat vroeger juist werkte nog altijd werkt

Bijvoorbeeld Staff die het intranet opent.

</details>

<details>
<summary>Welke test hoort bij de regressie na het filteren van gasten?</summary>

- [ ] Een gast opent het intranet
- [ ] Een gast meldt zich aan op de switch
- [x] Staff opent nog het intranet

Gewenste toegang mag niet breken.

</details>

<details>
<summary>Hoe klinkt een goede eindconclusie?</summary>

- [ ] Alles werkt
- [ ] Niets is goed
- [x] Genuanceerd, met wat werkt, welke risicos blijven en wat prioriteit heeft

Onderbouwd en bruikbaar.

</details>

## 8. Lab, productie en typische fouten

Een lab vereenvoudigt. Dat mag, zolang je dat niet verwart met een advies voor een echt bedrijf.

**Productie** is het echte netwerk waar mensen mee werken. In een lab (bijvoorbeeld in **Packet Tracer**, de netwerksimulator van Cisco) heb je weinig toestellen en tijd, en niemand lijdt schade als het uitvalt. Je mag daar vereenvoudigen om een concept zichtbaar te maken, maar je besluit dan niet dat het zo ook in een bedrijf hoort.

Neem de ene router die routing, NAT en filtering doet. Valt hij uit of maak je er een fout op, dan is alles tegelijk geraakt. Zo'n geheel dat door een fout samen uitvalt, heet een **foutdomein**. In productie beoordeel je of dat aanvaardbaar is.

| Thema | In het lab | In productie ook |
| --- | --- | --- |
| Topologie | een router doet routing, NAT en filtering | functies scheiden, foutdomeinen beperken |
| Beschikbaarheid | SPOF's herkennen | redundantie en geteste failover waar de impact dat vraagt |
| Filtering | ACL's | stateful firewall, centraal beleid, logging |
| Beheer | management-VLAN | MFA, AAA, jump host, eventueel out-of-band |
| Monitoring | zelf `show` typen | continue monitoring en alerts |
| Back-up | het labbestand bewaren | automatische back-up en getest herstel |

**AAA** staat voor *authentication, authorization, accounting*: wie ben je, wat mag je, wat heb je gedaan. Een **stateful** firewall onthoudt welke verbindingen openstaan.

De andere woorden uit de tabel:

- **MFA** (*Multi-Factor Authentication*): aanmelden met minstens twee soorten bewijs, bijvoorbeeld een wachtwoord en een code op je gsm. Een gestolen wachtwoord alleen is dan niet genoeg.
- **AAA** regel je meestal op een centrale server. Je beheert accounts dan op een plaats in plaats van op elke switch.
- **Stateful:** een gewone ACL beoordeelt elk pakket los. Een stateful firewall weet dat een pakket het antwoord is op een verbinding die van binnen gestart werd, en laat enkel dat antwoord binnen.
- **Continue monitoring en alerts:** een systeem controleert voortdurend en waarschuwt je. Zelf af en toe `show` typen mist de storing van vannacht.

| Typische fout | Beter |
| --- | --- |
| Ping werkt, dus alles is goed | vergelijk allow- en deny-testen met de eis |
| Er is een ACL, dus het is beveiligd | controleer plaats, richting, volgorde en tellers |
| Intern is vertrouwd | geef elke zone een eigen niveau |
| Meer VLAN's is meer veiligheid | zonder filtering verandert er niets aan de toegang |
| Alles redundant maken | eerst wat kritiek is |
| Documenteren doe ik achteraf | documenteer terwijl je beslist |

Meer technologie is niet automatisch beter: elk extra onderdeel moet ook geconfigureerd en beheerd worden.

**Meer VLAN's is niet vanzelf veiliger.** Een VLAN scheidt op laag 2, maar zodra de router tussen de VLAN's routeert, kan iedereen weer bij iedereen. Pas een filter maakt er een grens van.

**Documenteren terwijl je beslist:** de reden van een regel ("tijdelijk voor de printerleverancier") weet je op dat moment nog. Een half jaar later niet meer.

### Test jezelf

<details>
<summary>Waarom mag een lab vereenvoudigen?</summary>

- [ ] Omdat productie dezelfde eisen niet heeft
- [x] Om concepten zichtbaar te maken, zolang je het niet als productieadvies leest
- [ ] Omdat security er niet telt

Benoem de grens van je bewijs.

</details>

<details>
<summary>Wat vraagt productie bij een router die alles tegelijk doet?</summary>

- [ ] Alle ACLs verwijderen
- [ ] Niets extra
- [x] Foutdomeinen en redundantie beoordelen

Een fout raakt anders alles tegelijk.

</details>

<details>
<summary>Waarvoor staat AAA?</summary>

- [ ] Access, ACL, Address
- [x] Authentication, Authorization, Accounting
- [ ] Automatic Admin Access

Wie, wat mag, wat gebeurde.

</details>

<details>
<summary>Wat doet een stateful firewall extra?</summary>

- [x] Onthouden welke verbindingen openstaan
- [ ] VLANs aanmaken
- [ ] IP-adressen uitdelen

Ze volgt de toestand van verbindingen.

</details>

<details>
<summary>Waarvoor staat MFA?</summary>

- [ ] Main Firewall Access
- [ ] Managed File Archive
- [x] Multi-Factor Authentication

Meer dan alleen een wachtwoord.

</details>

<details>
<summary>Wat is beter dan in productie zelf af en toe show-commandos typen?</summary>

- [x] Continue monitoring met alerts
- [ ] Het labbestand bewaren
- [ ] Enkel wachten op klachten

Zo zie je een storing snel.

</details>

<details>
<summary>Zorgt het toevoegen van VLANs vanzelf voor meer security?</summary>

- [x] Nee, zonder filtering verandert de toegang niet
- [ ] Ja, altijd
- [ ] Enkel bij meer dan tien VLANs

Ontwerp eerst zones en regels.

</details>

<details>
<summary>Wanneer documenteer je het best?</summary>

- [ ] Enkel op het einde van het jaar
- [ ] Nooit, de configuratie volstaat
- [x] Terwijl je beslist en wijzigt

Anders gaan redenen verloren.

</details>

<details>
<summary>Waarom is meer technologie niet automatisch beter?</summary>

- [x] Elk extra onderdeel moet ook geconfigureerd en beheerd worden
- [ ] Redundantie is verboden
- [ ] Nieuwe toestellen zijn altijd trager

De keuze past bij de bedrijfsimpact.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| AAA | Authentication, Authorization, Accounting | centraal regelen wie iets mag en bijhouden wat er gebeurt |
| ACL | Access Control List | lijst regels die verkeer toelaat of weigert |
| DHCP | Dynamic Host Configuration Protocol | deelt automatisch IP-adressen uit |
| DMZ | Demilitarized Zone | aparte zone voor diensten die van buiten bereikbaar zijn |
| DNS | Domain Name System | vertaalt namen naar IP-adressen |
| HA | High Availability | beschikbaar blijven ondanks uitval |
| HTTPS | Hypertext Transfer Protocol Secure | versleuteld webverkeer |
| ICMP | Internet Control Message Protocol | protocol achter `ping` |
| MFA | Multi-Factor Authentication | aanmelden met meer dan een wachtwoord |
| NAT | Network Address Translation | adressen vertalen |
| PAT | Port Address Translation | veel toestellen delen een publiek adres via poortnummers |
| SPOF | Single Point of Failure | een onderdeel waarvan de uitval alles platlegt |
| SSH | Secure Shell | versleuteld beheer op afstand |
| STP | Spanning Tree Protocol | voorkomt lussen tussen switches |
| VLAN | Virtual LAN | logische scheiding op een switch |
| VPN | Virtual Private Network | beveiligde tunnel over een onveilig netwerk |

## Kort overzicht

- Een enterprise netwerk wordt beoordeeld op **schaalbaarheid, betrouwbaarheid, security en beheerbaarheid**, telkens met bewijs.
- Eerst de eis, dan het ontwerp, dan pas de configuratie.
- **VLAN** (laag 2), **subnet** (laag 3) en **zone** (ontwerp) zijn drie verschillende dingen.
- Een zonegrens werkt enkel als er gefilterd wordt op het echte pad.
- Configuratie, toestand en testbewijs zijn verschillende niveaus van zekerheid.
- Test altijd positief **en** negatief, en doe na een wijziging een regressietest.
