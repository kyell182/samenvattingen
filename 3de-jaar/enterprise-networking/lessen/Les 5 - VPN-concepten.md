# Les 5: VPN-concepten

Deze les legt uit hoe je mensen en netwerken van buiten veilig toegang geeft. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 5 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch5). De workshops en opdrachten staan daar, niet hier.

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

De interne systemen van Vandaele Logistiek hebben private adressen achter een firewall. Dat is bewust. Toch wil een planner van thuis het intranet gebruiken en moet IT 's nachts kunnen ingrijpen.

Een **VPN** (*Virtual Private Network*) maakt een afgeschermd pad over een netwerk dat je niet beheert, meestal het internet.

| Slechte oplossing | Probleem | Beter |
| --- | --- | --- |
| elke dienst met port forwarding publiceren | elke dienst is aanvalbaar | VPN of applicatieproxy |
| RDP of SSH open op het internet | wordt constant aangevallen | VPN naar een jump server |
| een gedeeld VPN-account | niemand weet wie het was | persoonlijke accounts met MFA |

Niet iedereen heeft netwerktoegang nodig:

| Behoefte | Oplossing |
| --- | --- |
| één webtoepassing | reverse proxy of *application proxy* |
| meerdere protocollen | remote-access-VPN |
| twee vestigingen koppelen | site-to-site-VPN |
| beheer | VPN naar een jump server |

Vraag dus niet "welke VPN installeren we?", maar "welke communicatie moet kunnen?".

Een VPN maakt de dienst erachter niet veilig: een verouderde fileserver blijft kwetsbaar, ook via een tunnel.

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

![Een VPN-tunnel van een laptop thuis naar de gateway van het bedrijf](assets/vpn-tunnel.svg)

**Encapsulatie** betekent dat het oorspronkelijke pakket in een nieuw pakket wordt gestopt. De inhoud is versleuteld, buitenop staan de publieke adressen.

<StappenSpeler reeks="vpn-pakket" />

| De tunnel beschermt | De tunnel beschermt niet |
| --- | --- |
| de inhoud tussen de twee eindpunten | hoeveel verkeer er is en wanneer |
| | verkeer dat niet door de VPN gaat |
| | het stuk **na** het eindpunt |
| | wat iemand in de toepassing mag |

### Vier zekerheden

| Begrip | Vraag | Zonder |
| --- | --- | --- |
| **encryptie** | kan iemand meelezen? | verkeer is leesbaar |
| **integriteit** | is er iets gewijzigd? | ongemerkt manipuleren |
| **authenticatie** | met wie praat ik, wie ben jij? | een valse gateway of gebruiker |
| **autorisatie** | wat mag je? | een geldige login mag te veel |

Het internet levert alleen transport, geen vertrouwen. En **verbonden is niet hetzelfde als vertrouwd**: de laptop kan besmet zijn, of de medewerker kan vertrokken zijn zonder dat het account is uitgezet.

### Gebruiker én toestel

"Dit is Sam" is iets anders dan "dit is de beheerde laptop van Sam". Een gekende gebruiker op een onbekende privé-pc blijft een risico. **MFA** beschermt tegen een gestolen wachtwoord, maar niet tegen malware op een toestel dat al aangemeld is.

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

Een **identity provider** bevestigt wie de gebruiker is, vaak met MFA.

```mermaid
flowchart LR
    subgraph Remote-access
    L[Laptop] === G1[Gateway]
    end
    subgraph Site-to-site
    H[Hoofdkantoor] === F[Depot]
    end
```

| | Remote-access | Site-to-site |
| --- | --- | --- |
| eindpunten | een toestel en een gateway | twee gateways |
| identiteit | gebruiker en toestel | gateway en netwerk |
| gebruiker start iets | ja, een VPN-client | nee |
| typische fout | te brede toegang | twee sites vertrouwen elkaar volledig |

| Client-based | Clientless |
| --- | --- |
| software op het toestel maakt een netwerkpad | de browser opent een portaal |
| meerdere protocollen | alleen gepubliceerde webdiensten |

Een site-to-site-tunnel maakt alleen een **route** mogelijk. Wat er over mag, beslist de firewall: de scanners van het depot mogen naar de magazijnserver, niet naar het beheernetwerk.

Remote-access is een nieuwe voordeur. Beslis wie ze krijgt, of privétoestellen mogen, of MFA verplicht is, wanneer de toegang vervalt en wat je logt.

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

![Bij split tunnel gaat internetverkeer lokaal, bij full tunnel loopt alles via het bedrijf](assets/vpn-split-full.svg)

Bij **full tunnel** gaat alles via de VPN, ook gewoon internet. Bij **split tunnel** alleen het verkeer naar geselecteerde bestemmingen.

