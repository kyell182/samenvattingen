# Les 4: High availability en secure management

Deze les beantwoordt twee vragen: wat gebeurt er als iets kapotgaat, en wat als een beheerder een fout maakt? Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 4 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch4). De workshops en opdrachten staan daar, niet hier.

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- beschikbaarheid meetbaar maken en zwakke punten vinden;
- een failovertest plannen en beoordelen;
- veilig wijzigen met back-up en rollback;
- RTO en RPO toepassen;
- beheer afschermen met zones, SSH, AAA en rollen;
- logging en wijzigingsbeheer gebruiken als bewijs.

## De route door deze les

```mermaid
flowchart TD
    A[1. Beschikbaarheid] --> B[2. Zwakke punten] --> C[3. Failover testen] --> D[4. Back-up en rollback]
    D --> E[5. RTO en RPO] --> F[6. Beheer afschermen] --> G[7. AAA en rollen] --> H[8. Jump server en logs] --> I[9. Wijzigingsbeheer]
```

## 1. Beschikbaarheid

**High availability** betekent dat een dienst blijft werken ondanks storingen en onderhoud. Niet: dat er nooit iets stukgaat.

| Begrip | Vraag | Voorbeeld |
| --- | --- | --- |
| **High availability** | hoe blijft de dienst werken? | een standby gateway neemt over |
| **Resilience** | hoe blijft het geheel beheersbaar? | redundantie, monitoring en geoefend herstel samen |
| **Disaster recovery** | hoe bouwen we opnieuw op? | toestel vervangen en back-up terugzetten |

Begin niet bij extra hardware, maar bij het **bedrijfsproces**. De scanners in het magazijn van Vandaele Logistiek zijn belangrijker dan de printer in de vergaderzaal.

### Degraded mode

Vaak werkt na een storing alles nog, maar met minder reserve of snelheid. Dat heet **degraded mode**. Merkt niemand het, dan is de volgende storing meteen raak. Monitoring moet dit dus melden.

### Meten

```text
beschikbaarheid = (meettijd - onbeschikbare tijd) / meettijd x 100%
```

| Deel | Wat betekent het? |
| --- | --- |
| `meettijd` | de periode die je afspreekt, bijvoorbeeld een maand |
| `onbeschikbare tijd` | hoe lang de dienst niet bruikbaar was |

> [!NOTE]
> **Extra** (niet uit de cursus): bij 99,9 % per maand van 30 dagen (43 200 minuten) mag de dienst ongeveer 43 minuten weg zijn. Bij 99 % is dat ruim 7 uur.

Zeg er ook bij: welke dienst, gemeten vanwaar, telt gepland onderhoud mee, en hoe traag mag ze zijn.

| Afkorting | Betekenis | Verbeter je met |
| --- | --- | --- |
| **MTBF** | gemiddelde tijd tussen storingen | betere onderdelen, minder fouten |
| **MTTR** | gemiddelde tijd om te herstellen | monitoring, documentatie, reserves, back-ups |

### Test jezelf

<details>
<summary>Wat betekent high availability?</summary>

- [ ] Elk toestel staat dubbel
- [x] De dienst blijft werken ondanks storing of onderhoud
- [ ] Er gaat nooit iets stuk

Het gaat om de impact van uitval beperken.

</details>

<details>
<summary>Waar begin je bij beschikbaarheid?</summary>

- [ ] Bij de kleur van de kabels
- [x] Bij het bedrijfsproces dat moet blijven werken
- [ ] Bij de duurste switch

De behoefte volgt uit wat ervan afhangt.

</details>

<details>
<summary>Wat is disaster recovery?</summary>

- [ ] Een extra uplink plaatsen
- [ ] Verkeer verdelen
- [x] Opnieuw opbouwen na een zware verstoring

Denk aan back-ups en vervangtoestellen.

</details>

<details>
<summary>Wat is degraded mode?</summary>

- [ ] Een toestel staat in de fabrieksstand
- [x] Het werkt nog, maar met minder reserve of prestaties
- [ ] Alles ligt plat

De volgende storing weegt dan zwaarder.

</details>

<details>
<summary>Waarom moet degraded mode zichtbaar zijn?</summary>

- [ ] Anders start HSRP niet
- [x] Anders is de reserve ongemerkt opgebruikt
- [ ] Voor de garantie

Monitoring moet het melden.

</details>

<details>
<summary>Hoe bereken je beschikbaarheid?</summary>

- [ ] Uitvaltijd maal meettijd
- [ ] Aantal toestellen gedeeld door storingen
- [x] Meettijd min uitvaltijd, gedeeld door meettijd

Daarna maal 100 procent.

</details>

<details>
<summary>Wat is MTTR?</summary>

- [x] De gemiddelde tijd om te herstellen
- [ ] Het maximale dataverlies
- [ ] De tijd tussen twee storingen

Documentatie en back-ups verkorten die tijd.

</details>

<details>
<summary>Wat is MTBF?</summary>

- [ ] De hersteltijd
- [ ] De tijd van een back-up
- [x] De gemiddelde tijd tussen storingen

Betrouwbare onderdelen verhogen ze.

</details>

