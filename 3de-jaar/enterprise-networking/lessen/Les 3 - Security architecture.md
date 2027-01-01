# Les 3: Security architecture

Deze les legt uit hoe je een netwerk ontwerpt waarin alleen verantwoord verkeer mogelijk is. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 3 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch3). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 3](../samenvattingen/Hoofdstuk%203%20-%20Security%20architecture%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- een bedrijfseis omzetten naar een precieze verkeersstroom;
- defense in depth en least privilege toepassen;
- zones en trust boundaries aanduiden en een DMZ uitleggen;
- een firewall op de juiste plaats zetten;
- een regelmatrix opstellen en omzetten naar regels;
- bewijzen dat een grens echt werkt.

## De route door deze les

```mermaid
flowchart TD
    A[1. Security als architectuur] --> B[2. Lagen en least privilege] --> C[3. Zones] --> D[4. DMZ]
    D --> E[5. Plaats van de firewall] --> F[6. Regelmatrix] --> G[7. Testen] --> H[8. Logging en advies]
```

## 1. Security als architectuur

Een netwerk kan perfect werken en toch onveilig zijn. Als een bezoeker van Vandaele Logistiek de database kan pingen, doet de routering haar werk. Alleen had dat nooit mogen kunnen.

De vraag is dus niet "hoe schrijf ik een ACL?", maar: **welke communicatie is nodig, welke is gevaarlijk, waar controleren we die en hoe bewijzen we dat?**

```mermaid
flowchart TD
    A[Bedrijfseis] --> B[Noodzakelijke verkeersstroom] --> C[Zones en grens] --> D[Controlepunt en regel] --> E[Test dat het werkt en dat het geblokkeerd is]
```

Wat woorden vooraf, want de les gebruikt ze overal:

| Woord | Wat het is |
| --- | --- |
| **VLAN** en **subnet** | een apart virtueel netwerk op een switch, met zijn eigen blok IP-adressen |
| **Routering** | verkeer van het ene subnet naar het andere sturen |
| **ACL** (*Access Control List*) | lijst met regels op een router of switch die verkeer toelaat (*permit*) of weigert (*deny*) |
| **Firewall** | toestel of software die verkeer tussen netwerken controleert volgens een beleid |
| **Protocol en poort** | welke dienst het is, bijvoorbeeld HTTPS op TCP-poort 443 of SSH (beheer op afstand) op TCP 22 |

**Security architecture** is het geheel: welke systemen samen horen, waar de grenzen liggen en welke maatregel op elke grens het beleid afdwingt.

### Drie niveaus

| Niveau | Voorbeeld | Vraag |
| --- | --- | --- |
| **Bedrijf** | medewerkers boeken verlof in het intranet | waarom is toegang nodig? |
| **Beleid** | Staff mag via HTTPS naar het intranet | wat staan we toe? |
| **Techniek** | een regel voor TCP/443 | hoe dwingen we dat af? |

Een regel zonder reden durft later niemand te verwijderen. Een reden zonder regel is alleen papier.

Voorbeeld van boven naar onder: "medewerkers moeten verlof kunnen aanvragen" (bedrijf), dus "de zone Staff mag met HTTPS naar de intranetserver" (beleid), dus "permit TCP van `172.16.20.0/24` naar `172.16.40.10` poort 443" (techniek). Verandert het toestel of de syntax, dan blijven de twee bovenste niveaus gelijk.

### Default allow of default deny

Wie eerst alles routeert en daarna enkele dingen blokkeert, werkt met **default allow**: elk nieuw VLAN is meteen overal bereikbaar. Beter is omgekeerd: niets mag, tenzij je het bewust toelaat.

Bij **default allow** vergeet je iets en staat er te veel open, zonder dat iemand het merkt: alles werkt. Bij **default deny** vergeet je iets en werkt er iets niet, wat meteen gemeld wordt. De tweede fout is veel veiliger.

### Van asset naar stroom

Een **asset** is iets dat waarde heeft: gegevens, een server, het netwerkbeheer. Beschrijf per behoefte:

Een **verkeersstroom** is een gesprek tussen twee partijen. De **initiator** is de kant die het begint. Bij een website is dat de browser van de medewerker, niet de server: de server antwoordt alleen. In een regel schrijf je dus de initiator als bron.

| Veld | Voorbeeld |
| --- | --- |
| bron (wie start) | zone Staff |
| bestemming | intranetserver |
| protocol en poort | TCP/443 |
| reden | verlof en documenten raadplegen |
| eigenaar | HR |
| bewijs | browsertest en firewalllog |

"Staff mag naar Servers" is te vaag: welke server, welke dienst, waarom?

De **eigenaar** is de persoon of dienst die bevestigt dat de toegang nodig blijft, niet wie de apparatuur kocht. Stopt de verlofmodule, dan weet HR dat de regel weg mag.

De volgorde van het hele ontwerp is dus: **eis**, **stroom**, **zone**, **regel**, **test**. Begin je bij de regel, dan weet je niet wat hij moet bereiken en kan je niet testen of hij goed is.

### Test jezelf

<details>
<summary>Wat bewijst het dat alle pings slagen?</summary>

- [ ] Dat elke ACL klopt
- [x] Alleen dat de routering werkt
- [ ] Dat het netwerk veilig is

Bereikbaarheid zegt niets over wat bereikbaar mag zijn.

</details>

<details>
<summary>Wat bepaal je eerst bij een beveiligingsontwerp?</summary>

- [ ] Het merk van de firewall
- [x] Welke communicatie nodig is en welke gevaarlijk
- [ ] De syntax van de ACL

Regels volgen uit beleid.

</details>

<details>
<summary>Wat betekent default allow?</summary>

- [ ] Niets mag tot iemand het toelaat
- [ ] Alleen beheerders mogen iets
- [x] Alles mag tot iemand het blokkeert

Nieuwe systemen zijn dan meteen breed bereikbaar.

</details>

<details>
<summary>Welke drie niveaus verbindt een architectuur?</summary>

- [ ] Client, server en kabel
- [x] Bedrijf, beleid en techniek
- [ ] Laag 1, 2 en 3

De reden, de regel en de uitvoering horen samen.

</details>

<details>
<summary>Wat is een asset?</summary>

- [ ] Een type firewallregel
- [x] Iets van waarde dat je beschermt
- [ ] Een vrije poort

Gegevens, servers en beheer zijn voorbeelden.

</details>

<details>
<summary>Waarom is Staff mag naar Servers geen goede eis?</summary>

- [ ] Staff is geen VLAN
- [ ] Servers kunnen niet in een zone
- [x] Server, dienst en reden ontbreken

Zo'n zin is niet te testen.

</details>

<details>
<summary>Wat hoort bij een regel als eigenaar?</summary>

- [x] Wie bevestigt dat de toegang nodig blijft
- [ ] Wie de switch kocht
- [ ] Wie de kabel plaatste

Anders durft niemand de regel later weg te halen.

</details>

<details>
<summary>Wie is de initiator van een verkeersstroom?</summary>

- [ ] Altijd de server
- [ ] De firewall
- [x] De kant die de verbinding start

Regels en stateful gedrag hangen ervan af.

</details>

<details>
<summary>Wat is het gevaar van een regel zonder reden?</summary>

- [ ] Hij werkt niet
- [ ] De switch start niet
- [x] Later weet niemand of hij weg mag

Zulke regels blijven jaren staan.

</details>

<details>
<summary>Wat is de juiste volgorde?</summary>

- [ ] Regel, test, eis, stroom, zone
- [ ] Zone, syntax, eis, test, stroom
- [x] Eis, stroom, zone, regel, test

Eerst het doel, pas daarna de techniek.

</details>

## 2. Defense in depth en least privilege

### Defense in depth

Vertrouw nooit op één maatregel. **Defense in depth** is werken in lagen, zodat er nog iets overeind staat als één laag faalt.

| Laag | Beperkt |
| --- | --- |
| fysieke en poortbeveiliging | vreemde toestellen aansluiten |
| segmentatie | hoe ver iemand kan kijken |
| firewall | verbindingen tussen zones |
| hardening en patches | misbruik van zwakke diensten |
| aanmelden met MFA | misbruik van een gestolen wachtwoord |
| rechten in de toepassing | wat een aangemelde gebruiker kan doen |
| logging en monitoring | onopgemerkt misbruik |
| back-up | blijvende schade |

Geen enkele maatregel is perfect. Elke laag vangt iets anders op:

- **Hardening** is een toestel strakker zetten: ongebruikte diensten uit en standaardwachtwoorden weg. **Patchen** is updates installeren die fouten dichten.
- **MFA** (*Multi-Factor Authentication*) vraagt naast het wachtwoord een tweede bewijs, bijvoorbeeld een code op je gsm. Met een gestolen wachtwoord alleen raakt een aanvaller dan niet binnen.
- **Segmentatie** is het netwerk in stukken verdelen, zodat een besmetting niet overal aankan.
- Een **back-up** houdt niemand tegen, maar zorgt dat je kan herstellen als gegevens gewist of versleuteld zijn.

Stel dat een medewerker een phishingbijlage opent:

```mermaid
flowchart LR
    A[Besmette laptop] --> B{Zones en firewall?}
    B -->|nee| C[Scant alles, raakt beheer en servers]
    B -->|ja| D[Raakt alleen de toegelaten diensten en de scan staat in de logs]
```

**Phishing** is een misleidende mail die iemand iets schadelijks laat openen. De eerste laag (de mail tegenhouden of niet klikken) faalde hier. De vraag is wat de volgende lagen nog redden.

Twee lagen die allebei op dezelfde fout steunen, tellen als nul. Een apart VLAN met een router die alles doorlaat, is geen beveiliging.

### Least privilege

Geef alleen de toegang die nodig is voor de taak, zolang die nodig is.

| Dimensie | Te breed | Beter |
| --- | --- | --- |
| bron | alle interne clients | Finance |
| bestemming | alle servers | de boekhoudserver |
| dienst | alle IP-verkeer | TCP/443 |
| richting | beide kanten mogen starten | alleen de client start |
| tijd | voor altijd | zolang de toepassing bestaat |

Te streng is ook fout: als het bedrijfsproces stilvalt, is het geen goed ontwerp.

**Voorbeeld:** de boekhouding gebruikt een webtoepassing. Te breed: "alle interne clients mogen met alles naar alle servers". Least privilege: "de zone Finance start TCP 443 naar de boekhoudserver". Een besmette laptop in een andere zone raakt die server dan niet, en zelfs een laptop van Finance kan er niet via SSH op.

### Waarom `permit ip any any` geen oplossing is

```text
permit ip any any
```

| Regel | Wat doet het? |
| --- | --- |
| `permit ip any any` | laat elk IP-verkeer van elke bron naar elke bestemming door |

Met zo'n regel weet je niet wie, niet waarheen en niet welke dienst. Ook beheerpoorten staan mee open, en later durft niemand de regel te verwijderen omdat niemand weet wat er dan breekt.

Werkt een toepassing niet na een strengere regel, open dan niet alles. Zoek **welke stroom** faalt (bron, bestemming, poort, richting), voeg alleen die toe en test opnieuw, ook het verboden verkeer.

### Test jezelf

<details>
<summary>Wat betekent defense in depth?</summary>

- [ ] Een zo diep mogelijke ACL schrijven
- [ ] Alle servers in de kelder zetten
- [x] Meerdere beveiligingslagen combineren

Faalt een laag, dan staat er nog iets.

</details>

<details>
<summary>Wat betekent least privilege?</summary>

- [x] Niet meer toegang dan nodig voor de taak
- [ ] Niemand krijgt toegang
- [ ] Alleen de baas krijgt toegang

Ook de duur van de toegang telt.

</details>

<details>
<summary>Wat doet permit ip any any?</summary>

- [ ] Al het verkeer blokkeren
- [ ] Alleen ping toelaten
- [x] Al het IP-verkeer doorlaten

Bron, doel en dienst zijn dan onbeperkt.

</details>

<details>
<summary>Waartegen helpt MFA?</summary>

- [ ] Een graafschade aan de kabel
- [ ] Een lus tussen switches
- [x] Misbruik van een gestolen wachtwoord

Er is een tweede bewijs nodig.

</details>

<details>
<summary>Waarom is een VLAN met een alles-doorlatende router geen tweede laag?</summary>

- [x] Het verkeer wordt nergens echt tegengehouden
- [ ] Routers kennen geen VLAN's
- [ ] VLAN's werken niet met routers

Twee onderdelen zijn nog geen twee verdedigingen.

</details>

<details>
<summary>Wat doe je als een toepassing niet werkt na een strengere regel?</summary>

- [ ] Tijdelijk alles openen en zo laten
- [ ] De firewall verwijderen
- [x] De falende stroom zoeken en alleen die toelaten

Controleer bron, doel, poort en richting.

</details>

<details>
<summary>Kan een beleid te streng zijn?</summary>

- [x] Ja, als een nodig bedrijfsproces stilvalt
- [ ] Nee, strenger is altijd beter
- [ ] Alleen voor gasten

Het doel is de kleinste toegang die werkt.

</details>

<details>
<summary>Welke laag helpt tegen blijvend verlies van gegevens?</summary>

- [ ] Segmentatie
- [x] Back-up en herstel
- [ ] PortFast

Herstellen is ook deel van de verdediging.

</details>

<details>
<summary>Wat beperkt segmentatie bij een besmette laptop?</summary>

- [ ] Dat de gebruiker mails krijgt
- [ ] De snelheid van de laptop
- [x] Hoe ver de besmetting kan komen

Niet elk subnet is dan bereikbaar.

</details>

<details>
<summary>Wat is een beter doel dan het hele servernetwerk?</summary>

- [ ] Het internet
- [x] De ene server die nodig is
- [ ] Alle VLAN's

Zo blijft de rest onbereikbaar.

</details>

## 3. Zones en trust boundaries

### Wat is een zone?

Een **securityzone** is een groep systemen met hetzelfde beleid. Zo zeg je "Guests mogen niet naar intern" in plaats van honderden adressen op te sommen.

Waarom niet gewoon per toestel? Met 200 gast-toestellen en 20 servers heb je duizenden combinaties. Met zones schrijf je een regel. De drie begrippen lijken op elkaar:

| Begrip | Dient voor | Voorbeeld |
| --- | --- | --- |
| **VLAN** | broadcastdomein op laag 2 | VLAN 50 |
| **subnet** | adressen en routering | `172.16.50.0/24` |
| **zone** | beleid en vertrouwen | Guests |

Vaak vallen ze samen, maar dat hoeft niet. Drie VLAN's van drie verdiepingen kunnen samen de zone Staff zijn.

> [!IMPORTANT]
> Twee toestellen in **hetzelfde VLAN** praten rechtstreeks op laag 2. Dat verkeer komt nooit langs de router, dus een ACL daar houdt het niet tegen.

Wil je dat toch tegenhouden, dan moet dat op de switch of het accesspoint (bijvoorbeeld **client isolation** voor gasten) of met een **firewall op de host** zelf, dat is de computer of server.

### Hoe bepaal je een zone?

| Vraag | Gevolg |
| --- | --- |
| Beheert het bedrijf het toestel? | gasten en privétoestellen apart |
| Is het vanaf internet bereikbaar? | in de DMZ |
| Verwerkt het gevoelige gegevens? | strengere zone |
| Kan het gepatcht en gemonitord worden? | IoT apart |
| Wat kan een aanvaller ermee bij inbraak? | beheer extra afschermen |

Vertrouwen is geen vaste rangorde. De zone Management maakt een beheer-pc niet vanzelf veilig. Juist omdat een inbraak daar de meeste schade geeft, bescherm je hem het strengst.

**IoT** (*Internet of Things*) zijn toestellen zoals camera's en sensoren. Ze krijgen vaak weinig updates, je kan er zelden beveiligingssoftware op zetten en niemand volgt ze op. Een gehackte camera mag daarom niet bij de boekhouding kunnen. **Gasten** en privétoestellen staan apart omdat het bedrijf ze niet beheert en niet weet wat erop staat.

### Trust boundary

Een **trust boundary** (vertrouwensgrens) is de plek waar verkeer van de ene zone naar de andere gaat.

```mermaid
flowchart LR
    G[Guests] --> P{Controlepunt}
    P -->|internet| I[toegelaten]
    P -->|intern| X[geblokkeerd]
```

Op zo'n grens beslis je: wat filteren we, moet de gebruiker zich aanmelden, wat loggen we, wie beheert de uitzonderingen en wat gebeurt er als het controlepunt uitvalt?

Beschrijf elke zone kort in een **zonefiche**, dan kan een collega ze beheren en testen:

| Veld | Voorbeeld voor Guests |
| --- | --- |
| inhoud | onbeheerde toestellen van bezoekers |
| nodige toegang | DNS en web naar internet |
| verboden | alle interne en beheernetwerken |
| controlepunt | de gateway van VLAN 50 |
| bewijs | internet werkt, intranet en beheer niet |

**IPv6** is de nieuwere versie van IP. Staat ze aan en filter je enkel IPv4, dan kan een toestel langs de tweede weg toch bij de server.

Controleer of er geen **omweg** is: een tweede route, wifi die elders uitkomt, of IPv6 terwijl je alleen IPv4 filtert.

### Test jezelf

<details>
<summary>Wat is een securityzone?</summary>

- [ ] Een poort op een switch
- [x] Een groep systemen met hetzelfde beleid
- [ ] Een wifikanaal

Zones maken beleid leesbaar.

</details>

<details>
<summary>Wat is het verschil tussen een VLAN en een zone?</summary>

- [ ] Er is nooit verschil
- [x] Een VLAN scheidt op laag 2, een zone beschrijft beleid
- [ ] Een zone is altijd kleiner dan een VLAN

Ze vallen vaak samen, maar niet altijd.

</details>

<details>
<summary>Kan een zone meerdere VLAN's bevatten?</summary>

- [ ] Nee, nooit
- [x] Ja, als ze hetzelfde beleid hebben
- [ ] Alleen in de DMZ

Denk aan de VLAN's van drie verdiepingen.

</details>

<details>
<summary>Ziet de routerfirewall verkeer binnen een VLAN?</summary>

- [x] Nee, dat gaat rechtstreeks op laag 2
- [ ] Alleen met NAT
- [ ] Ja, altijd

Daarvoor is filtering op de host of switch nodig.

</details>

<details>
<summary>Wat is een trust boundary?</summary>

- [x] De plek waar verkeer tussen zones gecontroleerd moet worden
- [ ] De grens van het IP-adresblok van de provider
- [ ] De rand van het serverrek

Daar neem je een beslissing.

</details>

<details>
<summary>Waarom staan gasttoestellen apart?</summary>

- [x] Het bedrijf beheert ze niet
- [ ] Ze zijn altijd trager
- [ ] Ze gebruiken geen IP

Je weet niet wat erop staat.

</details>

<details>
<summary>Waarom isoleer je IoT-toestellen?</summary>

- [x] Ze zijn vaak moeilijk te patchen en op te volgen
- [ ] Ze hebben geen MAC-adres
- [ ] Ze gebruiken meer stroom

Een kleine camera kan een groot risico zijn.

</details>

<details>
<summary>Is een host veilig omdat hij in Management staat?</summary>

- [ ] Ja, automatisch
- [ ] Alleen als hij bekabeld is
- [x] Nee, hij moet juist extra beschermd worden

De schade bij inbraak is daar het grootst.

</details>

<details>
<summary>Welke omweg vergeet men vaak?</summary>

- [ ] De consolekabel van de printer
- [x] IPv6 terwijl alleen IPv4 gefilterd wordt
- [ ] De MAC-tabel

De grens moet voor elk pad gelden.

</details>

<details>
<summary>Wat beschrijft een goede zonefiche?</summary>

- [ ] Alleen het VLAN-nummer
- [ ] Alleen de naam
- [x] Inhoud, toegang, verboden, controlepunt en bewijs

Zo is de zone te beheren en te testen.

</details>

## 4. De DMZ

Een **DMZ** (*demilitarized zone*) is een aparte zone voor systemen die vanaf internet bereikbaar moeten zijn. Je gaat ervan uit dat zo'n server ooit gehackt kan worden.

Waarom? Een website moet voor iedereen open staan, en software bevat fouten. Staat die server tussen je interne servers, dan is een geslaagde aanval op de website meteen een aanvaller op je interne netwerk. De DMZ is een bufferzone met **twee** grenzen: een naar internet en een naar intern.

![DMZ tussen internet en het interne netwerk met twee grenzen](assets/security-dmz.svg)

| Grens | Basisbeleid | Waarom |
| --- | --- | --- |
| Internet naar DMZ | alleen de gepubliceerde dienst | niets anders is aanvalbaar |
| DMZ naar intern | alles dicht, behalve één nodige stroom | een gehackte server raakt niet verder |

Zet je de webserver gewoon in het servernetwerk met port forwarding, dan staat een aanvaller na een inbraak meteen binnen.

**Port forwarding** betekent dat de router wat op een publiek adres en poort binnenkomt, doorstuurt naar een intern toestel. Dat regelt enkel *waar* het verkeer terechtkomt, het zet er geen buffer tussen.

### Reverse proxy

Een **reverse proxy** staat vóór de echte servers, ontvangt de aanvragen en stuurt ze door. Hij kan TLS afhandelen, loggen en per naam of pad naar de juiste server sturen.

**TLS** (*Transport Layer Security*) versleutelt de verbinding (de S in HTTPS). Niemand onderweg kan meelezen of wijzigen. Maar een kwaadaardige invoer in een formulier komt even goed versleuteld aan. De proxy vraagt de echte server enkel wat jij hem toelaat te vragen:

| Misvatting | Werkelijkheid |
| --- | --- |
| "de proxy staat in de DMZ, dus intern is veilig" | de firewall moet het pad van de proxy beperken |
| "alleen 443 staat open" | aanvallen op de webapplicatie lopen net via 443 |
| "TLS maakt het veilig" | TLS beschermt het transport, niet de toepassing |

### De DMZ-server heeft zelf ook behoeften

DNS, tijd (NTP), updates, logs, back-up en beheer. Ontwerp elk van die stromen apart. Beheer gebeurt niet rechtstreeks vanaf internet, maar via een VPN of **jump host**: één goed beveiligde computer van waaruit beheerders verder werken.

**DNS** (*Domain Name System*) zet namen om in IP-adressen en **NTP** (*Network Time Protocol*) houdt de klok juist. Een **VPN** (*Virtual Private Network*) is een versleutelde tunnel waarmee je van buiten veilig toegang krijgt, na aanmelding.

Voorbeeld van stromen rond de webserver: internet mag met TCP 443 naar de webserver (allow), internet mag niet met SSH (deny), de webserver mag niet naar het beheernetwerk (deny). Heeft hij gegevens van binnen nodig, dan komt er een regel voor precies die ene server en poort, nooit "DMZ naar intern, alles".

### Test jezelf

<details>
<summary>Waarvoor dient een DMZ?</summary>

- [x] Publiek bereikbare systemen apart zetten van intern
- [ ] De interne servers versnellen
- [ ] Gasten wifi geven

Zo blijft intern afgeschermd.

</details>

<details>
<summary>Van welke aanname vertrekt een DMZ?</summary>

- [x] Een publieke server kan ooit gehackt worden
- [ ] Aanvallers komen alleen van binnen
- [ ] Publieke servers zijn altijd veilig

Daarom beperk je ook wat hij verder mag.

</details>

<details>
<summary>Wat is het basisbeleid van DMZ naar intern?</summary>

- [ ] Alleen ping open
- [x] Alles dicht, behalve een nodige stroom
- [ ] Alles open

Een gehackte server raakt dan niet verder.

</details>

<details>
<summary>Hoeveel vertrouwensgrenzen zijn er minstens rond een DMZ?</summary>

- [ ] Geen
- [ ] Een
- [x] Twee

Van internet naar DMZ en van DMZ naar intern.

</details>

<details>
<summary>Wat doet een reverse proxy?</summary>

- [ ] IP-adressen uitdelen
- [ ] Kabels testen
- [x] Aanvragen ontvangen en doorsturen naar de echte server

Hij is het ene publicatiepunt.

</details>

<details>
<summary>Beschermt TLS tegen misbruik van een webapplicatie?</summary>

- [ ] Alleen bij poort 80
- [ ] Ja, volledig
- [x] Nee, alleen het transport

Een kwaadaardig verzoek reist versleuteld mee.

</details>

<details>
<summary>Hoe beheer je een DMZ-server veilig?</summary>

- [ ] Zonder wachtwoord
- [x] Via een VPN of jump host
- [ ] Met SSH open naar het hele internet

Het beheerpad is beperkt en gelogd.

</details>

<details>
<summary>Wat is een jump host?</summary>

- [ ] Een server die pakketten dubbel verstuurt
- [x] Een goed beveiligde computer als tussenstap voor beheer
- [ ] Een reserveswitch

Alle beheer loopt langs een controleerbare plek.

</details>

<details>
<summary>Wat is het probleem met port forwarding naar een interne server?</summary>

- [x] Een inbraak komt meteen op het interne netwerk
- [ ] NAT werkt dan niet
- [ ] De server verliest zijn gateway

Er is geen bufferzone.

</details>

<details>
<summary>Welke stroom mag van internet naar de webserver?</summary>

- [x] HTTPS
- [ ] Alle poorten
- [ ] SSH

Alleen de gepubliceerde dienst.

</details>

## 5. De plaats van de firewall

Een perfecte regel op een toestel waar het verkeer niet langskomt, doet niets. **Teken eerst het pad.**

```mermaid
flowchart TD
    A[Gast-pc] --> B[Accessswitch] --> C[Router: VLAN 50] --> D{Regel: mag dit?} --> E[Router: VLAN 40] --> F[Server]
```

Volg het pad in het schema: de gast-pc stuurt naar haar gateway op de router, de router beslist, en pas dan gaat het pakket naar de server. Zet je de ACL op de internetpoort, dan komt dit verkeer daar nooit langs.

Bij een ACL kies je ook de **richting**, bekeken vanuit de router. **Inbound** (`in`) controleert wat de interface binnenkomt, **outbound** (`out`) wat ze verlaat. Voor gastverkeer is inbound op de gast-interface logisch: je ziet het meteen, dicht bij de bron, ongeacht waar het naartoe wil.

| Plaats | Controleert |
| --- | --- |
| rand naar internet | publicatie en uitgaand verkeer |
| grens van de DMZ | wat publieke servers intern mogen |
| tussen interne zones | **laterale beweging**: van systeem naar systeem kruipen |
| VPN-ingang | toegang per gebruiker of groep |
| voor beheer | wie netwerktoestellen mag bedienen |
| firewall op de host | ook verkeer binnen één subnet |

### Stateless en stateful

![Een stateful firewall onthoudt de sessie en laat het antwoord door](assets/security-stateful.svg)

Een verbinding bestaat uit verkeer in twee richtingen. Stel: de pc `172.16.20.50` poort 51514 vraagt een pagina aan `172.16.40.10` poort 443. Het antwoord gaat van poort 443 terug naar poort 51514. Een **stateless** ACL bekijkt elk pakket los en weet niet dat dit een antwoord is. Een **stateful** firewall noteert bij de eerste aanvraag de **sessie** in een tabel en laat het bijhorende antwoord automatisch door.

| | Stateless ACL | Stateful firewall |
| --- | --- | --- |
| kijkt naar | elk pakket apart | pakket en sessie |
| antwoordverkeer | moet je zelf toelaten | gaat automatisch terug |
| beleid | per interface en richting | zones, objecten, toepassingen |

Stateful is niet vanzelf veilig: een te ruime regel blijft te ruim.

Bij **asymmetrische routing** gaat de aanvraag via firewall A en het antwoord via firewall B. B kent de sessie niet en kan het antwoord weggooien.

### NAT is geen firewall

```text
203.0.113.1:443 -> 172.16.70.10:443
```

| Regel | Wat doet het? |
| --- | --- |
| `203.0.113.1:443 -> 172.16.70.10:443` | wat op het publieke adres op poort 443 aankomt, wordt naar de webserver in de DMZ vertaald |

Private adressen zoals `172.16.x.x` zijn op internet niet bruikbaar. **Destination NAT** (port forwarding) vertaalt het *doel* van binnenkomend verkeer, hier van het publieke adres naar de webserver in de DMZ. **Source NAT** of **PAT** vertaalt de *afzender* van uitgaand verkeer, zodat veel pc's een publiek adres delen. Je hebt voor publicatie dus twee dingen nodig: de vertaling en een firewallregel die het verkeer toelaat.

**NAT** vertaalt adressen. Of iets **mag**, beslist het firewallbeleid. Dat NAT interne adressen verbergt, maakt het nog geen beveiliging.

### North-south en east-west

| Verkeer | Betekenis | Voorbeeld |
| --- | --- | --- |
| **north-south** | tussen de organisatie en buiten | een klant op de website |
| **east-west** | binnen de organisatie | Staff naar de fileserver |

De namen komen van hoe men netwerkschema's vaak tekent: internet bovenaan, interne systemen naast elkaar. Waar iets getekend staat, doet niet ter zake; het gaat erom of het verkeer de buitenrand passeert.

Veel bedrijven bouwen een sterke buitenmuur en vergeten binnen. Na één besmette laptop is dat precies waar de aanvaller zit.

### Test jezelf

<details>
<summary>Wat heeft een regel nodig om effect te hebben?</summary>

- [x] Het verkeer moet langs dat controlepunt
- [ ] Hij moet op de grootste router staan
- [ ] Hij moet in het Engels staan

Teken daarom eerst het pad.

</details>

<details>
<summary>Wat onthoudt een stateful firewall?</summary>

- [x] Welke sessies lopen
- [ ] De namen van alle gebruikers
- [ ] De lengte van de kabels

Daarmee herkent hij antwoordverkeer.

</details>

<details>
<summary>Hoe behandelt een stateless ACL antwoordverkeer?</summary>

- [ ] Automatisch toegelaten
- [ ] Altijd geblokkeerd door STP
- [x] Als gewone pakketten die je apart moet toelaten

Er is geen sessiecontext.

</details>

<details>
<summary>Wat is asymmetrische routing?</summary>

- [x] Heen en terug lopen over verschillende wegen
- [ ] Een trunk met een native VLAN
- [ ] Twee subnetten van ongelijke grootte

Een stateful firewall ziet dan niet de hele sessie.

</details>

<details>
<summary>Wat doet NAT?</summary>

- [ ] Beslissen wie mag communiceren
- [x] Adressen of poorten vertalen
- [ ] Verkeer versleutelen

Toelating is de taak van de firewall.

</details>

<details>
<summary>Waar vertaalt destination NAT een publieke website bij voorkeur naar?</summary>

- [ ] Een switch in Management
- [ ] De database in het servernetwerk
- [x] Een server in de DMZ

Publiek hoort niet rechtstreeks naar intern.

</details>

<details>
<summary>Wat is north-south verkeer?</summary>

- [x] Verkeer tussen de organisatie en buiten
- [ ] Verkeer tussen twee interne servers
- [ ] Verkeer op een trunk

Het passeert de buitenrand.

</details>

<details>
<summary>Wat is east-west verkeer?</summary>

- [x] Verkeer binnen de organisatie
- [ ] Verkeer via satelliet
- [ ] Verkeer naar het internet

Daar beweegt een aanvaller na een eerste inbraak.

</details>

<details>
<summary>Wat is laterale beweging?</summary>

- [x] Van het ene interne systeem naar het andere kruipen
- [ ] Een kabel verplaatsen
- [ ] Een route aanpassen

Interne segmentatie beperkt dit.

</details>

<details>
<summary>Welke richting kies je voor een ACL op gastverkeer dicht bij de bron?</summary>

- [ ] Geen richting
- [ ] Outbound op de internetpoort
- [x] Inbound op de gast-interface

Zo zie je het verkeer meteen bij binnenkomst.

</details>

## 6. De regelmatrix

Een **regelmatrix** beschrijft het gewenste verkeer in gewone woorden, vóór je syntax typt.

| Bron | Doel | Dienst | Actie | Reden |
| --- | --- | --- | --- | --- |
| Staff | intranet | HTTPS | allow | dagelijks werk |
| Staff | Management | alles | deny | geen beheerrol |
| IT | Management | SSH, HTTPS | allow | beheer |
| Guests | internet | web en DNS | allow | gastwifi |
| Guests | intern | alles | deny | onbeheerde toestellen |
| Internet | webserver DMZ | HTTPS | allow | publieke site |
| DMZ | intern | alles | deny | beperkt schade |

Voeg voor beheer toe: **eigenaar**, **einddatum** bij tijdelijke regels, wat je logt en hoe je test.

Lees een rij als een zin: "**Guests** naar **intern**, met **alle diensten**: **deny**, omdat het onbeheerde toestellen zijn." De matrix is leesbaar voor iemand die geen Cisco kent, en daarom kan de eigenaar ze nakijken. Een rij "DMZ naar intern: deny" is het uitgangspunt; een echte uitzondering krijgt een eigen rij erboven. Een **einddatum** voorkomt dat een tijdelijke regel, bijvoorbeeld voor een leverancier, voor altijd blijft staan.

### Volgorde en impliciete deny

Een ACL wordt van boven naar beneden gelezen. **De eerste regel die past, beslist.**

```text
permit ip 172.16.50.0 0.0.0.255 any
deny   ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255
```

| Regel | Wat doet het? |
| --- | --- |
| `permit ip 172.16.50.0 0.0.0.255 any` | laat gasten overal heen: elk gastpakket past hier al |
| `deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255` | wordt **nooit** bereikt |

Draai je ze om, dan klopt het:

```text
deny   ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255
permit ip 172.16.50.0 0.0.0.255 any
```

| Regel | Wat doet het? |
| --- | --- |
| `deny ip ... 172.16.0.0 0.0.255.255` | blokkeert gasten naar alle interne adressen |
| `permit ip ... any` | al de rest (internet) mag |

Onder elke Cisco-ACL staat onzichtbaar `deny ip any any`: de **impliciete deny**. Alleen een deny schrijven blokkeert dus alles.

In die regels is `172.16.50.0 0.0.0.255` het gastnetwerk. `0.0.0.255` is een **wildcardmasker**: waar een 0 staat moet het adres exact kloppen, waar 255 staat mag het alles zijn. `172.16.0.0 0.0.255.255` is dus elk adres dat met `172.16` begint.

**Voorbeeld:** een gast (`172.16.50.20`) probeert `172.16.40.10`. De router leest de eerste regel, die past (intern doel), en het pakket wordt geweigerd. Gaat dezelfde gast naar een adres op internet, dan past de eerste regel niet, de tweede wel.

Let op: deze eenvoudige lijst blokkeert ook een interne DNS-server en de eigen gateway (bijvoorbeeld een ping ernaar), want die vallen binnen `172.16`. Heeft een gast die nodig, dan komt de permit ervoor **boven** de deny.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="firewall-regels" />

### Voorbeeld: alleen IT naar beheer

```text
permit tcp 172.16.30.0 0.0.0.255 172.16.99.0 0.0.0.255 eq 22
permit tcp 172.16.30.0 0.0.0.255 172.16.99.0 0.0.0.255 eq 443
deny   ip any 172.16.99.0 0.0.0.255
```

| Regel | Wat doet het? |
| --- | --- |
| `permit tcp ... eq 22` | IT mag met SSH naar het beheernetwerk |
| `permit tcp ... eq 443` | IT mag met HTTPS naar het beheernetwerk |
| `deny ip any 172.16.99.0 0.0.0.255` | niemand anders raakt aan beheer |

Dit is enkel het stuk over beheer. Pas je de lijst zo toe op een interface, dan blokkeert de impliciete deny ook al het andere verkeer: zet er de andere toegelaten stromen onder.

In productie vraagt men meer: een jump host, persoonlijke accounts, MFA en logging van wat beheerders doen. Een IP-adres is geen persoon.

### Vergeet de afhankelijkheden niet

Eén webpagina openen kan DNS (53), de webserver (443) en een aanmelddienst (443) nodig hebben.

| Symptoom | Vaak ontbreekt |
| --- | --- |
| IP-adres werkt, naam niet | DNS |
| aanmelden mislukt | de identity provider |
| certificaatfout | juiste tijd of certificaatketen |

Die extra stromen heten **afhankelijkheden**. De **identity provider** is de server die controleert wie je bent. Een **certificaat** is het digitale bewijs dat een server is wie hij zegt; het is maar een bepaalde periode geldig, dus met een verkeerde klok wordt het afgekeurd.

**Default deny veilig invoeren** doe je niet in een keer:

1. Breng in kaart welke stromen er nu zijn.
2. Vraag de eigenaars welke echt nodig zijn (bestaand verkeer is niet vanzelf nodig).
3. Schrijf de permit-regels en zet logging aan.
4. Test, en volg daarna de geweigerde pakketten op.
5. Voeg enkel toe wat aantoonbaar nodig blijkt.

Blokkeer je alles ineens, dan vallen verborgen afhankelijkheden tegelijk uit.

### De levensloop van een regel

```mermaid
flowchart TD
    A[Aanvraag met reden en eigenaar] --> B[Beoordelen] --> C[Invoeren] --> D[Testen] --> E[Opvolgen] --> F[Herzien of verwijderen]
```

### Test jezelf

<details>
<summary>Wat is een regelmatrix?</summary>

- [ ] De routingtabel
- [x] Een overzicht van gewenst verkeer met reden
- [ ] Een tabel met MAC-adressen

Ze komt voor de syntax.

</details>

<details>
<summary>Welke regel beslist in een ACL?</summary>

- [ ] De laatste die past
- [x] De eerste die past
- [ ] De strengste

Volgorde is dus belangrijk.

</details>

<details>
<summary>Wat staat onzichtbaar onderaan een Cisco-ACL?</summary>

- [ ] permit icmp any any
- [x] deny ip any any
- [ ] permit ip any any

Wat niet toegelaten is, wordt geweigerd.

</details>

<details>
<summary>Een brede permit staat boven een deny: wat gebeurt er?</summary>

- [ ] De ACL wordt gewist
- [ ] Beide gelden samen
- [x] De deny wordt nooit bereikt

Zet specifieke regels eerst.

</details>

<details>
<summary>Wat doet eq 443?</summary>

- [ ] 443 regels toevoegen
- [ ] VLAN 443 kiezen
- [x] De regel beperken tot poort 443

Zo laat je een dienst toe in plaats van alles.

</details>

<details>
<summary>Wat betekent default deny?</summary>

- [x] Alleen uitdrukkelijk toegelaten verkeer werkt
- [ ] Alleen DNS werkt
- [ ] Alles werkt standaard

Vergeten regels geven dan te weinig in plaats van te veel toegang.

</details>

<details>
<summary>Een site werkt op IP-adres maar niet op naam: wat ontbreekt vaak?</summary>

- [ ] STP
- [x] DNS
- [ ] NAT

De naam kan niet omgezet worden.

</details>

<details>
<summary>Waarom is een IP-adres geen goede identiteit voor beheer?</summary>

- [ ] SSH gebruikt geen IP
- [ ] IP-adressen zijn geheim
- [x] Het zegt niet welke persoon iets doet

Daarom zijn persoonlijke accounts en logging nodig.

</details>

<details>
<summary>Wat heeft een tijdelijke leveranciersregel zeker nodig?</summary>

- [x] Een eigenaar en einddatum
- [ ] Een tweede kabel
- [ ] Een hoger VLAN-nummer

Anders wordt tijdelijk permanent.

</details>

<details>
<summary>Hoe voer je default deny veilig in?</summary>

- [ ] Alleen op vrijdagavond zonder test
- [ ] Alles in een keer blokkeren
- [x] Eerst stromen inventariseren, dan stap voor stap

Verborgen afhankelijkheden komen zo tijdig boven.

</details>

## 7. Testen

Security bewijs je in twee richtingen: **wat moet werken, werkt** en **wat niet mag, werkt niet**.

| Test | Vraag | Voorbeeld |
| --- | --- | --- |
| **positief** | werkt de toegelaten stroom? | Staff opent het intranet |
| **negatief** | faalt de verboden bron? | een gast bereikt het intranet niet |
| **begrenzing** | is alleen deze dienst open? | HTTPS werkt, SSH naar dezelfde server niet |

Alle drie zijn nodig. Alleen positieve tests tonen niets over de grens: met `permit ip any any` slagen ze ook. Alleen negatieve tests tonen niet dat het werk nog kan: met alles geblokkeerd slagen ze ook.

Schrijf de verwachting op **vóór** je test, anders praat je elk resultaat goed.

### Ping is geen applicatietest

`ping` test alleen ICMP. Een geslaagde ping zegt niets over poort 443, en een mislukte ping betekent niet dat de website weg is.

**ICMP** (*Internet Control Message Protocol*) is het protocol voor controleberichten, zoals de vraag en het antwoord van ping. Het gebruikt geen poorten. Test daarom de dienst zelf: een browser voor HTTPS, een SSH-client voor SSH, een naamopzoeking voor DNS.

| Wat je ziet | Mogelijke oorzaak |
| --- | --- |
| timeout | firewall, routering, host uit |
| connection refused | host bereikbaar, poort dicht of dienst gestopt |
| naam onbekend | DNS |
| login geweigerd | accounts of rechten |

Een **timeout** betekent: je krijgt geen antwoord, en je weet niet waarom. **Connection refused** betekent: de host antwoordt zelf "hier luistert niemand". Je bent dus tot bij de host geraakt.

Een mislukte verbinding bewijst je regel pas als je kan aantonen dat **die regel** de oorzaak is, bijvoorbeeld met een teller:

```text
show access-lists
show ip interface GigabitEthernet0/0.50
```

| Regel | Wat doet het? |
| --- | --- |
| `show access-lists` | toont elke ACL met per regel het aantal treffers |
| `show ip interface GigabitEthernet0/0.50` | toont welke ACL op deze interface staat, en in welke richting |

Een **teller** (*hit counter*) telt hoeveel pakketten op een regel pasten. Noteer hem, voer de test uit en kijk opnieuw: stijgt de teller van de deny, dan besliste die regel.

### Als een test afwijkt

1. Heeft de bron het juiste IP-adres en de juiste gateway?
2. Zijn interface en VLAN in orde?
3. Welk pad volgt het verkeer, heen en terug?
4. Luistert de dienst?
5. Staat de ACL op de juiste interface en richting?
6. Welke regel past het eerst? Stijgt de teller?
7. Verander één ding en test opnieuw.

### Test jezelf

<details>
<summary>Wat is een negatieve test (les 3)?</summary>

- [x] Controleren dat verboden verkeer faalt
- [ ] Een test die mislukt door een fout
- [ ] Een test zonder verwachting

Zo bewijs je de grens.

</details>

<details>
<summary>Wat is een begrenzingstest?</summary>

- [x] Controleren dat alleen de bedoelde dienst open is
- [ ] De kabellengte meten
- [ ] De maximale snelheid testen

HTTPS werkt, SSH niet.

</details>

<details>
<summary>Wanneer noteer je het verwachte resultaat?</summary>

- [x] Voor de test
- [ ] Nooit
- [ ] Na de test

Anders verklaar je elke uitkomst achteraf juist.

</details>

<details>
<summary>Wat test ping?</summary>

- [ ] Alle TCP-poorten
- [ ] De webapplicatie
- [x] Alleen ICMP

Gebruik een test die bij de dienst past.

</details>

<details>
<summary>Wat wijst connection refused meestal aan?</summary>

- [ ] De kabel is stuk
- [ ] DNS faalt
- [x] De host is bereikbaar maar de poort is dicht

Er komt wel een antwoord van de host.

</details>

<details>
<summary>Wat toont show access-lists?</summary>

- [ ] De routingtabel
- [ ] De STP-root
- [x] De regels met hun aantal treffers

Een stijgende teller bewijst welke regel besliste.

</details>

<details>
<summary>Waarom is een timeout alleen geen bewijs van een deny?</summary>

- [ ] Een deny geeft nooit een timeout
- [x] Ook routering of een uitgeschakelde host geven dat
- [ ] Timeouts komen alleen van DNS

Combineer met een teller of log.

</details>

<details>
<summary>Welk commando toont de ACL op een interface?</summary>

- [ ] show standby
- [ ] show vlan brief
- [x] show ip interface

Je ziet daar naam en richting.

</details>

<details>
<summary>Hoeveel dingen wijzig je per keer bij troubleshooting?</summary>

- [ ] Zoveel mogelijk
- [x] Een
- [ ] Geen enkele, ooit

Zo weet je wat het effect veroorzaakte.

</details>

<details>
<summary>Waarom test je bestaande diensten opnieuw na een wijziging?</summary>

- [x] Een regel kan iets anders gebroken hebben
- [ ] Anders wist de router de ACL
- [ ] Dat verhoogt de snelheid

Dat heet een regressietest.

</details>

Wijzig bij het zoeken telkens maar een ding, anders weet je niet wat het effect veroorzaakte. Test daarna ook wat vroeger werkte opnieuw. Dat is een **regressietest**: een nieuwe regel kan ongemerkt een andere dienst gebroken hebben.

## 8. Logging en risico's

### Logging, monitoring, alerting

Filteren bepaalt wat mag; logs tonen wat er werkelijk gebeurde. Zonder logs merk je niet dat iemand al dagen op de beheerpoort probeert aan te melden. Vier woorden die vaak door elkaar gebruikt worden:

| Begrip | Betekenis |
| --- | --- |
| **logging** | gebeurtenissen opslaan |
| **monitoring** | ze opvolgen |
| **alerting** | een melding sturen |
| **auditing** | achteraf nagaan of beleid en praktijk kloppen |

Een bruikbare logregel zegt wanneer, van waar, naar waar, op welke poort, welke regel besliste en welke actie volgde. Daarom moeten alle toestellen dezelfde **tijd** hebben (NTP).

Voorbeeld van een regel: "14:03:12, van `172.16.50.20` naar `172.16.99.11`, TCP 22, regel GUEST-IN, deny". Stonden de klokken van firewall en server vijf minuten uit elkaar, dan kan je de gebeurtenissen niet meer op een **tijdlijn** leggen. Wachtwoorden horen nooit in een logregel of screenshot.

Te veel logging geeft **ruis**: de belangrijke melding verdrinkt tussen duizenden gewone regels en de opslag loopt vol. Stem het detail dus af op het risico.

Log niet alles even uitgebreid: pogingen naar beheer zijn een melding waard, gewoon intranetverkeer niet.

### Een risico goed formuleren

Niet "de firewall is slecht", wel:

| Onderdeel | Voorbeeld |
| --- | --- |
| vaststelling | een gast-laptop bereikt de database |
| oorzaak | geen regel op het gastnetwerk |
| dreiging | een besmet toestel scant of misbruikt de server |
| impact | klantgegevens en orderverwerking |
| maatregel | Guests naar intern blokkeren |
| validatie | gast heeft internet, database faalt, teller stijgt |

De **dreiging** is wat er kan gebeuren, de **impact** wat dat het bedrijf kost, de **validatie** de test die bewijst dat de maatregel werkt. Met een vage zin als "de firewall is slecht" weet niemand wat te herstellen of hoe te controleren of het hersteld is.

Kies wat eerst komt op basis van kans, impact, blootstelling en hoe makkelijk misbruik is.

**Voorbeeld:** gasten die bij de database kunnen (grote kans, grote impact, elke bezoeker kan het) pak je eerder aan dan een testserver zonder gegevens die enkel IT bereikt. **Blootstelling** zegt wie erbij kan: iets dat vanaf internet of het gastnet bereikbaar is, weegt zwaarder.

### Test jezelf

<details>
<summary>Wat is het verschil tussen logging en monitoring?</summary>

- [ ] Ze zijn hetzelfde
- [ ] Monitoring slaat op, logging waarschuwt
- [x] Logging slaat op, monitoring volgt op

Data alleen is nog geen detectie.

</details>

<details>
<summary>Wat is alerting?</summary>

- [x] Een melding bij een relevante voorwaarde
- [ ] Een back-up maken
- [ ] Elke pakketkop opslaan

Iemand wordt actief verwittigd.

</details>

<details>
<summary>Waarom is NTP nodig voor logs?</summary>

- [x] Gebeurtenissen moeten op een tijdlijn passen
- [ ] Anders start de firewall niet
- [ ] Om adressen te vertalen

Zonder gelijke tijd is onderzoek onbetrouwbaar.

</details>

<details>
<summary>Wat hoort zeker in een logregel?</summary>

- [ ] Alleen de hostnaam
- [ ] Het wachtwoord
- [x] Tijd, bron, doel, poort en actie

Wachtwoorden horen nooit in logs of screenshots.

</details>

<details>
<summary>Waarom log je niet alles even uitgebreid?</summary>

- [x] Ruis verbergt wat belangrijk is
- [ ] Routers kunnen geen logs maken
- [ ] Logs zijn verboden

Stem het detail af op het risico.

</details>

<details>
<summary>Wat hoort bij een goed geformuleerd risico?</summary>

- [x] Vaststelling, oorzaak, dreiging, impact, maatregel en validatie
- [ ] Alleen een screenshot
- [ ] Alleen de mening van de auditor

Zo kan iemand prioriteren en controleren.

</details>

<details>
<summary>Welke factor telt bij prioriteren?</summary>

- [ ] De volgorde van de VLAN-nummers
- [x] Kans en impact
- [ ] De kleur van de kabel

Het ergste en waarschijnlijkste eerst.

</details>

<details>
<summary>Wat is auditing?</summary>

- [x] Achteraf nagaan of beleid en praktijk kloppen
- [ ] Verkeer versnellen
- [ ] Een firewall vervangen

Daarvoor zijn logs en documentatie nodig.

</details>

<details>
<summary>Welke poging verdient het eerst een melding?</summary>

- [ ] Een medewerker die het intranet opent
- [ ] Een geslaagde DNS-vraag
- [x] SSH-pogingen van gasten naar beheer

Ze raakt de gevoeligste zone.

</details>

<details>
<summary>Waarom is een vage uitspraak als de firewall is slecht nutteloos?</summary>

- [ ] Ze is te lang
- [ ] Firewalls zijn nooit slecht
- [x] Niemand weet wat te herstellen of te testen

Noem concreet wat je zag.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| ACL | Access Control List | lijst met permit- en deny-regels |
| DMZ | Demilitarized Zone | zone voor publiek bereikbare systemen |
| NAT | Network Address Translation | vertaalt adressen |
| PAT | Port Address Translation | veel adressen achter een adres, met poorten |
| MFA | Multi-Factor Authentication | aanmelden met meer dan een wachtwoord |
| NTP | Network Time Protocol | gelijke tijd op alle toestellen |
| TLS | Transport Layer Security | versleutelt het transport |
| VRF | Virtual Routing and Forwarding | gescheiden routingtabellen |
| IoT | Internet of Things | toestellen zoals camera's en sensoren |
| ICMP | Internet Control Message Protocol | protocol achter `ping` |
| DNS | Domain Name System | vertaalt namen naar IP-adressen |
| VPN | Virtual Private Network | versleutelde tunnel over een onveilig netwerk |
| SSH | Secure Shell | versleuteld beheer op afstand |
| SIEM | Security Information and Event Management | centraal verzamelen en analyseren van logs |

## Kort overzicht

- Bepaal eerst wat mag en waarom, daarna pas de syntax.
- Werk in lagen en geef niet meer toegang dan nodig.
- Een VLAN wordt pas een grens als het verkeer erover gefilterd wordt.
- De DMZ beperkt wat binnenkomt en wat van daaruit verder mag.
- Zet de regel op het pad; de eerste match beslist en onderaan staat een impliciete deny.
- NAT is geen beveiliging.
- Test positief, negatief en op begrenzing, met bewijs op het controlepunt.