| | Full tunnel | Split tunnel |
| --- | --- | --- |
| internetfiltering | centraal mogelijk | niet door het bedrijf |
| bandbreedte op de VPN | veel | weinig |
| vertraging | omweg | kort |
| uitval van de VPN | ook internet weg | internet blijft |
| privacy | bedrijf ziet meer | bedrijf ziet minder |

Geen van beide is altijd het veiligst. Intranet voor een planner: split. Verplichte filtering op onbetrouwbare wifi: full.

### Full tunnel bewijzen

Een groen icoontje bewijst niets. Vraag je **publieke IP-adres** op met en zonder VPN.

```text
curl https://ifconfig.me
ip route
```

| Regel | Wat doet het? |
| --- | --- |
| `curl https://ifconfig.me` | toont met welk publiek adres je naar buiten komt |
| `ip route` | toont de routingtabel van een Linux-toestel: waar gaat de default route heen? |

> [!NOTE]
> **Extra** (niet uit de cursus): `ifconfig.me` is een voorbeeld van een externe dienst die je publieke adres teruggeeft.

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

## 5. Adressen en routes

### Overlappende subnetten

Thuis `192.168.1.0/24` en op het werk ook `192.168.1.0/24`: de laptop denkt dat de bedrijfsserver `192.168.1.50` in huis staat en stuurt niets door de tunnel. Symptoom: het werkt op het ene netwerk wel en op het andere niet. De echte oplossing is een uniek adresplan.

Een klassieke VPN geeft clients een adres uit een **pool**, per rol:

| Pool | Mag |
| --- | --- |
| `10.250.10.0/24` personeel | intranet op 443 |
| `10.250.20.0/24` IT | jump server |
| `10.250.30.0/24` partners | één partnertoepassing |

Een pool zegt niet **welke persoon** het was; daarvoor combineer je logs.

### Heen én terug

Een tunnel kan "up" zijn terwijl de toepassing niet werkt.

```mermaid
flowchart TD
    A{Kent de client een route naar het doel?} --> B{Stuurt de gateway door?} --> C{Weet het LAN de weg terug?} --> D{Laat de firewall het toe?} --> E{Luistert de dienst?}
```

**De langste prefix wint**: een specifiekere lokale route gaat voor op een bredere VPN-route. Een **route** maakt iets bereikbaar, ze geeft **geen recht**.

| Test | Toont | Toont niet |
| --- | --- | --- |
| routingtabel | welk pad gekozen wordt | dat de dienst werkt |
| ping | ICMP komt aan | dat poort 443 werkt |
| TCP-test | de poort is bereikbaar | dat aanmelden werkt |
| toepassing openen | de hele stroom | dat verboden stromen dicht zijn |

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

Behandel elke groep als een eigen **bronzone** met **deny by default**: wat niet beschreven is, mag niet.

| Bron | Doel | Dienst | Actie |
| --- | --- | --- | --- |
| VPN-Staff | intranet | 443 | allow |
| VPN-IT | jump server | 22 | allow |
| VPN-Partner | supporttoepassing | 443 | allow |
| VPN-Partner | servernetwerk | alles | deny |

Het verkeer passeert meerdere controles: VPN-beleid, firewall, hostfirewall en de toepassing. Eén deny volstaat om te blokkeren.

### DNS

```text
curl https://172.16.40.10
curl https://intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `curl https://172.16.40.10` | test de weg en de dienst zonder DNS |
| `curl https://intranet.vandaele.internal` | test dezelfde dienst, maar de naam moet eerst opgezocht worden |

Werkt de eerste en de tweede niet, dan is het een DNS-probleem, geen tunnelprobleem.

| Begrip | Lost op |
| --- | --- |
| **split DNS** | vragen over interne zones gaan naar de interne DNS, de rest niet |
| **MagicDNS** | Tailscale geeft elk toestel in je netwerk een naam |

### Partners

Een partner is geen soort medewerker: jij beheert zijn toestel niet. Leg vast: persoonlijke accounts met MFA, één doel en poort, een interne **eigenaar**, een **einddatum**, logging en hoe je de toegang intrekt. Test ook dat een verlopen account geweigerd wordt.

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

**Tailscale** bouwt een privénetwerk bovenop bestaande netwerken (een **overlay**). Het versleutelde verkeer gebruikt **WireGuard**. Jouw privénetwerk heet een **tailnet**.

| Plane | Doet | Draagt je gegevens? |
| --- | --- | --- |
| **control plane** | aanmelden, sleutels en peers bekendmaken, routes, DNS, beleid | nee |
| **data plane** | versleutelde pakketten tussen toestellen | ja |