<details>
<summary>Ongeveer hoeveel uitval per maand past bij 99,9 procent?</summary>

- [ ] Ongeveer 4 seconden
- [ ] Ongeveer 7 uur
- [x] Ongeveer 43 minuten

0,1 procent van 43200 minuten.

</details>

<details>
<summary>Bewijst een ping naar een interface dat de dienst beschikbaar is?</summary>

- [ ] Ja, altijd
- [ ] Alleen in VLAN 99
- [x] Nee, de toepassing kan toch falen

Test wat de gebruiker echt doet.

</details>

## 2. Zwakke punten en redundantie

Een **single point of failure** is een onderdeel waarvan de uitval iets groters doet falen. Dat kan ook een keuze zijn, als de impact klein is. Vraag altijd: wat valt uit, en is dat aanvaardbaar?

| Soort | Voorbeeld |
| --- | --- |
| fysiek | één uplink, één voeding |
| logisch | een VLAN dat maar over één trunk loopt |
| beheer | één beheer-pc |
| procedure | één persoon die weet hoe je herstelt |
| documentatie | geen actueel schema |

### Foutdomeinen

Twee onderdelen die door **dezelfde oorzaak** samen uitvallen, zijn niet redundant. Dat heet een **common-mode failure**.

| Ziet er dubbel uit | Verborgen probleem |
| --- | --- |
| twee uplinks | naar dezelfde switch |
| twee internetlijnen | zelfde kabelinvoer in de straat |
| twee routers | dezelfde foute configuratie automatisch uitgerold |
| lokale en cloudback-up | één account kan beide wissen |

### Drie begrippen

| Begrip | Betekenis |
| --- | --- |
| **redundantie** | er is een extra onderdeel |
| **failover** | de reserve neemt over |
| **load balancing** | het verkeer wordt verdeeld |

| Model | Werking |
| --- | --- |
| **active-passive** | één werkt, één wacht |
| **active-active** | beide verwerken verkeer |

Protocol-failover is nog geen herstel van de dienst. Een nieuwe HSRP-active gateway zonder route naar de server helpt niemand. Ook toestellen die **toestand** bijhouden zijn lastig: een tweede firewall of NAT-router kent de lopende sessies niet.

### Test jezelf

<details>
<summary>Wat is een common-mode failure?</summary>

- [ ] Een veelvoorkomende typfout
- [ ] Een storing op een trunk
- [x] Een oorzaak die meerdere reserves samen uitschakelt

Dan was de redundantie schijn.

</details>

<details>
<summary>Twee uplinks naar dezelfde switch: wat als die switch uitvalt?</summary>

- [x] Beide uplinks zijn nutteloos
- [ ] De tweede neemt over
- [ ] STP herstart de switch

De switch is het gemeenschappelijke punt.

</details>

<details>
<summary>Wat is failover?</summary>

- [ ] Het verkeer wordt verdeeld
- [ ] De oude toestand komt terug
- [x] De reserve neemt over

Redundantie alleen is nog geen overname.

</details>

<details>
<summary>Wat is load balancing?</summary>

- [ ] Een reserve laten wachten
- [ ] Een back-up terugzetten
- [x] Verkeer verdelen over meerdere onderdelen

Meerdere onderdelen werken tegelijk.

</details>

<details>
<summary>Wat is active-passive?</summary>

- [x] Een werkt en een wacht
- [ ] Geen van beide werkt
- [ ] Beide werken altijd

Zoals bij een standby gateway.

</details>

<details>
<summary>Is elk single point of failure onaanvaardbaar?</summary>

- [ ] Ja, altijd
- [ ] Alleen in de DMZ
- [x] Nee, soms is de impact klein genoeg

Het moet wel een bewuste keuze zijn.

</details>

<details>
<summary>Wat is een procedureel single point of failure?</summary>

- [x] Maar een persoon kan herstellen
- [ ] Maar een kabel
- [ ] Maar een VLAN

Kennis hoort gedocumenteerd te zijn.

</details>

<details>
<summary>Wat is een probleem bij firewall-failover?</summary>

- [ ] De kabels worden langer
- [x] De tweede kent de lopende sessies niet
- [ ] VLAN's verdwijnen

Verbindingen moeten dan opnieuw starten.

</details>

<details>
<summary>Wat controleer je na een protocol-failover?</summary>

- [ ] Alleen de lampjes
- [ ] Alleen de naam van de switch
- [x] De echte gebruikersstroom en het beheerpad

Een nieuwe active gateway bewijst nog niets.

</details>

<details>
<summary>Waarom kan meer redundantie risico toevoegen?</summary>

- [ ] Er komen minder paden
- [x] Het netwerk wordt complexer
- [ ] Kabels veroorzaken malware

Documenteer wat primair en reserve is.

</details>

## 3. Failover testen

Behandel een failovertest als een proef met een plan: noteer **op voorhand** de ingreep, het verwachte gevolg, de meetpunten en het stopmoment.

```mermaid
flowchart TD
    A[Baseline: werkt alles, wie is actief?] --> B[Schakel precies een ding uit] --> C[Meet impact en kijk wie overneemt] --> D[Failback: herstel en controleer opnieuw]
```

