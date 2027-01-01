# Les 4: High availability en secure management

Deze les beantwoordt twee vragen: wat gebeurt er als iets kapotgaat, en wat als een beheerder een fout maakt? Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 4 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch4). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 4](../samenvattingen/Hoofdstuk%204%20-%20High%20availability%20en%20secure%20management%20-%20samenvatting.md).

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

**High availability** (hoge beschikbaarheid, vaak **HA**) betekent dat een dienst blijft werken ondanks storingen en onderhoud. Het betekent niet dat er nooit iets stukgaat: kabels, voedingen en software falen vroeg of laat. Het doel is dat zo'n fout het bedrijf niet stillegt. Een toestel dubbel uitvoeren is daarbij maar een van de middelen: testen, procedures en documentatie horen er ook bij, en niet elk toestel hoeft dubbel.

| Begrip | Vraag | Voorbeeld |
| --- | --- | --- |
| **High availability** | hoe blijft de dienst werken? | een standby gateway neemt over |
| **Resilience** (veerkracht) | hoe blijft het geheel beheersbaar? | redundantie, monitoring en geoefend herstel samen |
| **Disaster recovery** | hoe bouwen we opnieuw op na een zware verstoring? | toestel vervangen en back-up terugzetten |

Een *standby gateway* is een tweede router die klaarstaat om de rol van default gateway (de uitgang van een subnet) over te nemen. Een extra uplink of het verdelen van verkeer is dus HA: je voorkomt dat de dienst stopt. Disaster recovery begint pas als ze al gestopt is en je moet heropbouwen.

### Vertrek van het bedrijfsproces

Begin niet bij extra hardware of bij de duurste switch, maar bij het **bedrijfsproces**: welk werk moet blijven doorgaan? Daarna zoek je welke techniek daaronder zit.

| Proces bij Vandaele Logistiek | Hangt af van | Behoefte |
| --- | --- | --- |
| pakjes scannen in het magazijn | wifi, switch, gateway, server | hoog, anders staan de vrachtwagens stil |
| facturen verwerken | server, DNS, routing | hoog op drukke dagen |
| afdrukken in de vergaderzaal | een printer | laag |

Een klein onderdeel kan dus kritiek zijn als een belangrijk proces ervan afhangt.

### Degraded mode

Na een storing werkt vaak alles nog, maar met minder reserve of minder snelheid. Dat heet **degraded mode**, bijvoorbeeld: van twee uplinks is er een weg en alles loopt over de andere. Dat is beter dan totale uitval, maar de reserve is opgebruikt. Merkt niemand het, dan legt de volgende storing alles plat. Monitoring (het automatisch bewaken van toestellen en diensten) moet dit dus melden.

### Meten

"Zeer beschikbaar" is te vaag. Je rekent met deze formule:

```text
beschikbaarheid = (meettijd - onbeschikbare tijd) / meettijd x 100%
```

| Deel | Wat betekent het? |
| --- | --- |
| `meettijd` | de periode die je afspreekt, bijvoorbeeld een maand |
| `onbeschikbare tijd` | hoe lang de dienst binnen die periode niet bruikbaar was |

Rekenvoorbeeld: een maand van 30 dagen telt 30 x 24 x 60 = 43 200 minuten. Het intranet lag 90 minuten plat. Dan is de beschikbaarheid (43 200 - 90) / 43 200 x 100 % = 99,79 %.

> [!NOTE]
> **Extra** (niet uit de cursus): omgekeerd kan je de toegelaten uitval berekenen. Bij 99,9 % is dat 0,1 % van 43 200 minuten, dus ongeveer 43 minuten per maand. Bij 99 % is het 432 minuten, ruim 7 uur.

Een percentage zegt pas iets als je ook afspreekt welke dienst je meet, vanwaar (intern of bij de klant), over welke periode, of gepland onderhoud meetelt en hoe traag de dienst nog mag zijn.

Meet de **dienst** zoals de gebruiker ze ervaart. Een **ping** (een klein testpakket dat om antwoord vraagt) naar een interface bewijst alleen dat die interface antwoordt. De toepassing erachter, haar database, DNS (namen omzetten naar adressen) of het aanmelden kan intussen stuk zijn. Dat geldt in elk VLAN (virtueel, gescheiden netwerk op een switch).

### Twee getallen die helpen verbeteren