```mermaid
flowchart TD
    C[Control plane] -.-> L[Laptop]
    C -.-> S[Server]
    L === S
```

| Verbinding | Pad |
| --- | --- |
| **direct** | toestel naar toestel, meestal het snelst |
| **peer relay** | via een aangeduid toestel in je tailnet |
| **DERP** | via een relay van Tailscale, als direct niet lukt |

Ook via een relay blijft de inhoud versleuteld van toestel tot toestel.

```text
tailscale up
tailscale status
tailscale ping debian-vm
tailscale netcheck
```

| Regel | Wat doet het? |
| --- | --- |
| `tailscale up` | meldt dit toestel aan bij je tailnet |
| `tailscale status` | toont de toestellen en of ze online zijn |
| `tailscale ping debian-vm` | test de verbinding en toont of ze direct of via een relay loopt |
| `tailscale netcheck` | onderzoekt wat NAT en firewall van dit netwerk toelaten |

Toestellen krijgen een adres uit `100.64.0.0/10`. Dat zijn geen gewone private adressen en ze zijn niet vanaf het internet bereikbaar.

### Gebruikers en toestellen

Eén gebruiker kan meerdere toestellen hebben. Geef ze herkenbare namen (`laptop-sam`, niet `DESKTOP-83KQ`). Elk toestel heeft een levensloop: aanmelden, goedkeuren, gebruiken, nakijken, verwijderen. Zet nooit **auth keys** of herstelcodes in een verslag.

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

| | Exit node | Subnet router |
| --- | --- | --- |
| doel | internetverkeer via een ander toestel | een privénetwerk bereikbaar maken |
| route | `0.0.0.0/0` | bijvoorbeeld `172.16.40.0/24` |
| test | je publieke IP verandert | een host achter de router antwoordt |
| risico | al het internet hangt ervan af | te groot netwerk opengezet |

```text
tailscale set --advertise-exit-node
tailscale set --advertise-routes=172.16.40.0/24
tailscale set --exit-node=uitgang-kantoor
```

> [!NOTE]
> **Extra** (niet uit de cursus): de uitgeschreven commando's.

| Regel | Wat doet het? |
| --- | --- |
| `--advertise-exit-node` | dit toestel biedt zich aan als uitgang naar het internet |
| `--advertise-routes=172.16.40.0/24` | dit toestel meldt dat het netwerk erachter via hem bereikbaar is |
| `--exit-node=uitgang-kantoor` | deze client kiest die uitgang (op een ander toestel dan de vorige twee) |

Aanbieden is niet genoeg: de beheerder moet het **goedkeuren** en de router moet **IP forwarding** aan hebben.

Een subnet router is nuttig voor toestellen die zelf geen client kunnen draaien, zoals printers. Adverteer zo smal mogelijk (`/24` in plaats van `/16`) en bedenk dat één router een single point of failure is.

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

```mermaid
flowchart LR
    A[Beheerlaptop] -->|VPN met MFA| B[Jump server] -->|alleen beheerpoort| C[Managementzone]
```

Beheer hoort niet in de algemene regel voor personeel. Zorg voor een apart beheeraccount, een beheerd toestel en een noodpad voor je iets wijzigt.

### Fouten zoeken

| Symptoom | Controleer |
| --- | --- |
| niets bereikbaar | is de tunnel actief? |
| één subnet niet | route geadverteerd en goedgekeurd? |
| vraag vertrekt, geen antwoord | terugweg of NAT |
| IP werkt, naam niet | DNS |
| poort geeft timeout | firewall of policy |
| werkt van één netwerk niet | overlappende subnetten |
| publiek IP verandert niet | exit node niet geselecteerd |

### Drie soorten testen

| Test | Voorbeeld |
| --- | --- |
| positief | personeel opent het intranet |
| negatief | personeel raakt niet aan de jump server |
| bewijs | het publieke IP verandert na het kiezen van de exit node |

Een timeout kan ook een uitgeschakelde server zijn. Vergelijk daarom met een toegelaten bron of kijk in de deny-log.

Schrijf eerst het beleid in gewone woorden: doel, wie, welke toestellen, welke diensten, split of full, DNS, logging, eigenaar, einddatum en testen.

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

## Kort overzicht

- Een VPN geeft een pad, geen vertrouwen.
- Versleuteling, authenticatie en autorisatie zijn verschillende dingen.
- Full tunnel is een keuze voor de default route; bewijs ze met je publieke IP.
- Controleer route, terugweg, beleid, DNS en dienst afzonderlijk.
- Geef elke groep een eigen zone met deny by default.
- Exit node is voor internet, subnet router voor een privénetwerk.
- Toestellen en toegang moet je ook weer intrekken.