**Failover** is overnemen, **failback** is terugkeren. Ook de terugkeer kan een korte onderbreking geven, dus test ze.

| Wat je bewijst | Voorbeeld |
| --- | --- |
| positief | de server is voor en na bereikbaar |
| negatief | de uitgeschakelde poort draagt echt niets meer |
| mechanisme | de standby werd active |
| dienst | de toepassing zelf werkt |
| detectie | er kwam een logbericht of alarm |

| Commando | Wat doet het? |
| --- | --- |
| `show ip interface brief` | welke interfaces zijn up |
| `show interfaces trunk` | welke VLAN's over elke trunk kunnen |
| `show spanning-tree` | welk pad stuurt door en welk wacht |
| `show etherchannel summary` | welke poorten in de bundel zitten |
| `show standby` | wie active en standby is |
| `show ip route` | welke weg de router kiest |
| `show running-config` | de instellingen die nu actief zijn |

Een goed verslag scheidt **verwachting** (wat hoort te gebeuren), **observatie** (wat je zag) en **verklaring** (welk mechanisme). Zeg ook wat de test **niet** bewijst.

Test zware dingen (core herstarten, AAA uitzetten) niet zomaar live, maar in een labo of onderhoudsvenster.

### Test jezelf

<details>
<summary>Wat leg je voor een failovertest vast?</summary>

- [ ] Alleen de datum
- [x] Ingreep, verwachting, meetpunten en herstel
- [ ] Niets, je ziet het wel

Zo is het een gecontroleerd experiment.

</details>

<details>
<summary>Wat is failback?</summary>

- [ ] De reserve neemt over
- [x] Terugkeren naar de normale toestand
- [ ] Een mislukte back-up

Ook dit kan onderbreking geven.

</details>

<details>
<summary>Wat is een baseline?</summary>

- [ ] De onderste kabel in het rek
- [x] De toestand voor je ingrijpt
- [ ] Het goedkoopste ontwerp

Zonder baseline kan je niet vergelijken.

</details>

<details>
<summary>Waarom schakel je maar een onderdeel uit?</summary>

- [x] Om te weten wat het resultaat veroorzaakt
- [ ] Omdat STP dat eist
- [ ] Om stroom te besparen

Anders is de oorzaak onduidelijk.

</details>

<details>
<summary>Wat bewijst een doorlopende ping niet?</summary>

- [x] Welk mechanisme de verbinding leverde
- [ ] Dat er pakketten verloren gingen
- [ ] Dat er antwoord komt

Toon ook de rol voor en na.

</details>

<details>
<summary>Wat toont show standby?</summary>

- [x] Wie active en standby is
- [ ] De opgeslagen configuratie
- [ ] De gebundelde poorten

Zo bewijs je dat de rol wisselde.

</details>

<details>
<summary>Wat hoort bij een eerlijk testresultaat?</summary>

- [x] Ook wat de test niet bewijst
- [ ] Geen tijdstip
- [ ] Alleen het goede nieuws

Een linktest zegt niets over core-uitval.

</details>

<details>
<summary>Wanneer herstart je een core switch als test?</summary>

- [ ] Op elk moment
- [ ] Tijdens de piek
- [x] Alleen gepland en goedgekeurd

De impact is netwerkbreed.

</details>

<details>
<summary>Wat is het verschil tussen observatie en verklaring?</summary>

- [ ] Er is geen verschil
- [x] Wat je zag tegenover waarom het gebeurde
- [ ] Verklaring komt voor de test

Houd beide apart in het verslag.

</details>

<details>
<summary>Wat is detectiebewijs?</summary>

- [ ] De prijs van de switch
- [ ] Een foto van de kabel
- [x] Een log of alarm dat de storing meldt

Beheer moet weten dat er iets stuk is.

</details>

## 4. Onderhoud, back-up en rollback

### Onderhoudsvenster

Een **onderhoudsvenster** is een afgesproken periode voor wijzigingen. Leg vast: doel, scope, impact, controle vooraf, back-up, rollback, communicatie en testen.

Bij een **noodwijziging** beslis je sneller, maar documenteer je achteraf alsnog. Een **go/no-go**-moment is een vooraf gekozen punt waarop je beslist om door te gaan of terug te keren.

### Back-up

```mermaid
flowchart LR
    A[Verzamelen] --> B[Beschermen] --> C[Versie geven] --> D[Herstellen] --> E[Bewijzen]
```

```text
show running-config
show startup-config
copy running-config startup-config
```

| Regel | Wat doet het? |
| --- | --- |
| `show running-config` | toont de configuratie die **nu** actief is |
| `show startup-config` | toont wat na een herstart geladen wordt |
| `copy running-config startup-config` | bewaart de actieve configuratie, zodat ze een herstart overleeft |

Een kopie **op het toestel zelf** is niet genoeg: bij een defect ben je ze mee kwijt. Bewaar ze extern, met datum, toestelnaam, softwareversie en reden. Versleutel en beperk de toegang, want een configuratie verklapt adressen, regels en soms herbruikbare sleutels.