| Afkorting | Betekenis | Verbeter je met |
| --- | --- | --- |
| **MTBF** (*Mean Time Between Failures*) | gemiddelde tijd tussen twee storingen; hoger is beter | betrouwbaardere onderdelen, minder menselijke fouten |
| **MTTR** (*Mean Time To Repair*) | gemiddelde tijd om te herstellen; lager is beter | monitoring, documentatie, reservemateriaal, back-ups, oefening |

Beide zijn tijdsduren. Ze zeggen niets over hoeveel gegevens je verliest; daarvoor dient het RPO uit onderdeel 5.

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

Een **single point of failure** (**SPOF**) is een onderdeel waarvan de uitval iets groters doet falen. Je hebt er een als er voor die taak geen tweede weg is. Zo'n punt is niet altijd fout: is de impact klein (een switch met alleen de printer van de vergaderzaal) of is een reserve te duur, dan kan je het bewust aanvaarden. Vraag altijd twee dingen: wat valt uit, en is dat voor het bedrijf aanvaardbaar?

SPOF's zitten niet alleen in hardware:

| Soort | Voorbeeld |
| --- | --- |
| fysiek | een uplink (kabel naar de hogere switch), een voeding |
| logisch | een VLAN dat maar over een **trunk** (link die meerdere VLAN's draagt) loopt |
| beheer | een beheer-pc |
| procedure | maar een persoon weet hoe je herstelt |
| documentatie | geen actueel netwerkschema |

Een *procedureel* SPOF los je niet op met een kabel, maar door de kennis op te schrijven en met anderen te oefenen.

### Foutdomeinen

Een **foutdomein** is alles wat door dezelfde storing geraakt kan worden. Twee onderdelen die door **dezelfde oorzaak** samen uitvallen, zijn niet echt redundant. Zo'n oorzaak heet een **common-mode failure**.

| Ziet er dubbel uit | Verborgen probleem |
| --- | --- |
| twee uplinks | ze gaan naar dezelfde switch: valt die uit, dan zijn beide kabels nutteloos |
| twee internetlijnen | dezelfde kabelinvoer in de straat |
| twee routers | dezelfde foute configuratie wordt automatisch op beide gezet |
| lokale en cloudback-up | een account kan beide wissen |

### Drie begrippen en twee modellen

| Begrip | Betekenis |
| --- | --- |
| **redundantie** | er is een extra onderdeel of pad aanwezig |
| **failover** | de reserve neemt over als het eerste faalt |
| **load balancing** | het verkeer wordt over meerdere onderdelen verdeeld |

Redundantie alleen garandeert geen failover: de tweede kabel kan er liggen terwijl het VLAN er niet over mag.

| Model | Werking | Voorbeeld |
| --- | --- | --- |
| **active-passive** | een werkt, de andere wacht | gateway met **HSRP** (*Hot Standby Router Protocol*: twee routers delen een virtueel gateway-adres; een is *active*, de andere *standby*) |
| **active-active** | beide verwerken verkeer | verdeling over twee links |

Een wachtende reserve is niet per se fout. **STP** (*Spanning Tree Protocol*) blokkeert bijvoorbeeld bewust een van twee paden om lussen te vermijden.

### Protocol-failover is nog geen herstel

Een protocol kan netjes overschakelen terwijl de gebruiker nog altijd niets kan.

```mermaid
flowchart LR
    A[Client] --> B[Access switch] --> C[Gateway] --> D[Routing en firewall] --> E[Server en toepassing]
```

Toont HSRP een nieuwe active router, maar heeft die geen route naar de server, dan is de dienst niet hersteld. Controleer dus na elke failover de **echte gebruikersstroom** en het **beheerpad** (kan IT nog bij de toestellen), niet alleen de lampjes of de naam van de switch.

Extra lastig zijn toestellen die **toestand** (*state*) bijhouden. Een firewall onthoudt welke verbindingen openstaan; **NAT** (*Network Address Translation*, adresvertaling) onthoudt welke vertaling bij welke verbinding hoort. Kent het tweede toestel die lijst niet, dan breken lopende sessies af en moeten ze opnieuw starten.

### Meer redundantie is niet gratis

Elke reserve maakt het netwerk complexer: meer paden, meer instellingen, meer dat fout kan staan. Documenteer daarom wat primair en wat reserve is, welke storing wordt opgevangen, hoe je dat test en hoe je terugkeert.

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

Zolang je niet getest hebt, is redundantie een veronderstelling. Behandel een **failovertest** als een wetenschappelijke proef: schrijf **op voorhand** op welke ingreep je doet, wat je verwacht, waar je meet en wanneer je stopt en herstelt. Noteer je de verwachting pas achteraf, dan praat je elk resultaat goed.

```mermaid
flowchart TD
    A[Baseline: werkt alles, wie is actief?] --> B[Schakel precies een ding uit] --> C[Meet impact en kijk wie overneemt] --> D[Failback: herstel en controleer opnieuw]
```

- De **baseline** is de toestand voor je ingrijpt. Zonder baseline weet je niet of een probleem door de test komt of er al was.
- Je schakelt **precies een ding** uit. Trek je twee kabels tegelijk, dan weet je niet welke het gevolg veroorzaakte.
- **Failover** is overnemen, **failback** is terugkeren naar de normale toestand. Bij de terugkeer herberekenen protocollen hun paden opnieuw, dus ook die kan een korte onderbreking geven. Test ze mee.

### Wat moet je bewijzen?

| Wat je bewijst | Voorbeeld |
| --- | --- |
| positief | de server is voor en na bereikbaar |
| negatief | de uitgeschakelde poort draagt echt niets meer |
| mechanisme | de standby werd active |
| dienst | de toepassing zelf werkt |
| detectie | er kwam een logbericht of alarm |

**Detectiebewijs** (de laatste rij) is belangrijk: een geslaagde failover die niemand opmerkt, laat het netwerk in degraded mode achter.

Een doorlopende ping toont of er antwoord komt en hoeveel pakketten verloren gaan. Ze toont **niet welk mechanisme** de verbinding leverde: misschien liep het verkeer nooit over de kabel die je uittrok. Daarom controleer je voor en na ook de rol of de poorttoestand.

### Commando's om te controleren

| Commando | Wat doet het? |
| --- | --- |
| `show ip interface brief` | welke interfaces zijn up |
| `show interfaces trunk` | welke VLAN's over elke trunk mogen |
| `show spanning-tree` | welk pad stuurt door en welk wacht |
| `show etherchannel summary` | welke poorten in de **EtherChannel** zitten (meerdere kabels gebundeld tot een logische link) |
| `show standby` | welke router HSRP-active en welke standby is |
| `show ip route` | welke weg de router naar elk netwerk kiest |
| `show running-config` | de instellingen die nu actief zijn |

Kies het commando dat je vraag beantwoordt. Wil je bewijzen dat de gatewayrol wisselde, dan neem je `show standby` voor en na.

### Een eerlijk verslag

Houd drie dingen apart:

| Onderdeel | Vraag | Voorbeeld |
| --- | --- | --- |
| **verwachting** | wat hoort te gebeuren? | uplink B neemt over |
| **observatie** | wat zag of mat je? | drie pings verloren, poort G0/2 ging doorsturen |
| **verklaring** | welk mechanisme zit erachter? | STP activeerde het reservepad |

Een observatie is een feit, een verklaring is je interpretatie. Schrijf ook op wat de test **niet** bewijst: een uitgetrokken uplink zegt niets over het uitvallen van de hele core (de centrale switch).

### Niet zomaar live

Sommige tests raken iedereen: de core switch herstarten of de AAA-server (de centrale aanmeldserver, zie onderdeel 7) uitzetten. Doe dat in een labo, of gepland en goedgekeurd in een onderhoudsvenster (zie onderdeel 4), nooit op een willekeurig moment of tijdens de piek.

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

Een **onderhoudsvenster** is een vooraf afgesproken periode waarin je wijzigingen mag doen en waarin beperkte hinder aanvaard is, bijvoorbeeld zondag van 6 tot 8 uur. Gebruikers zijn verwittigd en er is tijd om te herstellen. Leg vast: doel, **scope** (welke toestellen en VLAN's je raakt), impact, controle vooraf, back-up, rollback, communicatie en testen.

Kan je niet wachten (een ernstig lek, een grote storing), dan is het een **noodwijziging**: je beslist sneller en test minder breed, maar documenteert achteraf alsnog. Een **go/no-go**-moment is een vooraf gekozen punt waarop je beslist om door te gaan of terug te keren.

### Back-up

Een configuratieback-up is een kopie van de instellingen van een toestel. Een Cisco-toestel kent er twee: de **running-config** (in het werkgeheugen, nu actief) en de **startup-config** (bewaard, wordt bij het opstarten geladen). Wat je intikt, komt meteen in de running-config, maar is na een herstart weg als je het niet opslaat.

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

Een kopie **op het toestel zelf** is niet genoeg: gaat het toestel kapot, dan ben je ze mee kwijt. Een goede back-upstrategie doet vijf dingen:

```mermaid
flowchart LR
    A[Verzamelen] --> B[Beschermen] --> C[Versie geven] --> D[Herstellen] --> E[Bewijzen]
```

- **Extern bewaren**, met datum, toestelnaam, model, softwareversie en reden.
- **Beschermen** met versleuteling en beperkte rechten: een configuratie verklapt adressen, filterregels, namen van servers en soms herbruikbare sleutels. Voor een aanvaller is dat een plattegrond van je netwerk.
- **Bewijzen** met een **restore-test**: zet de back-up terug op een labotoestel en controleer interfaces, VLAN's, routing, regels en beheer. Een back-up die nooit is teruggezet, is een aanname: ze kan onvolledig zijn of niet op dit model passen. Meer kopieën of een nette bestandsnaam lossen dat niet op.

Neem een nieuwe back-up voor en na een wijziging, na noodherstel en periodiek automatisch.

### Rollback en roll forward

**Rollback** is terugkeren naar een bekende werkende toestand. **Roll forward** is de fout verder herstellen tot een nieuwe werkende toestand. Rollback is meer dan je commando's omgekeerd intikken: je bereidt voor welke configuratie je op welk toestel terugzet, en wie dat beslist.

| Situatie | Keuze |
| --- | --- |
| kleine, duidelijke fout | roll forward mag |
| meerdere onverwachte klachten | rollback |
| beheer dreigt weg te vallen | meteen rollback via het noodpad |
| venster loopt af | rollback |

Leg het **rollbackcriterium** vooraf vast: de meetbare voorwaarde waarbij je stopt met proberen, bijvoorbeeld "IT raakt niet meer op de switches" of "de magazijnserver is om 7.30 uur niet bereikbaar". Zo is er geen discussie midden in de storing.

### Jezelf buitensluiten

Wijzig je op afstand een beheer-**ACL** (*Access Control List*, een lijst die verkeer toelaat of weigert), een trunk of de aanmeldinstellingen, dan kan een fout precies de verbinding verbreken waarmee je werkt. Voorzie daarom een **noodpad**, meestal de **console**: een kabel rechtstreeks in het toestel, die niet van het netwerk afhangt.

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

**Disaster recovery** is opnieuw opbouwen na een ernstig incident: brand, waterschade, ransomware (malware die je gegevens gijzelt), defecte kernapparatuur of een zware configuratiefout. Je moet vooraf weten hoe snel dat moet gaan en hoeveel je mag kwijtraken. Daarvoor dienen twee doelen.

![RPO kijkt terug naar de laatste back-up, RTO kijkt vooruit naar het herstel](assets/rto-rpo.svg)

| Begrip | Vraag | Kijkt |
| --- | --- | --- |
| **RTO** (*Recovery Time Objective*) | hoe lang mag herstel duren? | vooruit, vanaf de storing |
| **RPO** (*Recovery Point Objective*) | hoeveel gegevens of wijzigingen mag je verliezen? | terug, naar het laatste herstelpunt |

Rekenvoorbeeld: orderverwerking heeft een RTO van 1 uur en een RPO van 15 minuten. De server valt uit om 14.00 uur. Ten laatste om 15.00 uur moet ze weer werken (RTO). Je mag hoogstens de orders van na 13.45 uur kwijt zijn (RPO), dus moet er minstens om de 15 minuten een back-up zijn. Een RPO van 15 minuten zegt niets over hoe snel je herstelt en ook niet hoe vaak er een storing is.

| Dienst | RTO | RPO |
| --- | --- | --- |
| orderverwerking | 1 uur | 15 minuten |
| netwerkbeheer | 30 minuten | laatste goedgekeurde configuratie |
| gastwifi | 1 werkdag | 1 dag |

De waarden komen uit de **impact voor het bedrijf**, niet uit de snelheid van een switch: wat kost het als deze dienst wegvalt? Gastwifi krijgt de soepelste eis, want bijna niemand is erdoor geblokkeerd. Netwerkbeheer krijgt een strenge eis, want zonder beheer herstel je de rest niet.

Bij netwerktoestellen gaat het RPO over **configuratiewijzigingen**. Daarom neem je na elke geslaagde wijziging meteen een nieuwe back-up: valt het toestel daarna uit, dan ben je die wijziging niet kwijt. Zo blijft het werkelijke verlies klein. De oude back-up verdwijnt daarbij niet en je hersteltijd wordt er niet langer van.

### Haalbaarheid

Een doel moet waar te maken zijn. Dertig minuten RTO voor de core, zonder reservetoestel (levering pas morgen) en met een back-up van drie maanden oud, is geen plan: een getal op papier versnelt niets. Toets elk doel aan vier dingen:

| Nodig | Vraag |
| --- | --- |
| **mensen** | is er iemand met de juiste kennis en rechten beschikbaar? |
| **materiaal** | ligt er vervanging klaar of is er een alternatief pad? |
| **informatie** | heb je recente configuraties, schema's en softwareversies? |
| **toegang** | raak je bij het toestel, via console of ter plaatse? |

Daarbovenop komt oefening: pas dan weet je of de procedure binnen de tijd past.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="rto-rpo" />

### Hoe ernstig is het?

| Niveau | Voorbeeld | Aanpak |
| --- | --- | --- |
| incident | een poort staat in het foute VLAN | gewoon troubleshooten |
| outage | een afdeling heeft geen netwerk | herstelprocedure en communicatie |
| major outage | meerdere kritieke diensten plat | prioriteiten stellen en escaleren |
| disaster | locatie, core of veel systemen zwaar getroffen | disaster-recoveryplan |

Een traag wifi-signaal of een fout ingestelde poort is dus geen disaster.

### Herstelvolgorde

Herstel eerst waar andere herstelacties van afhangen.

```mermaid
flowchart LR
    A[Beheer en core] --> B[Routing en gateway] --> C[Servers en toepassingen] --> D[Internet en DMZ] --> E[Gasten en minder kritiek]
```

De **DMZ** (*demilitarized zone*) is het aparte netwerkdeel voor diensten die van buitenaf bereikbaar zijn. De volgorde kan per bedrijf verschillen, maar de printer in de vergaderzaal en de gastwifi komen achteraan.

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

Wie een netwerktoestel beheert, kan de regels van het hele netwerk veranderen: VLAN's verwijderen, filters openzetten, logging uitzetten, toestellen herstarten. Beheerverkeer verdient dus meer bescherming dan gewoon gebruikersverkeer.

### Drie planes

Je kan de taken van een toestel in drie vlakken (*planes*) verdelen:

| Plane | Doet | Voorbeeld |
| --- | --- | --- |
| **data plane** | gebruikersverkeer doorsturen | frames en pakketten |
| **control plane** | beslissen welk pad het verkeer neemt | STP (lussen vermijden), OSPF (routeringsprotocol waarmee routers routes uitwisselen) |
| **management plane** | het toestel beheren en bewaken | SSH, SNMP, syslog |

**SSH** (*Secure Shell*) is versleuteld inloggen op de opdrachtregel, **SNMP** (*Simple Network Management Protocol*) dient om toestellen te bewaken en **syslog** om logberichten te versturen. Het onderscheid helpt bij storingen: een switch kan perfect doorsturen terwijl SSH niet werkt. Dan faalt alleen de management plane.

### Management VLAN en managementzone

Een **management VLAN** is een apart subnet waarin de beheeradressen van de toestellen zitten: dat is techniek. Een **managementzone** is het beleid eromheen: wie mag erbij, vanwaar, met welk protocol. Is VLAN 99 via routing vanaf elk VLAN bereikbaar, dan beschermt het niets.

| Bron | Mag beheren? |
| --- | --- |
| IT-zone of jump server (een aparte tussenserver voor beheer) | ja, gecontroleerd |
| Staff, IoT (slimme toestellen), DMZ, internet | nee |
| Guests | nooit: onbekende toestellen van onbekenden |

### In-band en out-of-band

| | In-band | Out-of-band (**OOB**) |
| --- | --- | --- |
| pad | via het gewone productienetwerk | apart pad (console, eigen beheernetwerk) |
| voordeel | goedkoop en eenvoudig | werkt ook als het netwerk stuk is |
| nadeel | valt mee uit | extra kosten, moet zelf ook beveiligd worden |

Een management VLAN is meestal nog **in-band**: het loopt over dezelfde switches en kabels.

### SSH in plaats van Telnet

**Telnet** stuurt alles onversleuteld: wie meeluistert, leest je wachtwoord gewoon mee. Hetzelfde geldt voor andere oude protocollen.

| Onveilig | Veilig | Waarvoor |
| --- | --- | --- |
| Telnet | SSH | opdrachtregel |
| HTTP | HTTPS | webbeheer |
| TFTP, FTP | SCP, SFTP | bestanden kopiëren |
| SNMPv1/v2c | SNMPv3 | monitoring |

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
| `ip access-list standard BEHEER` | maakt een lijst met de naam BEHEER die op bronadres filtert |
| `permit host 172.16.30.10` | alleen de jump server staat erop; al de rest is geweigerd |
| `line vty 0 15` | gaat naar alle virtuele terminals (beheer op afstand); sla je er over, dan blijven die onbeschermd |
| `access-class BEHEER in` | alleen adressen uit de lijst mogen een sessie naar het toestel openen |
| `transport input ssh` | op die lijnen wordt alleen SSH aanvaard, Telnet wordt geweigerd |

`access-class` filtert dus niet al het verkeer door de switch, alleen wie een beheersessie mag beginnen.

### Versleutelen is niet genoeg

SSH beschermt de inhoud van de sessie, niet wie ze mag proberen te openen. Staat SSH open voor elk VLAN, dan kan een besmette pc wachtwoorden blijven raden. Beperk daarom ook **bron, identiteit, rechten** en houd **logs** bij.

Controleer ook de **host key**: de digitale vingerafdruk waarmee een SSH-server bewijst wie hij is. Je client onthoudt ze. Verandert ze onverwacht, dan is het toestel misschien vervangen, maar je kan ook met een verkeerd toestel of een aanvaller tussenin praten.

Een goed beheerbeleid noemt **bron, doel, protocol en identiteit**, en daarnaast geldigheidsduur, noodgedrag en bewijs.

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

**AAA** (uitgesproken "triple A") is een model voor gecontroleerde toegang met drie vragen:

| Letter | Vraag | Voorbeeld |
| --- | --- | --- |
| **Authentication** (authenticatie) | wie ben je? | naam en wachtwoord, eventueel een tweede factor |
| **Authorization** (autorisatie) | wat mag je? | alleen status bekijken, of ook configureren |
| **Accounting** (verslaglegging) | wat heb je gedaan? | tijdstip van aanmelden en uitgevoerde commando's |

De volgorde is logisch: eerst de identiteit, dan de rechten, en alles wordt genoteerd.

Met **lokale accounts** staan gebruikers op elk toestel apart. Met 40 switches en 5 beheerders zijn dat 200 accounts om bij te houden; vertrekt iemand, dan moet je overal langs. Met een centrale **AAA-server** beheer je een account op een plaats. Het toestel vraagt bij elke aanmelding aan die server wat het moet doen.

| | RADIUS | TACACS+ |
| --- | --- | --- |
| voluit | *Remote Authentication Dial-In User Service* | *Terminal Access Controller Access-Control System Plus* |
| vooral voor | wifi, VPN, netwerktoegang | beheer van netwerktoestellen |
| transport | UDP 1812 en 1813 | TCP 49 |
| sterkte | breed ondersteund | rechten per commando |

TCP en UDP zijn de twee gewone transportprotocollen; het **poortnummer** zegt voor welke dienst een pakket bedoeld is.

> [!NOTE]
> **Extra** (niet uit de cursus): ter vergelijking, UDP 53 is DNS en TCP 23 is Telnet. DHCP (adressen uitdelen) en OSPF (routes uitwisselen) zijn geen protocollen om aan te melden.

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
| `aaa authentication login default group tacacs+ local` | vraag eerst de server; alleen als die **niet antwoordt**, gelden de lokale accounts |

> [!NOTE]
> **Extra** (niet uit de cursus): de gedeelde sleutel tussen toestel en server is hier weggelaten. Zet nooit echte sleutels in je documentatie.

### Deny is geen timeout

Een **deny** is een antwoord: "nee". Een **timeout** betekent dat er geen antwoord komt. Dat verschil is essentieel.

| Antwoord van de server | Gevolg |
| --- | --- |
| toegelaten | aanmelden met de centrale rechten |
| geweigerd | weigeren, **niet** lokaal proberen |
| geen antwoord | beperkte noodtoegang volgens afspraak (*fallback*) |

Zou een weigering ook naar de lokale accounts leiden, dan raakt een geschorste medewerker alsnog binnen.

Het noodaccount voor echte uitval heet een **break-glass**-account (zoals het glas van een brandmelder). Het is geen dagelijks of gedeeld werkaccount: het heeft een eigenaar, wordt veilig bewaard, geeft een alarm bij gebruik en krijgt daarna een nieuw wachtwoord. Voorzie ook een tweede AAA-server, anders is de server zelf een SPOF.

### Rollen

Bij **RBAC** (*Role-Based Access Control*) krijgt iemand rechten via een rol en niet persoon per persoon. Zo pas je **least privilege** toe: niet meer rechten dan voor de taak nodig zijn.

| Rol | Mag | Mag niet |
| --- | --- | --- |
| helpdesk | status bekijken | routing wijzigen |
| netwerkbeheerder | configureren | buiten de procedure werken |
| auditor (controleur) | logs en configuraties lezen | wijzigen |

**Scheiding van taken**: wie een wijziging aanvraagt, keurt ze niet zelf goed. Zo moet een tweede paar ogen een fout of misbruik kunnen tegenhouden. Tijdelijke rechten vervallen vanzelf.

Beheerders gebruiken een **persoonlijk beheeraccount**, los van hun dagelijkse account (dat wordt via mail en web meer aangevallen). Delen ze een account, dan toont de log wel dat "admin" iets deed, maar niet wie, en is accounting waardeloos. Technisch kan delen wel, ook over SSH; daarom moet het beleid het verbieden.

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

Een **jump server** is de ene server van waaruit beheerders verder mogen naar de netwerktoestellen. Je meldt eerst daar aan en springt dan door. De toestellen aanvaarden alleen beheersessies van dat ene adres. Dat geeft vier voordelen: minder beheerpaden en dus minder blootstelling, logging op een plek, extra controles zoals **MFA** (*Multi-Factor Authentication*: een tweede bewijs naast je wachtwoord, bijvoorbeeld een code op je telefoon) en eenvoudigere firewallregels.

De keerzijde: de jump server wordt zelf een kritiek doelwit. Wie hem overneemt, heeft een pad naar alle toestellen, en valt hij uit, dan is beheer lastig. **Hard** hem daarom (alles uitschakelen wat niet nodig is en up-to-date houden), bewaak hem en voorzie een noodpad.

Een **privileged access workstation** (PAW) is iets anders: een aparte beheerlaptop zonder mail, vrij surfen of andere software. De jump server beschermt het doorgangspunt, de PAW het toestel waarop de beheerder typt.

Zien de netwerktoestellen alleen de identiteit van de jump server, dan staat in elke log dezelfde naam en weet je niet **wie** iets deed. Het spoor (de **audittrail**) is dan onvolledig: geef de persoonlijke identiteit door of zorg dat de logs van jump server en toestel aan elkaar te koppelen zijn.

### Logging

Een **log** is een lijst van gebeurtenissen met tijdstip. Je hebt hem nodig om storingen uit te zoeken en te bewijzen wat er gebeurde.

```text
ntp server 172.16.40.6
service timestamps log datetime msec
logging host 172.16.40.7
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `ntp server 172.16.40.6` | haalt de juiste tijd op bij een tijdserver via **NTP** (*Network Time Protocol*) |
| `service timestamps log datetime msec` | zet datum en tijd tot op de milliseconde bij elk logbericht |
| `logging host 172.16.40.7` | stuurt de logberichten ook naar een centrale logserver |

Waarom de juiste tijd? Stel: de switch logt "poort down" om 9.58 uur en de AAA-server een login om 10.12 uur. Loopt de klok van de switch een kwartier achter, dan gebeurde de storing net na de login en niet ervoor. Met gelijke klokken kan je een **tijdlijn** maken.

Waarom centraal? Logs die alleen op het toestel staan, verdwijnen bij een defect of herstart, en een aanvaller met beheerrechten kan ze wissen. Een kopie buiten het toestel blijft bestaan.

Een bruikbare beheerlog zegt **wie, vanwaar, op welk toestel, wanneer, wat** en of het gepland was. Wachtwoorden horen er nooit in. Loggen alleen is ook niet genoeg: als niemand kijkt en er geen alarmen zijn, ontdek je niets.

### Bewijzen dat iemand niet kan beheren

Een beleid bewijs je met een test die moet **mislukken**. Probeer vanaf een Staff-pc een SSH-sessie naar een switch en toon daarna de **deny-log** (het logregeltje van de geweigerde poging) van de ACL of firewall. De mislukte poging toont wat de client merkt, de log toont dat het de regel was en niet toevallig een toestel dat uit stond. Een ping naar internet of een foto bewijst hier niets.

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
<summary>Wanneer helpen logs je niet om een probleem te ontdekken?</summary>

- [ ] Als ze centraal bewaard worden
- [ ] Als elk bericht de juiste tijd heeft
- [x] Als niemand ze bekijkt en er geen alarm is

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

**Change management** (wijzigingsbeheer) is de vaste werkwijze waarmee wijzigingen gecontroleerd gebeuren. Het moet niet bureaucratisch zijn; het doel is dat niemand zomaar wat probeert op apparatuur waar iedereen van afhangt.

```mermaid
flowchart LR
    A[Aanvragen] --> B[Beoordelen] --> C[Voorbereiden] --> D[Uitvoeren] --> E[Valideren] --> F[Afsluiten]
```

| Fase | Wat lever je op? |
| --- | --- |
| aanvragen | reden, eigenaar en gewenste uitkomst |
| beoordelen | impact, afhankelijkheden en risico |
| voorbereiden | commando's, baseline, back-up, testplan, rollback, communicatie |
| uitvoeren | de wijziging, binnen de afgesproken scope |
| valideren | de geslaagde en mislukte testen |
| afsluiten | werkelijke uitkomst, afwijkingen en de nieuwe baseline |

### Beoordeel op impact

Het aantal regels zegt niets. Een enkele regel die een VLAN van een trunk haalt, kan de servers voor het hele bedrijf onbereikbaar maken.

| Kleine wijziging | Mogelijk gevolg |
| --- | --- |
| VLAN uit een trunk halen | een hele zone verdwijnt |
| ACL-regel hoger zetten | verkeer wordt onverwacht geblokkeerd of toegelaten |
| default route (de weg voor al het onbekende verkeer) wijzigen | internet valt weg |

Op een core switch is **trial-and-error** (proberen tot het werkt) daarom gevaarlijk: de impact is groot en je hebt geen uitgewerkte weg terug.

### Voor en na hetzelfde testen

Leg **voor** de wijziging de status vast, neem een back-up en controleer wat bereikbaar is. Dat is je vergelijkingspunt. Voer daarna **dezelfde** testen opnieuw uit: wat moet werken, wat geweigerd moet worden, het beheerpad, de protocoltoestand (bijvoorbeeld wie HSRP-active is) en de logs. Werkte de printer al niet voor je begon, dan weet je nu dat jouw wijziging daar niet de oorzaak van is.

Voorbeeld voor een nieuwe beheer-ACL:

| Test | Voor | Na |
| --- | --- | --- |
| IT naar switch via SSH | werkt | werkt nog |
| Staff naar switch via SSH | werkt (fout) | geweigerd |
| Staff naar intranet | werkt | werkt nog |

### De change-notitie

Noteer kort: **wat** er veranderde, **waarom**, **wie** het deed, **wanneer**, op welke toestellen, het testresultaat en of rollback nodig was. Wachtwoorden en sleutels horen er niet in. Iemand moet ze over een half jaar nog begrijpen.

### Configuratiedrift en baseline

**Configuratiedrift** is het langzaam uit elkaar groeien van de echte configuratie en de goedgekeurde versie. Typische oorzaken: een noodregel die "even" werd toegevoegd en nooit verwijderd of gedocumenteerd, een snelle handmatige aanpassing, een wijziging die maar op een van twee switches gebeurde of een oude back-up die werd teruggezet. Zo wordt je beveiliging ongemerkt ruimer en klopt de documentatie niet meer.

De **baseline** bij wijzigingsbeheer is de laatste **geteste en goedgekeurde** toestand. De actuele running-config is niet vanzelf juist: er kan een fout of vergeten regel in staan. Vergelijk ze daarom periodiek en verklaar elk betekenisvol verschil. Sluit je een wijziging af, dan wordt de geteste nieuwe toestand de baseline.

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
| SSH | Secure Shell | versleuteld beheer op afstand |
| STP | Spanning Tree Protocol | voorkomt lussen in een geswitcht netwerk |
| HSRP | Hot Standby Router Protocol | twee routers delen een virtuele gateway |
| OSPF | Open Shortest Path First | routeringsprotocol |
| VLAN | Virtual LAN | gescheiden netwerk op dezelfde switches |
| ACL | Access Control List | regels die verkeer toelaten of weigeren |
| NAT | Network Address Translation | adresvertaling |
| NTP | Network Time Protocol | tijd gelijkzetten |
| MFA | Multi-Factor Authentication | aanmelden met een tweede bewijs |
| PAW | Privileged Access Workstation | aparte beheerlaptop |
| DMZ | Demilitarized Zone | zone voor diensten die van buiten bereikbaar zijn |

## Kort overzicht

- Meet beschikbaarheid aan de dienst, niet aan een toestel.
- Redundantie telt alleen buiten hetzelfde foutdomein, en na een test.
- Geen wijziging zonder back-up, testplan en rollback.
- RTO en RPO volgen uit de bedrijfsimpact.
- Beperk wie vanwaar beheert, met SSH, AAA en rollen.
- Weiger blijft weigeren; noodtoegang is alleen voor echte uitval.
- Stuur logs met juiste tijd naar een centrale plek.
