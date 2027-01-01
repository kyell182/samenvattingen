# Les 5: VPN-concepten

Deze les legt uit hoe je mensen en netwerken van buiten veilig toegang geeft. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 5 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch5). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 5](../samenvattingen/Hoofdstuk%205%20-%20VPN-concepten%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- uitleggen wat een VPN oplost en wat niet;
- encryptie, authenticatie, integriteit en autorisatie onderscheiden;
- remote-access en site-to-site vergelijken;
- full en split tunnel kiezen;
- routering, DNS en overlappende subnetten controleren;
- Tailscale, exit nodes en subnet routers uitleggen;
- een VPN-beleid opstellen en testen.

## De route door deze les

```mermaid
flowchart TD
    A[1. Waarom een VPN] --> B[2. De tunnel] --> C[3. Twee soorten VPN] --> D[4. Full of split] --> E[5. Adressen en routes]
    E --> F[6. Beleid en DNS] --> G[7. Tailscale] --> H[8. Exit node en subnet router] --> I[9. Testen en beheren]
```

## 1. Waarom een VPN?

De interne systemen van Vandaele Logistiek hebben **private IP-adressen** (adressen die alleen binnen een eigen netwerk gebruikt worden, zoals `172.16.40.10`) en staan achter een **firewall** (een toestel of programma dat verkeer toelaat of weigert). Dat is bewust: van op het internet raakt niemand erbij. Toch wil een planner van thuis het intranet gebruiken en moet IT 's nachts kunnen ingrijpen.

Een **VPN** (*Virtual Private Network*) maakt een afgeschermd pad over een netwerk dat je niet beheert, meestal het internet. *Private* betekent hier dat het pad **logisch** afgeschermd is: je gebruikt wel het gewone internet, maar anderen kunnen niet in het pad meelezen of meedoen. Het betekent niet dat elk verbonden toestel ook te vertrouwen is; dat beslis je apart.

### Wat vermijd je ermee?

Zonder VPN is de verleiding groot om diensten gewoon open te zetten met **port forwarding**: de router stuurt verkeer op een publiek adres en poortnummer door naar een intern toestel. Dan kan de hele wereld die dienst aanspreken. **RDP** (*Remote Desktop Protocol*, het scherm van een pc overnemen) en SSH (beheer via de opdrachtregel) worden zo voortdurend automatisch gescand en bestookt met wachtwoordpogingen. RDP werkt dus perfect over internet, en net dat is het risico.

| Slechte oplossing | Probleem | Beter |
| --- | --- | --- |
| elke dienst met port forwarding publiceren | elke dienst is aanvalbaar | VPN of applicatieproxy |
| RDP of SSH open op het internet | wordt constant aangevallen | VPN naar een jump server |
| een gedeeld VPN-account | niemand weet wie het was | persoonlijke accounts met MFA |
| tijdelijke toegang niet noteren | ze blijft ongemerkt bestaan | eigenaar en einddatum |

**MFA** (*Multi-Factor Authentication*) is aanmelden met een tweede bewijs naast het wachtwoord. Tijdelijke toegang, bijvoorbeeld voor een consultant, werkt technisch ook zonder einddatum. Juist daarom vergeet men ze: leg vast wie ervoor verantwoordelijk is en wanneer ze stopt.

### Niet iedereen heeft het netwerk nodig

| Behoefte | Oplossing |
| --- | --- |
| een webtoepassing | reverse proxy of *application proxy* |
| meerdere protocollen | remote-access-VPN |
| twee vestigingen koppelen | site-to-site-VPN |
| beheer | VPN naar een jump server |

Een **applicatieproxy** (of reverse proxy) is een tussenstation dat een webtoepassing namens de server aanbiedt: de gebruiker bereikt alleen die toepassing, niet het netwerk erachter. Een **remote-access-VPN** verbindt een los toestel met het bedrijf. Een **site-to-site-VPN** verbindt twee hele netwerken, zoals een vestiging en het hoofdkantoor. Een **jump server** is een aparte tussenserver van waaruit beheer gebeurt: de beheerinterfaces (de adressen waarop je switches en routers instelt) hoeven dan niet bereikbaar te zijn voor de gewone VPN-gebruikers.

```mermaid
flowchart TD
    A{Wat moet de gebruiker kunnen?} -->|een webtoepassing| B[Applicatieproxy]
    A -->|meerdere diensten| C[Remote-access-VPN]
    A -->|twee netwerken koppelen| D[Site-to-site-VPN]
    A -->|toestellen beheren| E[VPN naar jump server]
```

Vraag dus niet eerst "welke VPN installeren we?" of "welk poortnummer is vrij?", maar "welke communicatie moet kunnen?". De techniek volgt uit de behoefte.

Een VPN maakt de dienst erachter niet veilig: ze bepaalt alleen **hoe** je erbij komt. Een fileserver zonder updates blijft kwetsbaar, ook via een versleutelde tunnel: een besmette laptop kan hem langs dat pad gewoon aanvallen.

### Test jezelf

<details>
<summary>Wat doet een VPN?</summary>

- [ ] Een lus op laag 2 voorkomen
- [x] Een afgeschermd pad maken over een netwerk dat je niet beheert
- [ ] Alle interne servers publiek maken

Meestal is dat netwerk het internet.

</details>

<details>
<summary>Waarom publiceer je RDP niet rechtstreeks op het internet?</summary>

- [ ] Het kost te veel kabels
- [x] Het wordt voortdurend gescand en aangevallen
- [ ] RDP werkt niet over IP

Een VPN naar een jump server is veiliger.

</details>

<details>
<summary>Wat is het nadeel van een gedeeld VPN-account?</summary>

- [ ] Het is te traag
- [ ] Er kan maar een poort open
- [x] Acties zijn niet aan een persoon te koppelen

Geef iedereen een eigen identiteit.

</details>

<details>
<summary>Wat past bij een gebruiker die alleen een webtoepassing nodig heeft?</summary>

- [ ] Toegang tot het hele subnet
- [x] Een applicatieproxy
- [ ] Een site-to-site-VPN

Zo krijgt hij de toepassing, niet het netwerk.

</details>

<details>
<summary>Maakt een VPN een verouderde fileserver veilig?</summary>

- [ ] Ja, door de encryptie
- [x] Nee, de kwetsbaarheid blijft
- [ ] Alleen met split tunnel

De VPN beperkt alleen hoe je erbij komt.

</details>

<details>
<summary>Welke vraag stel je eerst?</summary>

- [ ] Welk product is populair
- [ ] Welk poortnummer is vrij
- [x] Welke communicatie moet mogelijk zijn

De techniek volgt uit de behoefte.

</details>

<details>
<summary>Wat betekent private in VPN?</summary>

- [x] Het pad is logisch afgeschermd
- [ ] Het gebruikt geen internet
- [ ] Elk verbonden toestel is vertrouwd

Vertrouwen ken je apart toe.

</details>

<details>
<summary>Welke koppeling past bij een vestiging en het hoofdkantoor?</summary>

- [ ] Clientless portaal
- [ ] Een gedeeld wachtwoord
- [x] Site-to-site-VPN

Twee netwerken worden verbonden.

</details>

<details>
<summary>Waarom krijgt tijdelijke toegang een einddatum?</summary>

- [ ] Omdat DNS dat vraagt
- [ ] Anders werkt de tunnel niet
- [x] Anders blijft ze ongemerkt bestaan

Eigenaar en einddatum horen erbij.

</details>

<details>
<summary>Waarheen verbindt een beheerder bij voorkeur via de VPN?</summary>

- [ ] Elke switch rechtstreeks
- [ ] Het gastnetwerk
- [x] Een jump server

Beheerinterfaces blijven zo uit de gewone VPN-zone.

</details>

## 2. De tunnel

Het internet bestaat uit routers, providers en wifi-netwerken die jij niet beheert. Het vervoert je pakketten, maar garandeert niet dat niemand ze leest of aanpast. De VPN moet die zekerheden zelf toevoegen, en doet dat in een **tunnel**: een logisch pad tussen twee **eindpunten** (de toestellen die inpakken en uitpakken, ook *peers* genoemd).

![Een VPN-tunnel van een laptop thuis naar de gateway van het bedrijf](assets/vpn-tunnel.svg)

**Encapsulatie** betekent dat het oorspronkelijke pakket in een nieuw pakket wordt gestopt, als een brief in een tweede envelop. Binnenin staan de interne adressen en de gegevens, versleuteld. Buitenop staan de publieke adressen waarmee het internet het pakket kan afleveren. Het andere eindpunt controleert het, haalt de buitenste envelop weg en stuurt het originele pakket verder.

<StappenSpeler reeks="vpn-pakket" />

| De tunnel beschermt | De tunnel beschermt niet |
| --- | --- |
| de inhoud tussen de twee eindpunten | hoeveel verkeer er is en wanneer |
| | verkeer dat niet door de VPN gaat |
| | het stuk **na** het eindpunt |
| | wat iemand in de toepassing mag |

Een meeluisteraar ziet dus niet welk bestand je opent, maar wel dat je om 2 uur 's nachts veel gegevens verstuurt naar het bedrijf. En na de **gateway** (het VPN-toestel aan de rand van het bedrijf) reist het pakket als gewoon verkeer over het LAN: daar beschermt de tunnel niets meer, tenzij de toepassing zelf versleutelt (zoals HTTPS).

### Vier zekerheden

| Begrip | Vraag | Zonder |
| --- | --- | --- |
| **encryptie** (versleuteling) | kan iemand meelezen? | verkeer is leesbaar |
| **integriteit** | is er iets gewijzigd? | ongemerkt manipuleren |
| **authenticatie** | met wie praat ik, wie ben jij? | een valse gateway of gebruiker |
| **autorisatie** | wat mag je? | een geldige login mag te veel |

- **Encryptie** zorgt voor vertrouwelijkheid: zonder de sleutel is de inhoud onleesbaar. Routing bepaalt alleen de weg en een VLAN-nummer scheidt alleen netwerken op een switch.
- **Integriteit**: met een cryptografische controlewaarde merkt de ontvanger elke wijziging. Dat zegt niets over de bedoeling: een beheerder kan via een perfecte tunnel de verkeerde regel wijzigen.
- **Authenticatie** geldt in twee richtingen. Het **eindpunt** bewijst met een sleutel of certificaat dat het echt de bedrijfsgateway is; anders verstuur je netjes versleuteld alles naar een aanvaller. De **gebruiker** bewijst wie hij is. Instellingen voor namen, zoals split DNS (onderdeel 6), bewijzen niets over wie aan de andere kant zit.
- **Autorisatie** komt na authenticatie: weten wie iemand is, beslist nog niet wat hij mag.

### Verbonden is niet vertrouwd

Een geslaagde verbinding toont dat iemand aangemeld is en dat er een beveiligd pad bestaat. Ze toont niet dat de laptop vrij is van malware (kwaadaardige software gebruikt de tunnel gewoon mee), dat de persoon nog in dienst is (als het account niet werd uitgezet) of dat hij alles nodig heeft wat hij kan bereiken.

### Gebruiker en toestel

Er zijn twee identiteiten. De **gebruikersidentiteit** zegt "dit is Sam". De **device-identiteit** (toestelidentiteit) zegt "dit is de beheerde laptop van Sam". Sam op een onbekende privé-pc blijft een risico: je weet niet of die bijgewerkt of besmet is.

**MFA** zorgt dat een gestolen wachtwoord alleen niet volstaat: de aanvaller mist de tweede factor. Ze helpt niet tegen malware op een toestel dat al aangemeld is, niet tegen een vergeten account en niet tegen netwerkproblemen zoals dubbele adresreeksen.

### Test jezelf

<details>
<summary>Wat is encapsulatie?</summary>

- [ ] Een pakket weggooien
- [ ] Een wachtwoord opslaan
- [x] Het oorspronkelijke pakket in een nieuw pakket verpakken

Zo kan het over het transportnetwerk.

</details>

<details>
<summary>Wat zorgt voor vertrouwelijkheid?</summary>

- [x] Encryptie
- [ ] Routing
- [ ] Een VLAN-nummer

Tussenpartijen kunnen de inhoud niet lezen.

</details>

<details>
<summary>Wat toont integriteit aan?</summary>

- [ ] Dat de gebruiker goede bedoelingen heeft
- [ ] Dat de route de kortste is
- [x] Dat een pakket onderweg niet gewijzigd is

Het zegt niets over de handeling zelf.

</details>

<details>
<summary>Wat doet autorisatie?</summary>

- [ ] Bewijzen wie iemand is
- [ ] De inhoud versleutelen
- [x] Bepalen wat een identiteit mag

Een geldige login mag niet alles geven.

</details>

<details>
<summary>Wat blijft zichtbaar ondanks de tunnel?</summary>

- [x] Hoeveel verkeer er is en wanneer
- [ ] De interne bestanden
- [ ] De inhoud van de pakketten

Verkeerspatronen kan men observeren.

</details>

<details>
<summary>Is verkeer na de gateway nog door de VPN beschermd?</summary>

- [ ] Ja, tot in de toepassing
- [ ] Alleen op wifi
- [x] Niet vanzelf

De tunnel stopt aan het eindpunt.

</details>

<details>
<summary>Wat bewijst een VPN-verbinding niet?</summary>

- [x] Dat het toestel vrij van malware is
- [ ] Dat er een beveiligd pad is
- [ ] Dat er aangemeld werd

Malware kan de tunnel mee gebruiken.

</details>

<details>
<summary>Waartegen helpt MFA vooral?</summary>

- [ ] Een defecte kabel
- [x] Een gestolen wachtwoord alleen is niet genoeg
- [ ] Overlappende subnetten

Er is een tweede factor nodig.

</details>

<details>
<summary>Wat is device-identiteit?</summary>

- [ ] Weten welke mens verbindt
- [ ] Het IP-adres van de router
- [x] Weten welk toestel verbindt

Gebruiker en toestel zijn twee vragen.

</details>

<details>
<summary>Wat beschermt je tegen praten met een valse gateway?</summary>

- [ ] Een langere kabel
- [x] Authenticatie van het eindpunt
- [ ] Split DNS

Versleutelen naar de verkeerde peer helpt niet.

</details>

## 3. Remote-access en site-to-site

Er zijn twee hoofdsoorten VPN. Het verschil zit in **wie de eindpunten zijn**.

```mermaid
flowchart LR
    subgraph Remote-access
    L[Laptop] === G1[Gateway]
    end
    subgraph Site-to-site
    H[Gateway hoofdkantoor] === F[Gateway depot]
    end
```

| | Remote-access | Site-to-site |
| --- | --- | --- |
| eindpunten | een toestel en een gateway of peer | twee gateways |
| identiteit | gebruiker en toestel | gateway en netwerk |
| gebruiker start iets | ja, een VPN-client | nee |
| routes staan op | het toestel van de gebruiker | de routers van beide sites |
| typische fout | te brede toegang | twee sites vertrouwen elkaar volledig |

### Remote-access

Een **remote-access-VPN** geeft een individueel toestel toegang tot bepaalde interne diensten, van thuis of onderweg. Een aanmelding verloopt zo:

1. De gebruiker start de **VPN-client** (het programma op het toestel).
2. Een **identity provider** (**IdP**, de centrale dienst met de gebruikersaccounts) bevestigt wie hij is, vaak met MFA. Kan je met die ene aanmelding meerdere diensten gebruiken, dan heet dat **SSO** (*Single Sign-On*).
3. De client bouwt de tunnel en krijgt de routes naar de interne netwerken.
4. De firewall of policy bepaalt welke bestemmingen en poorten mogen.
5. De **doeldienst** (bijvoorbeeld de boekhoudtoepassing) controleert nog altijd zelf wat die gebruiker daarin mag. De VPN vervangt die rechten niet.

De IdP routeert dus geen pakketten: hij zegt alleen wie iemand is.

### Client-based of clientless

| | Client-based | Clientless |
| --- | --- | --- |
| werking | software op het toestel maakt een netwerkpad | de browser opent een portaal |
| geschikt voor | meerdere protocollen en interne diensten | alleen gepubliceerde webdiensten |
| nadeel | installeren en toestellen beheren | geen algemene netwerktoegang |

Een **portaal** is een webpagina met de toepassingen die jij mag openen. *Clientless* betekent "zonder clientsoftware", niet zonder wachtwoord.

### Remote-access is een nieuwe voordeur

Wat vroeger alleen in het gebouw kon, kan nu van overal. Beslis daarom vooraf:

- wie ze krijgt: **per rol en bedrijfsnood**, niet iedereen en niet wie het eerst vraagt;
- of privétoestellen mogen verbinden (daarop controleert het bedrijf updates en malware niet);
- of MFA verplicht is;
- wanneer de toegang vervalt en wat je logt.

| Groep | Toegang | Extra eis |
| --- | --- | --- |
| personeel | intranet en ticketsysteem | persoonlijk account en MFA |
| financiën | boekhouding | beheerde laptop en MFA |
| IT | jump server | apart beheeraccount, MFA en logging |
| partner | een supporttoepassing | eigenaar en einddatum |

### Site-to-site

Bij een **site-to-site-VPN** houden de routers of firewalls van twee locaties de tunnel in stand. Een pc in het depot stuurt gewoon verkeer naar een adres van het hoofdkantoor; de gateway stuurt het door de tunnel. De gebruiker merkt er niets van en start niets.

Zo'n tunnel maakt alleen een **route** (een weg) mogelijk. Een route is geen recht: wat erover mag, beslist de firewall. De scanners van het depot mogen naar de magazijnserver, niet naar het beheernetwerk. De klassieke fout is "het is ons eigen depot" en alle **VLAN's** (gescheiden netwerken) van beide kanten elkaar laten bereiken. Raakt dan een toestel in het depot besmet, dan kan de malware door naar het hoofdkantoor.

### Test jezelf

<details>
<summary>Wat zijn de eindpunten van een remote-access-VPN?</summary>

- [ ] Twee switches
- [x] Een toestel en een gateway of peer
- [ ] Twee DNS-servers

Een individuele gebruiker verbindt.

</details>

<details>
<summary>Wat zijn de eindpunten van site-to-site?</summary>

- [ ] Twee laptops van gebruikers
- [x] Twee gateways
- [ ] Een browser en een website

Gebruikers starten niets.

</details>

<details>
<summary>Wat is clientless toegang?</summary>

- [ ] Een VPN zonder wachtwoord
- [x] Via de browser een gepubliceerde webdienst bereiken
- [ ] Toegang tot het hele netwerk

Er komt geen algemeen netwerkpad.

</details>

<details>
<summary>Wat heeft een client-based VPN nodig?</summary>

- [x] Software op het toestel
- [ ] Een extra kabel
- [ ] Alleen een browser

Die software bouwt het pad.

</details>

<details>
<summary>Laat een site-to-site-tunnel vanzelf alle VLAN's toe?</summary>

- [x] Nee, de firewall bepaalt wat mag
- [ ] Alleen met MFA
- [ ] Ja, altijd

Route en recht zijn twee dingen.

</details>

<details>
<summary>Wat is een typische fout bij site-to-site?</summary>

- [x] Hele sites vertrouwen elkaar volledig
- [ ] Te weinig browsers
- [ ] Geen VPN-client op de pc's

Beperk ook over de tunnel.

</details>

<details>
<summary>Wat is een typische vraag bij remote access?</summary>

- [x] Mogen privétoestellen verbinden?
- [ ] Hoe dik is de kabel?
- [ ] Welke STP-variant gebruiken we?

De organisatie heeft daar minder controle over.

</details>

<details>
<summary>Wat doet de identity provider?</summary>

- [ ] De pakketten routeren
- [ ] De kabels beheren
- [x] De identiteit van de gebruiker bevestigen

Vaak met MFA.

</details>

<details>
<summary>Wat doet de doeldienst zelf nog?</summary>

- [ ] Niets meer
- [x] Haar eigen autorisatie uitvoeren
- [ ] De tunnel versleutelen

De VPN vervangt de rechten in de toepassing niet.

</details>

<details>
<summary>Hoe ontwerp je remote access?</summary>

- [ ] Volgens wie het eerst vraagt
- [ ] Iedereen alles
- [x] Per rol en bedrijfsnood

Zo blijft het bereik klein.

</details>

## 4. Full tunnel of split tunnel

Een toestel kiest voor elk pakket een weg op basis van zijn **routingtabel** (de lijst met "voor dit netwerk ga je langs daar"). De **default route**, geschreven als `0.0.0.0/0`, vangt alles wat nergens anders past, dus vooral het internet. De vraag bij full of split tunnel is: gaat die default route door de VPN of niet?

![Bij split tunnel gaat internetverkeer lokaal, bij full tunnel loopt alles via het bedrijf](assets/vpn-split-full.svg)

Bij **full tunnel** gaat alles via de VPN, ook gewoon internet. Bij **split tunnel** gaat alleen het verkeer voor geselecteerde bestemmingen (bijvoorbeeld `172.16.40.0/24`) door de tunnel; de rest gebruikt de lokale internetlijn. In beide gevallen is het verkeer in de tunnel versleuteld, en in beide gevallen blijft DNS nodig om namen op te zoeken.

| | Full tunnel | Split tunnel |
| --- | --- | --- |
| internetfiltering | centraal mogelijk | niet door het bedrijf |
| bronadres naar buiten | dat van het bedrijf | dat van je lokale lijn |
| bandbreedte op de VPN | veel | weinig |
| vertraging | omweg | kort |
| uitval van de VPN-uitgang | ook internet kan weg | internet blijft |
| privacy | bedrijf ziet meer | bedrijf ziet minder |

Voorbeeld: een planner belt een halfuur via video terwijl ze op het intranet werkt. Met split tunnel gaat alleen het intranet door de VPN. Met full tunnel reist elk videobeeld eerst naar het bedrijf en dan pas naar buiten: meer vertraging en de internetlijn van het bedrijf wordt zwaarder belast. Verbruikt de video 2 Mbit/s en doen 50 mensen dat tegelijk, dan is dat 100 Mbit/s die eerst binnenkomt en daarna weer buiten moet.

Geen van beide is altijd het veiligst.

| Situatie | Keuze | Waarom |
| --- | --- | --- |
| alleen het intranet gebruiken | split | geen onnodige omweg |
| onbetrouwbare wifi met verplichte filtering | full | alles loopt gefilterd via het bedrijf |
| een externe dienst laat alleen het bedrijfsadres toe | full voor die sessie | het verkeer moet via die uitgang |

Full tunnel geeft meer centrale controle, maar maakt je ook afhankelijker: valt de uitgang weg, dan werkt zelfs gewoon surfen niet meer. En het bedrijf verwerkt dan ook gegevens over je surfgedrag.

### Full tunnel bewijzen

Een groen icoontje zegt alleen dat de VPN aanstaat, niet welke weg je verkeer neemt. Ook een geslaagde ping naar een interne server bewijst niets over het internet: die slaagt bij split tunnel net zo goed. Vraag daarom je **publieke IP-adres** op (het adres waarmee websites je zien) met en zonder VPN. Verandert het naar dat van het bedrijf, dan is het full tunnel.

```text
curl https://ifconfig.me
ip route
```

| Regel | Wat doet het? |
| --- | --- |
| `curl https://ifconfig.me` | haalt een webpagina op die toont met welk publiek adres je naar buiten komt |
| `ip route` | toont de routingtabel van een Linux-toestel: langs welke weg elke bestemming gaat, ook de default route |

> [!NOTE]
> **Extra** (niet uit de cursus): `ifconfig.me` is een voorbeeld van een externe dienst die je publieke adres teruggeeft.

Voorbeeld: zonder VPN antwoordt de dienst `203.0.113.25`, met VPN `198.51.100.7`, het adres van het bedrijf. Dan loopt je internetverkeer door de tunnel. Blijft het `203.0.113.25` terwijl het intranet wel opent, dan heb je split tunnel.

### Test jezelf

<details>
<summary>Wat is full tunnel?</summary>

- [x] Ook internetverkeer gaat via de VPN
- [ ] Alleen intern verkeer gaat via de VPN
- [ ] Er is geen versleuteling

De default route loopt door de tunnel.

</details>

<details>
<summary>Wat is split tunnel?</summary>

- [x] Alleen geselecteerde bestemmingen gaan via de VPN
- [ ] Twee VPN's tegelijk
- [ ] Alles gaat via de VPN

De rest gebruikt de lokale lijn.

</details>

<details>
<summary>Wat is een voordeel van full tunnel?</summary>

- [ ] Lagere vertraging altijd
- [x] Centrale filtering van internetverkeer
- [ ] Minder bandbreedte op de VPN

Alles passeert het bedrijf.

</details>

<details>
<summary>Wat is een voordeel van split tunnel?</summary>

- [ ] Geen DNS nodig
- [ ] Volledige controle over publiek verkeer
- [x] Minder belasting van de VPN-uitgang

Video en websites gaan lokaal.

</details>

<details>
<summary>Hoe bewijs je full tunnel?</summary>

- [ ] Ping een interne server
- [ ] Kijk of het icoon groen is
- [x] Vergelijk je publieke IP met en zonder VPN

Alleen het uitgaande adres toont het pad.

</details>

<details>
<summary>Wat toont een geslaagde ping naar een interne server over full tunnel?</summary>

- [ ] Dat DNS werkt
- [ ] Dat alles door de VPN gaat
- [x] Alleen interne bereikbaarheid, niet dat al het verkeer door de tunnel gaat

Ook bij split tunnel slaagt die ping.

</details>

<details>
<summary>Wat gebeurt er bij full tunnel als de uitgang uitvalt?</summary>

- [ ] Niets
- [x] Ook gewoon internet kan wegvallen
- [ ] Alleen printen stopt

Alles hangt van dat pad af.

</details>

<details>
<summary>Welke keuze past bij alleen het intranet gebruiken?</summary>

- [ ] Full tunnel voor alles
- [x] Split tunnel
- [ ] Geen VPN maar port forwarding

Geen onnodige omweg.

</details>

<details>
<summary>Is full tunnel altijd veiliger?</summary>

- [x] Nee, het hangt af van het doel en de risico's
- [ ] Ja, altijd
- [ ] Nee, het is nooit veilig

Ook privacy en beschikbaarheid tellen.

</details>

<details>
<summary>Wat toont ip route?</summary>

- [x] Langs welke weg bestemmingen gaan
- [ ] De certificaten
- [ ] Wie aangemeld is

Zo zie je waar de default route heen gaat.

</details>

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="split-full-tunnel" />

## 5. Adressen en routes

Een werkende tunnel heeft ook een kloppend **adresplan** en kloppende routes nodig. Eerst de notatie: `192.168.1.0/24` is een **subnet**. De `/24` (de **prefix**lengte) zegt dat de eerste 24 bits het netwerk aanduiden, dus alle adressen van `192.168.1.0` tot `192.168.1.255` horen erbij.

### Overlappende subnetten

Gebruiken twee verschillende netwerken hetzelfde prefix, dan heet dat **subnet overlap**.

```text
thuis:  192.168.1.0/24
werk:   192.168.1.0/24
server: 192.168.1.50 (op het werk)
```

De laptop hangt thuis rechtstreeks aan `192.168.1.0/24`. Voor `192.168.1.50` besluit hij dus: "dat toestel staat hier in huis" en hij stuurt niets door de tunnel. Het pakket blijft op het lokale netwerk en de server antwoordt nooit. Typisch symptoom: het werkt op kantoor of op een ander wifi-netwerk, maar niet thuis. De echte oplossing is een **uniek IP-plan** voor alle bedrijfsnetwerken. Adresvertaling (**NAT**) kan de botsing verbergen, maar maakt fouten zoeken en logs lezen moeilijker.

### Adressen uit een pool

Een klassieke VPN geeft elke client een extra adres uit een **pool** (een gereserveerde reeks). Met een pool per rol herkent de firewall de groep aan het bronadres:

| Pool | Mag |
| --- | --- |
| `10.250.10.0/24` personeel | intranet op poort 443 |
| `10.250.20.0/24` IT | jump server |
| `10.250.30.0/24` partners | een partnertoepassing |

Een pooladres zegt niet **welke persoon** het was: het adres kan morgen aan iemand anders gegeven worden. Daarvoor leg je de firewalllog naast de aanmeldlog, met identiteit en tijdstip.

### De langste prefix wint

Passen meerdere routes op een bestemming, dan kiest het toestel de **meest specifieke**, dus die met het grootste getal na de schuine streep. Niet de oudste en niet die met een bepaalde naam.

| Route | Weg | Past op `172.16.40.10`? |
| --- | --- | --- |
| `0.0.0.0/0` | thuisrouter | ja, zoals op alles |
| `172.16.0.0/16` | VPN | ja |
| `172.16.40.0/24` | lokaal netwerk | ja, en dit is de langste: deze wint |

In dit voorbeeld verdwijnt het pakket dus lokaal, hoewel de tunnel "up" is.

### Heen en terug

De server moet ook weten hoe zijn antwoord bij jou raakt. Kent het interne netwerk geen route naar de pool `10.250.10.0/24`, dan komt je vraag aan maar het antwoord niet terug.

```mermaid
flowchart TD
    A{Kent de client een route naar het doel?} --> B{Stuurt de gateway door?} --> C{Weet het LAN de weg terug?} --> D{Laat de firewall het toe?} --> E{Luistert de dienst?}
```

Een **route** maakt iets bereikbaar, ze geeft **geen recht**: de policy (de toegangsregels) en de firewall beslissen apart.

### Wat toont welke test?

| Test | Toont | Toont niet |
| --- | --- | --- |
| routingtabel | welk pad gekozen wordt | dat de dienst werkt |
| ping | dat **ICMP** (het protocol voor testberichten) aankomt | dat poort 443 werkt |
| TCP-test | dat de poort bereikbaar is | dat aanmelden werkt |
| toepassing openen | dat de hele stroom werkt | dat verboden stromen dicht zijn |

Een **TCP-test** probeert alleen een verbinding op te zetten met een poort, bijvoorbeeld 443 (HTTPS). Lukt dat, dan weet je dat er een pad is en dat iets luistert, maar niet of je wachtwoord aanvaard wordt of de toepassing juist werkt.

Werkt iets op kantoor wel en thuis niet, vergelijk dan de routingtabellen: meestal is het overlap of een ontbrekende route.

### Test jezelf

<details>
<summary>Wat is subnet overlap?</summary>

- [x] Twee netwerken gebruiken hetzelfde prefix
- [ ] Een subnet met twee gateways
- [ ] Te veel hosts in een VLAN

De client weet dan niet welke bedoeld is.

</details>

<details>
<summary>Waarom faalt de server bij overlap?</summary>

- [x] Het pakket blijft op het lokale netwerk
- [ ] DNS wordt geblokkeerd
- [ ] De tunnel is niet versleuteld

De direct verbonden route wint.

</details>

<details>
<summary>Wat is de beste oplossing voor overlap?</summary>

- [ ] Een langere kabel
- [ ] MFA
- [x] Een uniek IP-plan

NAT kan, maar maakt zoeken moeilijker.

</details>

<details>
<summary>Welke route wint?</summary>

- [x] Die met de langste prefix
- [ ] De route met de kortste naam
- [ ] De oudste route

Een specifiekere route gaat voor.

</details>

<details>
<summary>Geeft een route ook het recht om te verbinden?</summary>

- [ ] Ja
- [x] Nee, policy en firewall beslissen
- [ ] Alleen bij full tunnel

Vindbaar is niet hetzelfde als toegelaten.

</details>

<details>
<summary>Wat is nodig naast de heenweg?</summary>

- [ ] Een extra VLAN
- [ ] Een tweede VPN-client
- [x] Een werkende terugweg

Anders verdwijnen de antwoorden.

</details>

<details>
<summary>Wat bewijst een TCP-test op poort 443 niet?</summary>

- [x] Dat aanmelden in de toepassing werkt
- [ ] Dat de poort bereikbaar is
- [ ] Dat er een pad is

Test ook de toepassing zelf.

</details>

<details>
<summary>Waarvoor dient een VPN-pool?</summary>

- [x] Verkeer van een groep herkenbaar maken voor beleid
- [ ] DNS vervangen
- [ ] Stroom leveren

Regels kunnen op die bron filteren.

</details>

<details>
<summary>Zegt een pooladres welke persoon iets deed?</summary>

- [x] Niet op zich, combineer logs
- [ ] Ja, altijd
- [ ] Alleen bij IPv6

Koppel met identiteit en tijd.

</details>

<details>
<summary>Wat betekent werkt op kantoor maar niet thuis vaak?</summary>

- [ ] STP blokkeert
- [ ] De server is verwijderd
- [x] Overlappende adressen of een ontbrekende route

Vergelijk de routingtabellen.

</details>

## 6. Beleid en DNS

### De VPN als aparte zone

Een **zone** is een groep netwerken of bronnen met dezelfde mate van vertrouwen. VPN-gebruikers zijn geen gewone interne clients en ook geen onbekend internet: geef ze een of meer eigen **bronzones** in de firewall, per rol. Zo krijgt elke groep haar eigen rechten.

Daarbij geldt **deny by default** (standaard weigeren): wat niet uitdrukkelijk toegelaten is, mag niet. Komt er morgen een nieuwe interne server bij, dan is die niet vanzelf via de VPN bereikbaar. Begin je omgekeerd met alles open en blokkeer je uitzonderingen, dan vergeet je er altijd.

| Bron | Doel | Dienst | Actie |
| --- | --- | --- | --- |
| VPN-Staff | intranet | 443 | allow |
| VPN-IT | jump server | 22 | allow |
| VPN-Partner | supporttoepassing | 443 | allow |
| VPN-Partner | servernetwerk | alles | deny |

Het verkeer passeert meerdere controles. Een toelating op de ene laag heft een weigering op een andere niet op: een enkele deny volstaat om het verkeer te blokkeren. De tunnel zelf blijft daarbij gewoon bestaan.

```mermaid
flowchart LR
    A[VPN-beleid] --> B[Firewall] --> C[Hostfirewall] --> D[Toepassing]
```

### DNS

**DNS** (*Domain Name System*) zet namen om naar IP-adressen. Publieke DNS-servers kennen je interne namen niet. Daardoor kan de tunnel perfect werken en lijkt toch alles stuk. Test in twee stappen:

```text
curl https://172.16.40.10
curl https://intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `curl https://172.16.40.10` | test de weg en de dienst rechtstreeks op IP-adres, zonder DNS |
| `curl https://intranet.vandaele.internal` | test dezelfde dienst, maar de naam moet eerst opgezocht worden |

Werkt de eerste en de tweede niet, dan is het een DNS-probleem, geen kabel- of tunnelprobleem. Zo scheid je netwerkproblemen van naamproblemen en weet je waar te zoeken.

> [!NOTE]
> **Extra** (niet uit de cursus): bij echte HTTPS controleert `curl` of het certificaat bij de gebruikte naam past. Op een IP-adres geeft de eerste test daarom vaak een certificaatmelding. Ook dan weet je dat de server bereikbaar is.

| Begrip | Wat doet het? |
| --- | --- |
| **split DNS** | alleen vragen over bepaalde zones (bijvoorbeeld `vandaele.internal`) gaan naar de interne DNS-server, de rest naar de gewone |
| **MagicDNS** | Tailscale (zie onderdeel 7) geeft elk toestel in je eigen netwerk automatisch een naam |

Een **resolver** is de DNS-server die je vraag beantwoordt. Met split DNS blijven publieke namen gewoon werken. Die interne resolver moet wel zelf via de VPN bereikbaar zijn. MagicDNS is iets anders: het benoemt alleen de Tailscale-toestellen, zodat je `debian-vm` kan typen in plaats van een adres te onthouden.

### Partners

Een partner, bijvoorbeeld de leverancier van de magazijnsoftware, is geen soort medewerker. Jij beheert zijn laptop, zijn personeel en zijn beveiliging niet. Geef hem daarom veel smallere toegang, en leg vast:

- **persoonlijke accounts** met MFA, geen gedeeld leverancierswachtwoord;
- **een doel en poort**, niet het hele servernetwerk;
- een interne **eigenaar** die kan uitleggen waarom de toegang bestaat;
- een **einddatum**, logging en de manier waarop je de toegang intrekt.

Zo wordt "de leverancier moet aan de servers kunnen" iets als: "twee benoemde consultants mogen tot 30 september via MFA met HTTPS naar de supporttoepassing".

Test ook dat een verlopen account **geweigerd** wordt. Zo bewijs je dat de **levensloop** van een account (aanmaken, gebruiken, nakijken, intrekken) echt wordt afgedwongen en niet alleen op papier bestaat.

### Test jezelf

<details>
<summary>Wat is deny by default bij VPN?</summary>

- [ ] Alleen ping is geblokkeerd
- [x] Niet beschreven toegang is niet toegestaan
- [ ] Iedereen mag alles

Nieuwe diensten zijn dan niet vanzelf bereikbaar.

</details>

<details>
<summary>Hoe behandel je VPN-gebruikers in de firewall?</summary>

- [ ] Als gewone interne clients
- [x] Als een of meer aparte bronzones
- [ ] Als internet zonder regels

Elke zone krijgt haar eigen rechten.

</details>

<details>
<summary>De firewall weigert, het VPN-beleid staat toe: wat gebeurt er?</summary>

- [ ] De tunnel valt uit
- [x] Het verkeer wordt geblokkeerd
- [ ] Het gaat door

Elke laag kan weigeren.

</details>

<details>
<summary>Het IP-adres werkt maar de naam niet: wat is het probleem?</summary>

- [ ] De kabel
- [ ] De tunnel
- [x] DNS

De weg naar de server is er wel.

</details>

<details>
<summary>Wat is split DNS?</summary>

- [ ] Twee IP-adressen per naam
- [ ] DNS uitschakelen
- [x] Alleen bepaalde zones gaan naar een aparte resolver

Publieke namen blijven gewoon werken.

</details>

<details>
<summary>Wat is MagicDNS?</summary>

- [x] Automatische namen voor toestellen in een tailnet
- [ ] Een type firewall
- [ ] Een publieke DNS-server voor iedereen

Zo hoef je geen 100-adres te onthouden.

</details>

<details>
<summary>Waarom is een partner geen gewone medewerker?</summary>

- [ ] Hij werkt altijd lokaal
- [x] Je beheert zijn toestel en processen niet
- [ ] Partners mogen geen IP gebruiken

Daarom een smallere toegang.

</details>

<details>
<summary>Wat heeft partnertoegang nodig?</summary>

- [ ] Toegang tot het servernetwerk
- [ ] Een gedeeld wachtwoord
- [x] Persoonlijk account, smal doel, eigenaar en einddatum

Zo is ze uit te leggen en in te trekken.

</details>

<details>
<summary>Wat toont een test met een verlopen partneraccount?</summary>

- [x] Dat de levensloop wordt afgedwongen
- [ ] Dat de tunnel snel is
- [ ] Dat DNS werkt

Het account hoort geweigerd te worden.

</details>

<details>
<summary>Waarom test je ook zonder DNS op IP-adres?</summary>

- [ ] Om sneller te zijn
- [ ] Omdat HTTPS dat vraagt
- [x] Om netwerk- en naamproblemen te scheiden

Zo weet je waar te zoeken.

</details>

## 7. Tailscale

**Tailscale** is een VPN-dienst die een privénetwerk bovenop bestaande netwerken bouwt. Zo'n netwerk boven op een ander netwerk heet een **overlay**: je toestellen houden hun gewone verbinding en krijgen er een virtueel netwerk bij. Het versleutelde verkeer gebruikt **WireGuard**, een modern VPN-protocol waarbij elk toestel een eigen sleutelpaar heeft. Jouw privénetwerk, met je gebruikers, toestellen, routes, DNS en regels, heet een **tailnet**.

Bij een klassieke VPN gaat alles via een centrale gateway. Bij Tailscale proberen de toestellen rechtstreeks met elkaar te praten; alleen de coördinatie is centraal.

| Plane | Doet | Draagt je gegevens? |
| --- | --- | --- |
| **control plane** | aanmelden, publieke sleutels en *peers* (de andere toestellen) bekendmaken, routes, DNS, beleid verdelen | nee |
| **data plane** | versleutelde pakketten tussen de toestellen vervoeren | ja |

```mermaid
flowchart TD
    C[Control plane] -.-> L[Laptop]
    C -.-> S[Server]
    L === S
```

De stippellijnen zijn instructies, de dikke lijn zijn je echte gegevens. Je bestanden reizen dus niet via de control plane.

### Direct of via een relay

Toestellen zitten meestal achter een **NAT**-router (adresvertaling) en een firewall, waardoor ze elkaar niet vanzelf kunnen aanspreken. Tailscale probeert toch een rechtstreeks pad te maken. Lukt dat niet, dan stuurt een **relay** (doorgeefluik) de pakketten door.

| Verbinding | Pad |
| --- | --- |
| **direct** | toestel naar toestel, meestal het snelst |
| **peer relay** | via een aangeduid toestel in je tailnet |
| **DERP** (*Designated Encrypted Relay for Packets*) | via een relay van Tailscale, als direct niet lukt |

Ook via een relay blijft de inhoud versleuteld van toestel tot toestel: de relay heeft de sleutels niet en kan niet meelezen. Een relayverbinding is dus niet onveiliger, wel vaak trager.

```text
tailscale up
tailscale status
tailscale ping debian-vm
tailscale netcheck
```

| Regel | Wat doet het? |
| --- | --- |
| `tailscale up` | verbindt dit toestel met je tailnet en laat je zo nodig aanmelden |
| `tailscale status` | toont de toestellen in het tailnet, hun adres en of ze online zijn |
| `tailscale ping debian-vm` | test de verbinding met dat toestel en toont of ze direct of via een relay loopt |
| `tailscale netcheck` | onderzoekt wat NAT en firewall van het huidige netwerk toelaten |

Bij problemen begin je met `tailscale status`: staat het toestel erin en is het online?

### Adressen

Elk toestel krijgt een vast adres uit `100.64.0.0/10`, dus van `100.64.0.0` tot `100.127.255.255`. Het blijft hetzelfde, ook als je van wifi wisselt.

> [!NOTE]
> **Extra** (niet uit de cursus): de gewone private reeksen volgens RFC 1918 zijn `10.0.0.0/8`, `172.16.0.0/12` en `192.168.0.0/16`. `100.64.0.0/10` is een aparte reeks, oorspronkelijk voor adresvertaling bij providers. `127.0.0.0/8` is het toestel zelf (*loopback*).

De `100.`-adressen zijn niet rechtstreeks vanaf het internet bereikbaar.

### Gebruikers en toestellen

Een gebruiker kan meerdere toestellen hebben. Geef ze herkenbare namen (`laptop-sam`, niet `DESKTOP-83KQ`): zo verwijder of test je niet per ongeluk het verkeerde toestel en vind je sneller wat je zoekt. Een naam beveiligt niets.

Elk toestel heeft een levensloop: aanmelden, goedkeuren, gebruiken, nakijken, verwijderen. Een tijdelijke **VM** (virtuele machine) die je na een oefening laat staan, is een vergeten ingang: verwijder ze uit de tailnet. Zet ook nooit **auth keys** (sleutels om een toestel zonder inlogscherm aan te melden) of herstelcodes in een verslag.

Tailscale lost niet alles op: zonder toegangsbeleid, gezonde toestellen en opruimen blijft een tailnet even kwetsbaar als een andere VPN.

### Test jezelf

<details>
<summary>Wat is een tailnet?</summary>

- [x] Je private Tailscale-netwerk
- [ ] Een type kabel
- [ ] Een VLAN-nummer

Gebruikers, toestellen en beleid horen erin.

</details>

<details>
<summary>Op welk protocol steunt het datapad van Tailscale?</summary>

- [x] WireGuard
- [ ] Telnet
- [ ] STP

Het versleutelt tussen de toestellen.

</details>

<details>
<summary>Wat doet de control plane van Tailscale?</summary>

- [x] Toestellen, sleutels en beleid verdelen
- [ ] Kabels testen
- [ ] Al je bestanden doorsturen

De gegevens zelf gaan niet via haar.

</details>

<details>
<summary>Wat is een DERP-verbinding?</summary>

- [ ] Een directe kabel
- [ ] Een verbinding zonder encryptie
- [x] Een verbinding via een relay van Tailscale

Ze werkt ook als direct niet lukt.

</details>

<details>
<summary>Is verkeer via een relay onbeschermd?</summary>

- [ ] Ja, de relay leest mee
- [ ] Alleen op wifi
- [x] Nee, het blijft versleuteld tussen de toestellen

Het verschil zit vooral in snelheid.

</details>

<details>
<summary>Welke adresruimte gebruikt Tailscale voor IPv4?</summary>

- [ ] 192.168.0.0/16
- [ ] 127.0.0.0/8
- [x] 100.64.0.0/10

Dat zijn geen gewone RFC 1918-adressen.

</details>

<details>
<summary>Wat doet tailscale status?</summary>

- [ ] De schijf wissen
- [x] De toestellen en hun toestand tonen
- [ ] Een firewallregel maken

Een eerste controle bij problemen.

</details>

<details>
<summary>Wat toont tailscale ping?</summary>

- [ ] De STP-root
- [ ] De wachtwoorden
- [x] Of de verbinding direct of via een relay loopt

Handig bij trage verbindingen.

</details>

<details>
<summary>Waarom geef je toestellen duidelijke namen?</summary>

- [ ] Omdat de naam een beveiliging is
- [x] Om fouten te vermijden en sneller te zoeken
- [ ] Anders werkt WireGuard niet

Een naam zelf beschermt niets.

</details>

<details>
<summary>Wat doe je met een tijdelijke VM na gebruik?</summary>

- [x] Uit de tailnet verwijderen
- [ ] De naam wijzigen
- [ ] Laten staan voor altijd

Anders blijft er vergeten toegang.

</details>

## 8. Exit node en subnet router

Standaard bereik je met Tailscale alleen toestellen waarop Tailscale draait, en gaat je gewone internetverkeer lokaal (split tunnel). Twee functies breiden dat uit. Beide maken van een toestel een **router**: het stuurt verkeer van anderen door.

| | Exit node | Subnet router |
| --- | --- | --- |
| doel | internetverkeer via een ander toestel | een privénetwerk bereikbaar maken |
| route | `0.0.0.0/0` (en `::/0` voor IPv6) | bijvoorbeeld `172.16.40.0/24` |
| test | je publieke IP verandert | een host achter de router antwoordt |
| risico | al het internet hangt ervan af | te groot netwerk opengezet |

```mermaid
flowchart LR
    L[Laptop] ===|tunnel| X[Exit node] --> I[Internet]
    L ===|tunnel| S[Subnet router] --> P["Printer en oude server in 172.16.40.0/24"]
```

### Exit node

Een **exit node** is de uitgang naar het internet voor andere toestellen: in feite full tunnel. Kies je op je laptop de exit node op kantoor, dan zien websites het publieke adres van kantoor. Dat is meteen de test: publiek IP voor en na vergelijken.

### Subnet router

Een **subnet router** ontsluit een intern netwerk voor je tailnet. De toestellen daarachter hoeven zelf geen Tailscale te hebben. Dat is nuttig voor wat geen client kan draaien: printers, netwerktoestellen, oude servers. Voor een laptop, die wel een client kan draaien, installeer je gewoon Tailscale.

### Van aanbieden tot werken

```text
tailscale set --advertise-exit-node
tailscale set --advertise-routes=172.16.40.0/24
tailscale set --exit-node=uitgang-kantoor
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `tailscale set --advertise-exit-node` | dit toestel biedt zich aan als uitgang naar het internet |
| `tailscale set --advertise-routes=172.16.40.0/24` | dit toestel meldt dat het netwerk erachter via hem bereikbaar is |
| `tailscale set --exit-node=uitgang-kantoor` | deze client kiest die uitgang (voer je uit op een ander toestel dan de vorige twee) |

**Adverteren** betekent aankondigen, niet inschakelen. Er zijn meer stappen nodig:

1. het toestel adverteert de route;
2. de beheerder **keurt** ze **goed**, zodat niet elk toestel zichzelf tot router van je netwerk kan maken;
3. **IP forwarding** staat aan: de instelling waarmee het besturingssysteem pakketten die niet voor hemzelf zijn, doorstuurt;
4. bij een exit node **selecteert** de client hem zelf.

Ontbreekt goedkeuring of forwarding, dan gebeurt er niets.

### Adverteer zo smal mogelijk

Een `/24` is 256 adressen, een `/16` is 65 536 adressen. Moet je alleen de serverreeks bereiken, adverteer dan `172.16.40.0/24` en niet `172.16.0.0/16`: anders open je ook andere VLAN's. Sneller wordt het er niet van, wel veiliger.

Een smal prefix is nog geen volledige beveiliging. Binnen die `/24` heeft een gebruiker misschien alleen HTTPS op een server nodig. Beperk dus ook bestemmingen en **poorten** met toegangsbeleid (zie les 6).

### Beschikbaarheid

Is er maar een subnet router, dan is hij een **single point of failure**: valt hij uit, dan is het hele netwerk erachter onbereikbaar, ook al draaien de servers prima. Voorzie zo nodig een tweede die dezelfde routes aanbiedt. Voor een exit node geldt hetzelfde.

### Test jezelf

<details>
<summary>Wat doet een exit node?</summary>

- [ ] Een intern printernetwerk verbergen
- [ ] DNS-namen uitdelen
- [x] Internetverkeer van clients via zich naar buiten sturen

Je publieke IP wordt dat van de exit node.

</details>

<details>
<summary>Wat doet een subnet router?</summary>

- [x] Een netwerk erachter bereikbaar maken
- [ ] Wachtwoorden bewaren
- [ ] Al het internet filteren

Hosts daar hoeven geen client.

</details>

<details>
<summary>Welke route adverteert een exit node?</summary>

- [x] 0.0.0.0/0
- [ ] 172.16.40.0/24
- [ ] 127.0.0.1/32

Dat is de default route.

</details>

<details>
<summary>Wat doet --advertise-routes?</summary>

- [ ] Een exit node kiezen
- [ ] De tunnel afsluiten
- [x] Melden welk subnet via dit toestel bereikbaar is

Daarna moet het goedgekeurd worden.

</details>

<details>
<summary>Wat is naast adverteren nodig?</summary>

- [x] Goedkeuring en IP forwarding
- [ ] Een tweede tailnet
- [ ] Een nieuwe kabel

Anders gebeurt er niets.

</details>

<details>
<summary>Wat test je na het kiezen van een exit node?</summary>

- [x] Of het publieke IP veranderd is
- [ ] Of STP convergeert
- [ ] Of het VLAN-nummer veranderde

Dat toont het uitgaande pad.

</details>

<details>
<summary>Wanneer is een subnet router handig?</summary>

- [ ] Om gewoon internet te versnellen
- [x] Voor toestellen die geen client kunnen draaien
- [ ] Voor elke laptop

Denk aan printers en oude systemen.

</details>

<details>
<summary>Waarom adverteer je liever een /24 dan een /16?</summary>

- [x] Er wordt minder opengezet
- [ ] Een /24 is sneller
- [ ] Een /16 bestaat niet

Klein bereik, klein risico.

</details>

<details>
<summary>Is een smal prefix genoeg als beveiliging?</summary>

- [ ] Ja, altijd
- [ ] Alleen bij IPv6
- [x] Nee, ook poorten beperk je met beleid

Binnen een /24 is vaak maar een dienst nodig.

</details>

<details>
<summary>Wat is het risico van een enkele subnet router?</summary>

- [ ] Een broadcast storm altijd
- [ ] Geen encryptie
- [x] Een single point of failure

Voorzie zo nodig een tweede.

</details>

## 9. Testen en beheren

### Remote beheer

Een beheerder kan configuraties wijzigen, accounts aanmaken en logs wissen. Zijn toegang hoort daarom niet in de algemene regel voor personeel, en ook niet rechtstreeks naar elke switch.

```mermaid
flowchart LR
    A[Beheerlaptop] -->|VPN met MFA| B[Jump server] -->|alleen beheerpoort| C[Managementzone]
```

De **jump server** is de enige tussenstop naar de **managementzone** (het afgeschermde netwerkdeel met de beheeradressen): een smal pad dat je op een plek kan loggen. Zorg voor een apart beheeraccount, een beheerd toestel en, voor je op afstand iets aan het beleid wijzigt, een **noodpad** (bijvoorbeeld iemand ter plaatse met een consolekabel) en een **rollback** (terugkeren naar de vorige werkende instellingen). Een foute regel sluit je anders zelf buiten.

### Fouten zoeken

Werk van onder naar boven: tunnel, route, beleid, DNS, dienst. Wijzig niet lukraak instellingen.

| Symptoom | Controleer |
| --- | --- |
| niets bereikbaar | is de tunnel actief? |
| een subnet niet, de rest wel | route geadverteerd en goedgekeurd? |
| vraag vertrekt, geen antwoord | terugweg of NAT |
| IP werkt, naam niet | DNS |
| poort geeft timeout | firewall of policy |
| werkt van een netwerk niet | overlappende subnetten |
| publiek IP verandert niet | exit node niet geselecteerd |

Bereik je de rest wel, dan staat de laptop aan en werkt de tunnel. Het probleem zit dan specifiek in de route of de regel voor dat subnet.

### Drie soorten testen

| Test | Vraag | Voorbeeld |
| --- | --- | --- |
| **positief** | werkt wat nodig is? | personeel opent het intranet |
| **negatief** | blijft dicht wat verboden is? | personeel raakt niet aan de jump server |
| **bewijs** | klopt het pad of de oorzaak? | het publieke IP verandert na het kiezen van de exit node |

Alleen positieve testen zijn gevaarlijk: als alles openstaat, slagen ze allemaal. Een **timeout** (geen antwoord binnen de wachttijd) bewijst op zich geen weigering: de server kan ook uit staan of de route ontbreken. Vergelijk daarom met een toegelaten bron die de dienst wel bereikt, of kijk in de **deny-log** (het logboek van geweigerde pogingen).

Noteer elke test zo dat iemand anders ze kan herhalen:

| Wie | Vanwaar | Waarheen | Poort | Verwacht | Werkelijk |
| --- | --- | --- | --- | --- | --- |
| planner | thuis | intranet | 443 | allow | pagina opent |
| planner | thuis | jump server | 22 | deny | timeout, deny in log |

Een schermafbeelding alleen is te weinig. Wachtwoorden, **auth keys** en andere geheimen zet je er nooit in: wie het verslag leest, kan er anders mee binnen.

### Beleid eerst in gewone woorden

Schrijf eerst op wat mag, in gewone zinnen, en vertaal dat pas daarna naar commando's en regels. Zo kan ook iemand die het product niet kent het beoordelen. Leg vast: doel, wie, welke toestellen, welke diensten en poorten, split of full tunnel, DNS, logging, eigenaar, einddatum en testen.

Voorbeeld: "Medewerkers van financiën bereiken van thuis de boekhouding via HTTPS, met MFA op een beheerde laptop. Partners en ander personeel niet."

### Vertrek van een medewerker

Trek zowel het **account** als de geregistreerde **toestellen** in. Een laptop die nog in de toestellenlijst staat, kan toegang houden, ook als de persoon uit de centrale accountlijst is gehaald. Wacht daar niet mee tot de volgende periodieke controle.

### Test jezelf

<details>
<summary>Hoe geef je IT remote beheertoegang?</summary>

- [ ] Met een gedeeld account
- [x] Via VPN naar een jump server
- [ ] Elke switch open voor alle VPN-gebruikers

Een smal en gelogd pad.

</details>

<details>
<summary>Wat bereid je voor bij een remote policywijziging?</summary>

- [ ] Alleen koffie
- [ ] Niets
- [x] Een noodpad en rollback

Anders sluit je jezelf buiten.

</details>

<details>
<summary>Een subnet is niet bereikbaar maar de rest wel: wat controleer je?</summary>

- [ ] Of de laptop aan staat
- [x] Of de route geadverteerd en goedgekeurd is
- [ ] De STP-prioriteit

De tunnel zelf werkt blijkbaar.

</details>

<details>
<summary>Wat is een positieve test?</summary>

- [ ] Controleren dat iets mislukt
- [ ] Een test zonder verwachting
- [x] Controleren dat de nodige stroom werkt

Daarnaast test je ook weigeringen.

</details>

<details>
<summary>Wat is een negatieve test (les 5)?</summary>

- [ ] Een mislukte installatie
- [x] Controleren dat verboden toegang dicht blijft
- [ ] Een test van de kabel

Bijvoorbeeld personeel naar de jump server.

</details>

<details>
<summary>Waarom is een timeout niet genoeg als bewijs van een deny?</summary>

- [ ] Timeouts bestaan niet bij VPN
- [x] De server kan ook uit staan
- [ ] DNS geeft dan altijd antwoord

Vergelijk met een toegelaten bron of log.

</details>

<details>
<summary>Wat schrijf je eerst bij een VPN-beleid?</summary>

- [ ] De kabellijst
- [x] De regels in gewone woorden
- [ ] De commando's

Daarna vertaal je naar configuratie.

</details>

<details>
<summary>Wat hoort bij een testregel?</summary>

- [ ] Alleen een schermafbeelding
- [ ] Het wachtwoord
- [x] Wie, vanwaar, waarheen, poort, verwacht en werkelijk

Zo kan iemand het herhalen.

</details>

<details>
<summary>Wat zet je nooit in een verslag?</summary>

- [x] Auth keys en wachtwoorden
- [ ] Toestelnamen
- [ ] Het testresultaat

Daarmee kan iemand toegang krijgen.

</details>

<details>
<summary>Wat doe je bij vertrek van een medewerker?</summary>

- [ ] Niets tot de volgende review
- [ ] Alleen het account laten staan
- [x] Account en toestellen intrekken

Ook geregistreerde toestellen geven toegang.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| VPN | Virtual Private Network | afgeschermd pad over een vreemd netwerk |
| MFA | Multi-Factor Authentication | aanmelden met meer dan een wachtwoord |
| SSO | Single Sign-On | een keer aanmelden voor meerdere diensten |
| IdP | Identity Provider | dienst die identiteiten bevestigt |
| NAT | Network Address Translation | adresvertaling |
| SNAT | Source NAT | het bronadres vertalen |
| DERP | Designated Encrypted Relay for Packets | relay van Tailscale |
| DNS | Domain Name System | namen naar adressen |
| RDP | Remote Desktop Protocol | een scherm overnemen |
| IP | Internet Protocol | adressering van pakketten |
| SSH | Secure Shell | versleuteld beheer op afstand |
| TCP | Transmission Control Protocol | verbinding met bevestiging |
| ICMP | Internet Control Message Protocol | test- en foutberichten, gebruikt door ping |
| VLAN | Virtual LAN | gescheiden netwerk op dezelfde switches |
| VM | Virtual Machine | virtuele computer |

## Kort overzicht

- Een VPN geeft een pad, geen vertrouwen.
- Versleuteling, authenticatie en autorisatie zijn verschillende dingen.
- Full tunnel is een keuze voor de default route; bewijs ze met je publieke IP.
- Controleer route, terugweg, beleid, DNS en dienst afzonderlijk.
- Geef elke groep een eigen zone met deny by default.
- Exit node is voor internet, subnet router voor een privénetwerk.
- Toestellen en toegang moet je ook weer intrekken.