Een back-up die nooit is teruggezet, is een aanname. Doe een **restore-test** op een labotoestel en controleer interfaces, VLAN's, routing, regels en beheer.

Neem een nieuwe back-up vóór en na een wijziging, na noodherstel en periodiek automatisch.

### Rollback

**Rollback** is terugkeren naar een bekende werkende toestand. **Roll forward** is de fout snel verder herstellen.

| Situatie | Keuze |
| --- | --- |
| kleine, duidelijke fout | roll forward mag |
| meerdere onverwachte klachten | rollback |
| beheer dreigt weg te vallen | meteen rollback via het noodpad |
| venster loopt af | rollback |

Leg het **rollbackcriterium** vooraf vast, bijvoorbeeld "IT raakt niet meer op de switches". Zorg bij wijzigingen aan beheer-ACL's, trunks of AAA voor een **noodpad** (console), anders sluit je jezelf buiten.

### Test jezelf

<details>
<summary>Wat is een onderhoudsvenster?</summary>

- [x] Een afgesproken periode voor wijzigingen
- [ ] Een scherm op de switch
- [ ] De tijd dat een back-up bestaat

Impact is dan verwacht en aangekondigd.

</details>

<details>
<summary>Wat doet copy running-config startup-config?</summary>

- [x] De actieve configuratie bewaren voor na een herstart
- [ ] De tijd instellen
- [ ] De configuratie wissen

Anders gaan wijzigingen verloren bij reboot.

</details>

<details>
<summary>Wat is de running-config?</summary>

- [ ] Een lijst van logs
- [x] De configuratie die nu actief is
- [ ] De configuratie voor na de herstart

De startup-config is de opgeslagen versie.

</details>

<details>
<summary>Waarom is een back-up alleen op het toestel onvoldoende?</summary>

- [ ] Ze wordt automatisch openbaar
- [ ] Ze is dan te groot
- [x] Bij een defect ben je ze mee kwijt

Bewaar ze extern.

</details>

<details>
<summary>Wat maakt een back-up pas betrouwbaar?</summary>

- [ ] Een hoog aantal kopieën
- [ ] Een mooie bestandsnaam
- [x] Een geslaagde restore-test

Niet getest is een aanname.

</details>

<details>
<summary>Waarom bescherm je configuratieback-ups?</summary>

- [ ] Ze bevatten alleen tekst zonder waarde
- [ ] Ze vertragen anders de switch
- [x] Ze bevatten gevoelige netwerkinformatie

Adressen, regels en sleutels staan erin.

</details>

<details>
<summary>Wat is rollback?</summary>

- [ ] Een back-up verwijderen
- [x] Terugkeren naar een bekende werkende toestand
- [ ] Doorwerken tot het lukt

Vooraf voorbereid is het betrouwbaar.

</details>

<details>
<summary>Wat is roll forward?</summary>

- [ ] Teruggaan naar gisteren
- [x] De fout verder herstellen naar een nieuwe toestand
- [ ] Het toestel vervangen

Alleen bij kleine, duidelijke fouten.

</details>

<details>
<summary>Wat is een rollbackcriterium?</summary>

- [x] De vooraf bepaalde voorwaarde om terug te keren
- [ ] De prijs van de rollback
- [ ] De naam van de back-up

Zo is er geen discussie tijdens de storing.

</details>

<details>
<summary>Wat regel je voor een wijziging aan de beheer-ACL?</summary>

- [x] Een noodpad zoals de console
- [ ] Niets
- [ ] Een extra VLAN voor gasten

Anders sluit je jezelf buiten.

</details>

## 5. Disaster recovery, RTO en RPO

![RPO kijkt terug naar de laatste back-up, RTO kijkt vooruit naar het herstel](assets/rto-rpo.svg)

| Begrip | Vraag |
| --- | --- |
| **RTO** (*Recovery Time Objective*) | hoe lang mag herstel duren? |
| **RPO** (*Recovery Point Objective*) | hoeveel gegevens of wijzigingen mag je verliezen? |

| Dienst | RTO | RPO |
| --- | --- | --- |
| orderverwerking | 1 uur | 15 minuten |
| netwerkbeheer | 30 minuten | laatste goedgekeurde configuratie |
| gastwifi | 1 werkdag | 1 dag |

Deze waarden komen uit de **impact voor het bedrijf**. Ze moeten haalbaar zijn: 30 minuten voor de core, zonder reservetoestel en met een back-up van drie maanden oud, is geen plan.

| Niveau | Voorbeeld |
| --- | --- |
| incident | één poort staat fout |
| outage | een afdeling heeft geen netwerk |
| major outage | meerdere kritieke diensten plat |
| disaster | lokaal of core verwoest |

Herstel in een doordachte **volgorde**: beheer en core eerst, dan routing en gateway, dan servers, dan internet en DMZ, als laatste gasten.

### Test jezelf

<details>
<summary>Wat is de RTO?</summary>

- [x] De maximale tijd om te herstellen
- [ ] Het maximale dataverlies
- [ ] De tijd tussen storingen

Recovery Time Objective.

</details>

<details>
<summary>Wat is de RPO?</summary>

- [x] Hoeveel gegevens of wijzigingen je mag verliezen
- [ ] Hoe lang herstel mag duren
- [ ] Het aantal reservetoestellen

Recovery Point Objective.

</details>

<details>
<summary>Waar komen RTO en RPO vandaan?</summary>

- [ ] Uit de snelheid van de switch
- [ ] Uit het VLAN-nummer
- [x] Uit de impact voor het bedrijf

Het zijn geen willekeurige getallen.

</details>

<details>
<summary>Een RPO van 15 minuten: wat betekent dat?</summary>

- [x] Hoogstens 15 minuten aan gegevens kwijt
- [ ] Een storing per 15 minuten
- [ ] Herstel binnen 15 minuten

De back-ups moeten dus vaak genoeg komen.

</details>

<details>
<summary>Wat is een disaster?</summary>

- [ ] Een poort in het foute VLAN
- [x] Een zware verstoring van locatie, core of veel systemen
- [ ] Een traag wifi-signaal

Daarvoor is een herstelplan nodig.

</details>

<details>
<summary>Wat herstel je meestal eerst?</summary>

- [ ] De vergaderzaalprinter
- [ ] Gastwifi
- [x] Beheer en core

Andere herstelacties hangen ervan af.

</details>

<details>
<summary>Waarom is 30 minuten RTO zonder reservetoestel ongeloofwaardig?</summary>

- [x] De middelen passen niet bij het doel
- [ ] RTO is altijd een dag
- [ ] Switches kunnen niet stuk

Een getal alleen verkort niets.

</details>

<details>
<summary>Wat heb je nodig om te herstellen?</summary>

- [x] Mensen, materiaal, informatie en toegang
- [ ] Alleen internet
- [ ] Alleen een getal

En geoefende procedures.

</details>

<details>
<summary>Welke dienst krijgt de laagste eis?</summary>

- [x] Gastwifi
- [ ] Netwerkbeheer
- [ ] Orderverwerking

De impact van uitval is daar klein.

</details>

<details>
<summary>Waarom neem je na een geslaagde wijziging een back-up?</summary>

- [ ] Omdat de oude dan verdwijnt
- [ ] Om de RTO te verlengen
- [x] Zo blijft het RPO klein

De nieuwe toestand is dan ook herstelbaar.

</details>

## 6. Beheer afschermen

Wie een netwerktoestel beheert, kan de regels van het hele netwerk veranderen. Beheerverkeer verdient dus extra bescherming.

| Plane | Doet | Voorbeeld |
| --- | --- | --- |
| **data plane** | verkeer doorsturen | frames en pakketten |
| **control plane** | beslissen | STP, OSPF |
| **management plane** | beheer | SSH, SNMP, syslog |

Een switch kan perfect doorsturen terwijl SSH niet werkt: dan faalt alleen de management plane.

### VLAN, zone en out-of-band

Een **management VLAN** is een technisch subnet. Een **managementzone** is het beleid: wie mag erbij en hoe. VLAN 99 dat vanaf elk VLAN bereikbaar is, beschermt niets.

| | In-band | Out-of-band |
| --- | --- | --- |
| pad | via het gewone netwerk | apart pad (console, eigen netwerk) |
| voordeel | goedkoop | werkt ook als het netwerk stuk is |

### SSH in plaats van Telnet

| Onveilig | Veilig |
| --- | --- |
| Telnet | SSH |
| HTTP | HTTPS |
| TFTP, FTP | SCP, SFTP |
| SNMPv1/v2c | SNMPv3 |

```text
ip access-list standard BEHEER
 permit host 172.16.30.10
line vty 0 15
 access-class BEHEER in
 transport input ssh
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `ip access-list standard BEHEER` | maakt een lijst met de naam BEHEER |
| `permit host 172.16.30.10` | alleen de jump server staat erop |
| `line vty 0 15` | gaat naar alle virtuele terminals (beheer op afstand); sla je er over, dan blijven die onbeschermd |
| `access-class BEHEER in` | alleen adressen uit de lijst mogen een sessie openen |
| `transport input ssh` | alleen SSH, dus geen Telnet |

SSH versleutelt, maar maakt beheer niet vanzelf veilig: je moet ook **wie vanwaar** beperken. Controleer de **host key**: verandert die onverwacht, dan praat je misschien met een ander toestel.

Een goed beheerbeleid noemt **bron, doel, protocol en identiteit**, en daarnaast tijd, noodgedrag en bewijs.

### Test jezelf

<details>
<summary>Wat hoort bij de management plane?</summary>

- [ ] De keuze van de STP-root
- [x] SSH, SNMP en syslog
- [ ] Het doorsturen van frames

Alles waarmee je toestellen beheert.

</details>

<details>
<summary>Wat hoort bij de control plane (les 4)?</summary>

- [ ] SSH en syslog
- [x] STP en OSPF
- [ ] Gebruikersdownloads

Die protocollen beslissen over paden.

</details>

<details>
<summary>Wat is het verschil tussen een management VLAN en een managementzone?</summary>

- [ ] De zone is een kabel
- [x] Het VLAN is techniek, de zone is beleid
- [ ] Er is geen verschil

Alleen een VLAN beschermt niet.

</details>

<details>
<summary>Wat is out-of-band management (les 4)?</summary>

- [ ] Beheer zonder wachtwoord
- [ ] Beheer via gastwifi
- [x] Beheer via een apart pad

Het werkt ook als het productienetwerk stuk is.

</details>

<details>
<summary>Waarom is Telnet onveilig?</summary>

- [ ] Het werkt alleen op wifi
- [ ] Het heeft geen poort
- [x] Het verkeer is niet versleuteld

Wachtwoorden zijn leesbaar.

</details>

<details>
<summary>Wat doet transport input ssh?</summary>

- [x] Alleen SSH toelaten op de vty-lijnen
- [ ] Een route toevoegen
- [ ] SSH uitschakelen

Telnet wordt zo geweigerd.

</details>

<details>
<summary>Wat doet access-class BEHEER in?</summary>

- [ ] Een VLAN aanmaken
- [x] Alleen toegelaten bronadressen mogen een sessie openen
- [ ] Alle uitgaand verkeer filteren

Het beschermt de virtuele terminals.

</details>

<details>
<summary>Is SSH alleen genoeg voor veilig beheer?</summary>

- [ ] Alleen met HTTP erbij
- [ ] Ja, altijd
- [x] Nee, ook bron, identiteit, rechten en logging tellen

Versleuteling beperkt de bereikbaarheid niet.

</details>

<details>
<summary>Waarom controleer je de SSH host key?</summary>

- [x] Om zeker te zijn dat je het juiste toestel bereikt
- [ ] Om de klok te zetten
- [ ] Om de kabel te testen

Een onverwachte wijziging kan op misbruik wijzen.

</details>

<details>
<summary>Welke zone mag nooit beheren?</summary>

- [ ] De jump server
- [ ] IT
- [x] Guests

Gasten zijn niet vertrouwd.

</details>

## 7. AAA en rollen

### AAA

| Letter | Vraag |
| --- | --- |
| **Authentication** | wie ben je? |
| **Authorization** | wat mag je? |
| **Accounting** | wat heb je gedaan? |

Lokale accounts op elk toestel zijn niet te beheren: vertrekt iemand, dan moet je overal langs. Een centrale **AAA-server** lost dat op.

| | RADIUS | TACACS+ |
| --- | --- | --- |
| vooral voor | wifi, VPN, netwerktoegang | beheer van netwerktoestellen |
| transport | UDP 1812 en 1813 | TCP 49 |
| sterkte | breed ondersteund | rechten per commando |

```text
aaa new-model
tacacs server AAA1
 address ipv4 172.16.40.5
aaa authentication login default group tacacs+ local
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `aaa new-model` | zet het AAA-model aan |
| `tacacs server AAA1` | definieert een server met de naam AAA1 |
| `address ipv4 172.16.40.5` | het adres van die server |
| `aaa authentication login default group tacacs+ local` | vraag eerst de server; alleen als die **niet antwoordt**, de lokale accounts |

> [!NOTE]
> **Extra** (niet uit de cursus): de gedeelde sleutel tussen toestel en server is hier weggelaten. Zet nooit echte sleutels in je documentatie.

### Deny is geen timeout

| Antwoord van de server | Gevolg |
| --- | --- |
| toegelaten | aanmelden met de centrale rechten |
| geweigerd | weigeren, **niet** lokaal proberen |
| geen antwoord | beperkte noodtoegang volgens afspraak |

Zo'n noodaccount (**break-glass**) heeft een eigenaar, wordt veilig bewaard, geeft een alarm bij gebruik en krijgt daarna een nieuw wachtwoord. Voorzie ook een tweede AAA-server.

### Rollen

Bij **role-based access** (RBAC) krijgt iemand rechten via een rol.

| Rol | Mag | Mag niet |
| --- | --- | --- |
| helpdesk | status bekijken | routing wijzigen |
| netwerkbeheerder | configureren | buiten de procedure werken |
| auditor | logs en configuraties lezen | wijzigen |

**Scheiding van taken**: wie aanvraagt, keurt niet zelf goed. Tijdelijke rechten vervallen vanzelf. Beheerders gebruiken een **apart persoonlijk beheeraccount**, niet hun dagelijkse account, en delen het nooit.

### Test jezelf

<details>
<summary>Waar staat AAA voor?</summary>

- [x] Authentication, Authorization en Accounting
- [ ] Access, Address en Audit
- [ ] Admin, Auditor en Analyst

Wie, wat mag en wat deed.

</details>

<details>
<summary>Wat beantwoordt authorization?</summary>

- [x] Wat je mag doen
- [ ] Wie je bent
- [ ] Wanneer je kwam

Rechten volgen na de identiteit.

</details>

<details>
<summary>Wat beantwoordt accounting?</summary>

- [x] Wat je gedaan hebt
- [ ] Welke rol je krijgt
- [ ] Of je wachtwoord klopt

Het levert het spoor voor later.

</details>

<details>
<summary>Welk protocol wordt vaak voor beheer van netwerktoestellen gekozen?</summary>

- [ ] DHCP
- [ ] OSPF
- [x] TACACS+

Het kan rechten per commando regelen.

</details>

<details>
<summary>Over welke poort werkt TACACS+?</summary>

- [ ] UDP 53
- [ ] TCP 23
- [x] TCP 49

RADIUS gebruikt vaak UDP 1812 en 1813.

</details>

<details>
<summary>Wanneer mag de lokale fallback gebruikt worden?</summary>

- [ ] Als de server weigert
- [ ] Altijd als eerste
- [x] Als de AAA-server niet antwoordt

Een deny mag je niet omzeilen.

</details>

<details>
<summary>Wat is een break-glassaccount?</summary>

- [ ] Een gedeeld dagelijks account
- [x] Een beschermd noodaccount voor uitzonderlijk herstel
- [ ] Een gastaccount

Gebruik ervan moet opvallen.

</details>

<details>
<summary>Wat is RBAC?</summary>

- [ ] Back-ups versleutelen
- [ ] Verkeer verdelen
- [x] Rechten toekennen via rollen

Zo pas je least privilege toe op beheer.

</details>

<details>
<summary>Waarom deel je geen beheeraccount?</summary>

- [ ] Het wachtwoord wordt trager
- [x] Dan weet niemand wie iets deed
- [ ] SSH verbiedt het technisch

Accounting verliest zijn waarde.

</details>

<details>
<summary>Wat is scheiding van taken?</summary>

- [x] Een ander keurt goed dan wie aanvraagt
- [ ] Twee kabels per toestel
- [ ] Elke switch krijgt een eigen VLAN

Dat beperkt fouten en misbruik.

</details>

## 8. Jump server en logging

### Jump server

![Beheerketen met jump server, AAA-server, logserver en noodpad](assets/beheer-keten.svg)

Een **jump server** is de ene plek van waaruit beheerders verder mogen. Dat beperkt de blootstelling en bundelt logging en MFA. Maar hij wordt zelf een kritiek doelwit: hard hem, monitor hem en voorzie een noodpad.

Een **privileged access workstation** is iets anders: een aparte beheerlaptop zonder mail of vrij internet.

Zien de toestellen alleen de identiteit van de jump server, dan weet je niet **wie** iets deed. De logs moeten aan een persoon te koppelen zijn.

### Logging

```text
ntp server 172.16.40.6
service timestamps log datetime msec
logging host 172.16.40.7
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `ntp server 172.16.40.6` | haalt de juiste tijd op |
| `service timestamps log datetime msec` | zet datum en tijd bij elk logbericht |
| `logging host 172.16.40.7` | stuurt de logs naar een centrale logserver |

Logs buiten het toestel overleven een defect, een herstart of een aanvaller die zijn sporen wist. Een bruikbare log zegt **wie, vanwaar, op welk toestel, wanneer, wat** en of het gepland was. Iemand moet ze ook lezen.

### Test jezelf

<details>
<summary>Wat doet een jump server?</summary>

- [ ] Internet sneller maken
- [ ] IP-adressen uitdelen
- [x] Het ene gecontroleerde doorgangspunt voor beheer zijn

Toestellen zijn zo niet breed bereikbaar.

</details>

<details>
<summary>Welk nieuw risico brengt een jump server?</summary>

- [x] Hij wordt zelf een kritiek doelwit
- [ ] Logging wordt onmogelijk
- [ ] Er zijn meer beheerpaden

Bescherm en bewaak hem goed.

</details>

<details>
<summary>Wat is een privileged access workstation?</summary>

- [x] Een aparte beheerlaptop zonder gewoon gebruik
- [ ] Een server voor back-ups
- [ ] Een type switch

Ze verlaagt het risico aan de kant van de beheerder.

</details>

<details>
<summary>Wat doet logging host 172.16.40.7?</summary>

- [ ] De tijd ophalen
- [ ] SSH aanzetten
- [x] Logberichten naar een centrale server sturen

Zo blijft bewijs buiten het toestel bestaan.

</details>

<details>
<summary>Wat doet ntp server?</summary>

- [x] De juiste tijd ophalen
- [ ] Een route instellen
- [ ] Logs wissen

Gelijke tijd maakt een tijdlijn mogelijk.

</details>

<details>
<summary>Waarom bewaar je logs niet alleen lokaal?</summary>

- [x] Een defect of aanvaller kan ze wissen
- [ ] Ze hebben dan geen tekst
- [ ] Lokale logs zijn verboden

Centraal en beschermd is beter.

</details>

<details>
<summary>Wat hoort in een beheerlog?</summary>

- [ ] Het wachtwoord
- [x] Wie, vanwaar, waar, wanneer en wat
- [ ] Alleen de temperatuur

Zonder context is het geen bewijs.

</details>

<details>
<summary>Wat als toestellen alleen de identiteit van de jump server zien?</summary>

- [x] De audittrail is onvolledig
- [ ] SSH werkt niet
- [ ] Alles is perfect

Je moet de persoon kunnen terugvinden.

</details>

<details>
<summary>Waarvoor helpen logs niet vanzelf?</summary>

- [ ] Bij het herstellen van een tijdlijn
- [ ] Bij een audit
- [x] Als niemand ze bekijkt, wordt niets ontdekt

Er is ook opvolging nodig.

</details>

<details>
<summary>Hoe bewijs je dat Staff niet kan beheren?</summary>

- [ ] Een ping naar het internet
- [ ] Een foto van de jump server
- [x] Een mislukte SSH-poging met de bijbehorende deny-log

Client en controlepunt samen zijn het sterkst.

</details>

## 9. Wijzigingsbeheer

**Change management** zorgt dat wijzigingen gecontroleerd gebeuren.

```mermaid
flowchart LR
    A[Aanvragen] --> B[Beoordelen] --> C[Voorbereiden] --> D[Uitvoeren] --> E[Valideren] --> F[Afsluiten]
```

Eén regel kan een heel netwerk platleggen. Beoordeel een wijziging dus op **impact**, niet op het aantal commando's.

Test **voor en na** dezelfde dingen: wat moet werken, wat geweigerd moet worden, het beheerpad, de protocoltoestand en de logs.

**Configuratiedrift** is het langzaam uit elkaar groeien van de echte configuratie en de goedgekeurde versie, bijvoorbeeld door een vergeten noodregel. De laatste running-config is dus niet vanzelf de juiste.

### Test jezelf

<details>
<summary>Wat is change management?</summary>

- [ ] Wachtwoorden onthouden
- [x] Wijzigingen gecontroleerd laten verlopen
- [ ] Kabels vervangen

Met doel, risico, test en rollback.

</details>

<details>
<summary>Hoe beoordeel je een wijziging?</summary>

- [ ] Op de dag van de week
- [ ] Op het aantal regels
- [x] Op haar impact

Een regel kan veel platleggen.

</details>

<details>
<summary>Wat doe je voor de wijziging?</summary>

- [ ] Alles herstarten
- [x] Status, back-up en bereikbaarheid vastleggen
- [ ] De logs uitzetten

Dat is je vergelijkingspunt.

</details>

<details>
<summary>Waarom test je voor en na hetzelfde?</summary>

- [ ] Dat is sneller te typen
- [ ] Omdat ACL's dat vragen
- [x] Zo zie je wat door de wijziging komt

Bestaande fouten herken je dan ook.

</details>

<details>
<summary>Wat is configuratiedrift?</summary>

- [ ] Een kabel die los trilt
- [x] De echte configuratie wijkt geleidelijk af van de goedgekeurde
- [ ] Een klok die verkeerd loopt

Vergelijk periodiek.

</details>

<details>
<summary>Wat veroorzaakt vaak drift?</summary>

- [ ] Een juiste back-up
- [x] Een noodregel die nooit verwerkt of verwijderd is
- [ ] NTP

Zo wordt het beleid ongemerkt ruimer.

</details>

<details>
<summary>Is de laatste running-config altijd de juiste baseline?</summary>

- [ ] Alleen op routers
- [x] Nee, de geteste en goedgekeurde toestand is de baseline
- [ ] Ja, altijd

Er kan een fout in staan.

</details>

<details>
<summary>Wat hoort in een change-notitie?</summary>

- [ ] Alleen de naam van het toestel
- [ ] De wachtwoorden
- [x] Wat, waarom, wie, wanneer en het testresultaat

Later moet het begrijpelijk zijn.

</details>

<details>
<summary>Wat is de laatste fase van een change?</summary>

- [x] Afsluiten met uitkomst en nieuwe baseline
- [ ] Aanvragen
- [ ] Beoordelen

Ook afwijkingen noteer je.

</details>

<details>
<summary>Wat is het gevaar van trial-and-error op een core switch?</summary>

- [ ] De kabels verkleuren
- [ ] Er gebeurt niets
- [x] Grote impact zonder plan om terug te keren

Daarom eerst testplan en rollback.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| HA | High Availability | hoge beschikbaarheid |
| SPOF | Single Point Of Failure | onderdeel dat alles meesleept |
| MTBF | Mean Time Between Failures | tijd tussen storingen |
| MTTR | Mean Time To Repair | tijd om te herstellen |
| RTO | Recovery Time Objective | maximale hersteltijd |
| RPO | Recovery Point Objective | maximaal verlies |
| OOB | Out-Of-Band | apart beheerpad |
| AAA | Authentication, Authorization, Accounting | toegang, rechten, verslag |
| RADIUS | Remote Authentication Dial-In User Service | AAA-protocol voor netwerktoegang |
| TACACS+ | Terminal Access Controller Access-Control System Plus | AAA-protocol voor toestelbeheer |
| RBAC | Role-Based Access Control | rechten per rol |
| SNMP | Simple Network Management Protocol | monitoring van toestellen |
| SCP | Secure Copy | bestanden kopiëren over SSH |

## Kort overzicht

- Meet beschikbaarheid aan de dienst, niet aan een toestel.
- Redundantie telt alleen buiten hetzelfde foutdomein, en na een test.
- Geen wijziging zonder back-up, testplan en rollback.
- RTO en RPO volgen uit de bedrijfsimpact.
- Beperk wie vanwaar beheert, met SSH, AAA en rollen.
- Weiger blijft weigeren; noodtoegang is alleen voor echte uitval.
- Stuur logs met juiste tijd naar een centrale plek.
