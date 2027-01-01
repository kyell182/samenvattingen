# Les 7: VPN security en NAT traversal

Waarom is een VPN veilig op een netwerk dat je niet vertrouwt, en welke weg volgen de pakketten echt? Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 7 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch7). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 7](../samenvattingen/Hoofdstuk%207%20-%20VPN%20security%20en%20NAT%20traversal%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- zeggen wat "beveiligd" precies betekent;
- data plane en control plane onderscheiden;
- NAT, firewall en NAT traversal uitleggen;
- direct, peer relay en DERP herkennen;
- zeggen wie wat kan zien;
- een port forwarding verantwoorden of afwijzen.

## De route door deze les

```mermaid
flowchart TD
    A[1. Wat is beveiligd] --> B[2. Onveilig netwerk] --> C[3. WireGuard en planes] --> D[4. UDP, NAT en firewall]
    D --> E[5. NAT traversal] --> F[6. DERP en relays] --> G[7. Wie ziet wat] --> H[8. Port forwarding en performance]
```

## 1. Wat betekent "beveiligd"?

Een **VPN** (Virtual Private Network) is een versleutelde verbinding over een netwerk dat niet van jou is, bijvoorbeeld het internet. De twee uiteinden van die verbinding heten **peers**: je laptop en de server waarmee hij praat. De versleutelde verbinding zelf noem je de **tunnel**: je gewone pakket wordt ingepakt in een ander pakket, en onderweg ziet men alleen de buitenkant.

Zegt iemand "de VPN is beveiligd", vraag dan: beveiligd **waartegen**? Er zitten zes verschillende eigenschappen achter dat ene woord.

| Eigenschap | Vraag | Hoe het werkt |
| --- | --- | --- |
| **vertrouwelijkheid** (door encryptie) | kan iemand de inhoud lezen? | de inhoud wordt met een sleutel onleesbaar gemaakt |
| **integriteit** | kan iemand ongemerkt iets wijzigen? | elk pakket krijgt een controlewaarde; klopt die niet, dan wordt het pakket weggegooid |
| **authenticatie** | spreek ik met de juiste peer? | de peer bewijst dat hij de juiste sleutel heeft |
| **autorisatie** | mag die peer deze dienst gebruiken? | regels (policy) zeggen wie naar welke poort mag |
| **replaybescherming** | kan een oud pakket opnieuw effect hebben? | pakketten zijn genummerd; een nummer dat al geweest is, wordt geweigerd |
| **forward secrecy** | blijft oud verkeer veilig als later een sleutel lekt? | de sleutels voor het verkeer worden regelmatig vervangen en daarna gewist |

**Replay** betekent letterlijk "opnieuw afspelen". Stel dat een aanvaller een versleuteld pakket opneemt met daarin een opdracht. Lezen kan hij het niet, maar zonder bescherming zou hij het later nog eens kunnen versturen. **Forward secrecy** gaat over de toekomst: iemand bewaart vandaag al je versleutelde verkeer en steelt volgend jaar je sleutel. Omdat de tijdelijke sleutels van toen niet meer bestaan en niet uit die gestolen sleutel te berekenen zijn, blijft het oude verkeer onleesbaar.

### Twee sleutels

Voor authenticatie heeft elk toestel een sleutelpaar. De **private key** is geheim en blijft op het toestel. De **public key** hoort er wiskundig bij en mag iedereen kennen; aan de hand daarvan herkent de andere kant je. Een peer stuurt zijn private key nooit op: hij doet een berekening die alleen met die private key kan, en de ander controleert het resultaat met de public key. Zo is de identiteit **bewezen** zonder het geheim te verraden.

### Authenticatie is niet hetzelfde als autorisatie

Eerst wordt vastgesteld **wie** je bent, daarna **wat** je mag. Stel dat de policy zegt `*:*`: van eender welke bron naar eender welke bestemming en poort. De tunnel is dan even sterk versleuteld als voordien, maar elke aangemelde laptop kan bij de databank en het beheerscherm. Het probleem is dan autorisatie, niet encryptie.

### Wat een VPN niet oplost

Een VPN is een van de beveiligingslagen: ze zorgt voor veilige communicatie over een onvertrouwd netwerk, meer niet. Malware op je laptop zit aan het **eindpunt**, dus vóór de versleuteling, en rijdt gewoon mee door de tunnel.

| Probleem | Wat je erbij nodig hebt |
| --- | --- |
| besmette laptop | patching (updates), **EDR** (Endpoint Detection and Response: software die verdacht gedrag op het toestel opmerkt), isolatie |
| gestolen account | **MFA** (multi-factor authenticatie: naast je wachtwoord nog een tweede bewijs) |
| te brede policy | **least privilege** (alleen de nodige rechten) en negatieve tests (controleren dat wat niet mag, ook echt niet lukt) |
| lekke webtoepassing | patching en hardening (overbodige functies uitzetten en veilig instellen) |

### Test jezelf

<details>
<summary>Welke eigenschap voorkomt dat iemand de inhoud leest?</summary>

- [ ] Forwarding
- [x] Vertrouwelijkheid
- [ ] Autorisatie

Encryptie zorgt daarvoor.

</details>

<details>
<summary>Wat bewaakt integriteit?</summary>

- [ ] Dat DNS werkt
- [x] Dat ongemerkt wijzigen niet lukt
- [ ] Dat het snel gaat

Een gewijzigd pakket wordt verworpen.

</details>

<details>
<summary>Wat is autorisatie?</summary>

- [ ] Het versleutelen van pakketten
- [ ] Het vertalen van adressen
- [x] Bepalen wat een geauthenticeerde peer mag

Eerst wie, dan wat.

</details>

<details>
<summary>Wat blijft geheim op het toestel?</summary>

- [ ] Het IP-adres
- [x] De private key
- [ ] De public key

De public key mag gedeeld worden.

</details>

<details>
<summary>Hoe bewijst een peer zijn identiteit?</summary>

- [ ] Door ze op te sturen
- [x] Door cryptografisch te bewijzen dat hij de private key heeft
- [ ] Met zijn MAC-adres

De sleutel zelf blijft thuis.

</details>

<details>
<summary>Wat doet forward secrecy?</summary>

- [ ] Pakketten doorsturen
- [ ] Namen opzoeken
- [x] Oud verkeer beschermen bij een later sleutellek

Sessiesleutels worden vernieuwd.

</details>

<details>
<summary>Wat voorkomt replaybescherming?</summary>

- [x] Dat oude pakketten opnieuw effect hebben
- [ ] Dat iemand volume ziet
- [ ] Dat wifi wegvalt

Herhalen wordt verworpen.

</details>

<details>
<summary>Helpt encryptie tegen malware op je laptop?</summary>

- [ ] Ja, altijd
- [ ] Alleen bij UDP
- [x] Nee

De malware zit aan het eindpunt.

</details>

<details>
<summary>Een sterk versleutelde tunnel met *:*: wat is het probleem?</summary>

- [ ] Integriteit
- [ ] Encryptie
- [x] Autorisatie

Iedereen mag alles.

</details>

<details>
<summary>Wat is de rol van een VPN?</summary>

- [ ] Alle apps beveiligen
- [ ] Toestellen patchen
- [x] Veilig communiceren over een onvertrouwd netwerk

Het is een van de lagen.

</details>

## 2. Het onveilige netwerk

Zit je op de wifi van een hotel, station of café, dan weet je niet wie dat netwerk beheert, wie er nog op zit en wat er gelogd wordt. Een goede VPN lost dat niet op door het netwerk te vertrouwen, maar door ervan uit te gaan dat het **onbetrouwbaar** is: wie onderweg zit, mag je pakketten zien, vertragen of weggooien, maar niet lezen of ongemerkt aanpassen.

Iemand die tussen jou en de andere kant zit, heet een **man-in-the-middle** (MITM). Dat kan de beheerder van het netwerk zijn of een aanvaller die zich ertussen heeft gewrongen.

### De belangrijkste aanvallen

- **Meeluisteren**: wifi is radio, iedereen in de buurt kan de signalen opvangen. Door de encryptie ziet de luisteraar alleen onleesbare pakketten. Wel zichtbaar blijft de **metadata**: gegevens over het verkeer, zoals de adressen, het tijdstip en de hoeveelheid (het volume). Je SSH-commando's en HTTP-paden zitten binnenin en ziet hij niet.
- **Evil twin**: de aanvaller zet een eigen toegangspunt op met een vertrouwde naam, bijvoorbeeld `Hotel-Gast`, en hoopt dat je daarmee verbindt. Je verkeer loopt dan via hem. De VPN-peers controleren elkaars sleutel, dus hij kan zich niet als je server voordoen.
- **DNS-manipulatie**: **DNS** (Domain Name System) vertaalt namen naar IP-adressen. Een malafide netwerk kan een fout adres teruggeven. Met **Split DNS** gaan vragen over interne namen niet naar de lokale DNS-server van dat netwerk, maar door de tunnel naar de DNS-server van het bedrijf.
- **ARP spoofing**: **ARP** (Address Resolution Protocol) koppelt op een LAN een IP-adres aan een MAC-adres. Een aanvaller liegt dat zijn MAC-adres dat van de gateway is, zodat jouw frames bij hem aankomen. Hij kan ze weggooien of vertragen, maar de inhoud van de tunnel niet lezen.
- **Captive portal**: de aanmeld- of voorwaardenpagina die je bij hotelwifi eerst te zien krijgt. Dit is op zich geen aanval, maar zolang je daar niet door bent, komt de VPN niet naar buiten. Wat je op die pagina invult, gaat niet door de tunnel.

| Aanval | Wat de VPN doet | Wat overblijft |
| --- | --- | --- |
| meeluisteren op wifi | inhoud is versleuteld | adressen, tijdstip, volume |
| namaak-wifi (*evil twin*) | peers controleren elkaar | captive portal, verstoring |
| DNS-manipulatie | Split DNS houdt interne vragen binnen | vragen buiten de VPN |
| ARP spoofing | lezen en wijzigen lukt niet | pakketten droppen kan nog |

### Vier vragen per aanval

"Is dit veilig?" is te vaag. Vraag bij elk scenario apart: wat kan de aanvaller **lezen, afleiden, wijzigen en blokkeren**?

| Man-in-the-middle wil | Lukt dat? | Waarom |
| --- | --- | --- |
| de inhoud lezen | nee | hij heeft de sessiesleutels niet |
| iets afleiden | ja | metadata is zichtbaar |
| ongemerkt wijzigen | nee | de integriteitscontrole faalt en het pakket wordt verworpen |
| zich als peer voordoen | niet zonder de private key | authenticatie steunt op sleutels, niet op DNS of ARP |
| blokkeren | ja | hij zit op het pad en kan alles weggooien |

Een VPN garandeert dus geen **beschikbaarheid**: verstoren kan altijd.

### Test jezelf

<details>
<summary>Wat kan een meeluisteraar op wifi wel zien?</summary>

- [ ] Je SSH-commando's
- [ ] Je HTTP-paden
- [x] Adressen, tijdstip en volume

Metadata blijft zichtbaar.

</details>

<details>
<summary>Wat is een evil twin?</summary>

- [x] Een namaak-wifi met een vertrouwde naam
- [ ] Een tweede router
- [ ] Een dubbele private key

Zo lokt een aanvaller verkeer.

</details>

<details>
<summary>Kan een man-in-the-middle pakketten nog droppen?</summary>

- [ ] Nee
- [ ] Alleen met je private key
- [x] Ja

Beschikbaarheid wordt niet gegarandeerd.

</details>

<details>
<summary>Kan hij de inhoud ongemerkt wijzigen?</summary>

- [ ] Ja
- [ ] Alleen op dinsdag
- [x] Nee

Integriteit wordt gecontroleerd.

</details>

<details>
<summary>Kan hij zich voordoen als je peer?</summary>

- [x] Niet zonder de juiste sleutel
- [ ] Ja, met DNS
- [ ] Ja, met ARP

Authenticatie gebruikt sleutels.

</details>

<details>
<summary>Waartegen helpt Split DNS?</summary>

- [ ] Tegen kabelbreuk
- [ ] Tegen malware
- [x] Dat interne namen bij een lokale resolver belanden

De vragen gaan door de tunnel.

</details>

<details>
<summary>Wat is een captive portal (les 7)?</summary>

- [x] Een aanmeldpagina van een netwerk
- [ ] Een VPN-server
- [ ] Een relay

Vaak bij hotelwifi.

</details>

<details>
<summary>Welke vraag stel je per aanval?</summary>

- [ ] Welke kleur heeft de router
- [x] Wat kan de aanvaller lezen, afleiden, wijzigen en blokkeren
- [ ] Hoeveel kost wifi

Veilig alleen is te vaag.

</details>

<details>
<summary>Vertrouwt een goede VPN het netwerk ertussen?</summary>

- [ ] Ja
- [ ] Alleen kantoorwifi
- [x] Nee

Ze gaat uit van een onbetrouwbaar netwerk.

</details>

<details>
<summary>Wat kan ARP spoofing tegen VPN-inhoud?</summary>

- [ ] De sleutels wijzigen
- [x] Niet lezen, wel verstoren
- [ ] Alles lezen

De inhoud blijft versleuteld.

</details>

## 3. WireGuard, data plane en control plane

**Tailscale** is de VPN-dienst die de cursus gebruikt. Al je toestellen die bij dezelfde Tailscale-omgeving horen, vormen samen een **tailnet**. Voor het eigenlijke vervoer van de pakketten gebruikt Tailscale **WireGuard**: een klein en modern VPN-protocol dat over **UDP** werkt (UDP, User Datagram Protocol, verstuurt losse pakketjes zonder eerst een verbinding op te zetten).

### Cryptokey routing

Een gewone route zegt "dit subnet bereik je via die router". WireGuard koppelt het aan een **sleutel**:

```text
172.16.40.0/24 via peer met public key ABC...
```

| Regel | Wat doet het? |
| --- | --- |
| `172.16.40.0/24 via peer ...` | verkeer voor dat subnet wordt versleuteld voor de peer met die sleutel; en uit die tunnel worden alleen pakketten met een bronadres uit dat subnet aanvaard |

Dat heet **cryptokey routing**: toegelaten adressen en identiteit (de sleutel) horen samen. Stuurt een andere peer een pakket met een bronadres uit `172.16.40.0/24`, dan wordt het geweigerd.

### Handshake en sessiesleutels

Voor er data gaat, doen de peers een **handshake**: een korte uitwisseling waarin ze elkaars identiteit controleren en samen **sessiesleutels** berekenen. Een sessiesleutel is een tijdelijke sleutel waarmee de datapakketten versleuteld worden. Ze wordt om de paar minuten vernieuwd, en dat geeft de forward secrecy uit deel 1.

### Wat WireGuard niet weet

WireGuard beschermt alleen de tunnel. Van welke medewerker een laptop is, wie naar welke dienst mag en welke routes goedgekeurd zijn, weet het niet. Dat regelt de **beheerlaag** erboven. Een **ACL** (Access Control List) is zo'n lijst met regels over wie waarheen mag.

### Twee vlakken

| | Data plane | Control plane |
| --- | --- | --- |
| doet | gebruikerspakketten vervoeren | toestellen, sleutels, policy, routes en DNS verdelen |
| bij Tailscale | WireGuard tussen de toestellen | de centrale coördinatiedienst |
| ziet inhoud | ja, op de eindpunten | niet nodig |

Vergelijk het met een telefooncentrale die je alleen het nummer van de ander geeft: daarna praten jullie rechtstreeks. De **control plane** vertelt elk toestel welke andere toestellen bestaan, wat hun public key is en wat mag. De **data plane** is de weg van de echte pakketten. Versleutelen en ontsleutelen gebeurt op de **eindtoestellen** zelf, want alleen daar zitten de private keys. De control plane en de provider kunnen dus niet meelezen.

### Als de control plane wegvalt

Toestellen bewaren de laatst ontvangen sleutels en regels (ze zitten in de **cache**). Bestaande verbindingen blijven daardoor meestal werken. Nieuwe toestellen aanmelden of de policy wijzigen lukt niet, omdat daarvoor de centrale dienst nodig is.

### Online is niet "het werkt"

Staat een peer als online in de lijst, dan weet je alleen dat de control plane hem ziet. De policy kan de poort nog blokkeren, of de webserver draait niet. Controleer in volgorde: kent de control plane het toestel, is er een datapad, laat de policy de poort toe, en luistert de dienst.

### Test jezelf

<details>
<summary>Welk protocol vervoert het dataverkeer bij Tailscale?</summary>

- [ ] PPTP
- [x] WireGuard
- [ ] Telnet

Het werkt over UDP.

</details>

<details>
<summary>Wat is cryptokey routing?</summary>

- [ ] Sleutels routeren via OSPF
- [x] Toegelaten adressen koppelen aan de sleutel van een peer
- [ ] Wachtwoorden in de routetabel

Route en identiteit horen samen.

</details>

<details>
<summary>Waarvoor dient de handshake?</summary>

- [ ] Een IP-adres kopen
- [x] Sessiesleutels afspreken
- [ ] DNS instellen

Daarna gaan de datapakketten.

</details>

<details>
<summary>Wat doet de control plane?</summary>

- [x] Toestellen, sleutels en policy verdelen
- [ ] Kabels testen
- [ ] Alle gebruikersdata vervoeren

Ze coördineert.

</details>

<details>
<summary>Wat doet de data plane?</summary>

- [x] De echte pakketten vervoeren
- [ ] Tags toekennen
- [ ] Gebruikers aanmaken

Tussen de toestellen zelf.

</details>

<details>
<summary>Moet de control plane de inhoud zien?</summary>

- [x] Nee
- [ ] Ja
- [ ] Alleen DNS-inhoud

Versleuteling gebeurt op de toestellen.

</details>

<details>
<summary>Control plane tijdelijk weg: wat werkt vaak nog?</summary>

- [x] Bestaande verbindingen
- [ ] Policywijzigingen
- [ ] Nieuwe aanmeldingen

Gecachete gegevens blijven.

</details>

<details>
<summary>Regelt WireGuard welke gebruiker eigenaar is?</summary>

- [ ] Ja
- [ ] Alleen met UDP
- [x] Nee, dat doet de beheerlaag

Het beschermt de tunnel.

</details>

<details>
<summary>Een peer is online maar de app werkt niet: wat is waar?</summary>

- [ ] De app werkt zeker
- [x] Online zegt niets over policy of dienst
- [ ] DNS is zeker stuk

Controleer elke laag.

</details>

<details>
<summary>Wie ontsleutelt de pakketten?</summary>

- [ ] De provider
- [ ] De control plane
- [x] De eindtoestellen

Daar zit de sleutel.

</details>

## 4. UDP, NAT en firewalls

### Waarom UDP?

**TCP** (Transmission Control Protocol) zorgt zelf voor betrouwbaarheid: gaat een pakket verloren, dan wacht het en stuurt het opnieuw. **UDP** doet dat niet. Stop je een TCP-verbinding (bijvoorbeeld een download) in een tunnel die zelf ook TCP gebruikt, dan proberen **twee lagen** tegelijk hetzelfde verlies te herstellen. Beide wachten en sturen opnieuw, met haperingen tot gevolg ("TCP in TCP"). Een UDP-tunnel laat het herstel aan de binnenste verbinding over.

Nadeel: sommige gast-, hotel- en bedrijfsnetwerken blokkeren uitgaand UDP. Dan is een omweg (een fallback) nodig.

| Uitgaand | Waarvoor |
| --- | --- |
| UDP (bron standaard 41641) | directe paden naar andere peers |
| UDP naar 3478 | STUN: je publieke adres ontdekken (zie deel 5) |
| TCP naar 443 | control plane en DERP (de relay van Tailscale, zie deel 6) |

### NAT en PAT

Thuis en op kantoor gebruiken toestellen **privéadressen** (zoals `192.168.x.x`) die op het internet niet bestaan. De router heeft een publiek adres en vertaalt. Dat is **NAT** (Network Address Translation). Delen veel toestellen samen **een** publiek adres, dan houdt de router ze uit elkaar met poortnummers: **PAT** (Port Address Translation). De tijdelijke regel die de router daarvoor onthoudt, heet een **NAT mapping**:

```text
192.168.1.50:41641  ->  203.0.113.20:45123
```

| Regel | Wat doet het? |
| --- | --- |
| links | het adres en de poort van de laptop in het thuisnet |
| rechts | wat de buitenwereld ziet; antwoorden daarnaartoe gaan terug naar de laptop |

De mapping ontstaat doordat de laptop **zelf eerst iets naar buiten stuurt**. Blijft het een tijdje stil (bij UDP soms al na een halve minuut), dan wist de router ze. Daarom stuurt een VPN **keepalives**: kleine pakketjes die alleen dienen om de mapping levend te houden.

Sommige routers kiezen voor elke bestemming een **andere** publieke poort. Dat heet een **hard NAT** (of symmetric NAT). Stel: naar server A wordt het poort 45123, naar peer B poort 53784. De poort die je via A ontdekte, klopt dan niet voor B, en een rechtstreekse verbinding wordt veel moeilijker.

### Stateful firewall

Een **firewall** beslist welk verkeer door mag. **Stateful** betekent dat hij bijhoudt welke verbindingen lopen (de "state"). Uitgaand verkeer mag, het bijbehorende antwoord mag terug, maar verkeer dat van buiten komt zonder dat iemand erom vroeg, wordt geblokkeerd.

NAT en firewall zitten vaak in hetzelfde kastje, maar doen iets anders. Vier beslissingen die je uit elkaar moet houden:

| Mechanisme | Beslist |
| --- | --- |
| routing | waarheen het pakket gaat |
| NAT | hoe adres en poort vertaald worden |
| firewall | of het door mag |
| VPN-policy | of deze identiteit de dienst mag gebruiken |

Een pakket kan dus correct gerouteerd en vertaald zijn en toch door de firewall of de policy geweigerd worden.

### Test jezelf

<details>
<summary>Waarom is TCP in TCP onhandig?</summary>

- [x] Twee lagen herstellen tegelijk verlies
- [ ] TCP kan niet versleutelen
- [ ] TCP heeft geen poorten

Dat geeft haperingen.

</details>

<details>
<summary>Wat is het nadeel van UDP als tunnel?</summary>

- [x] Sommige netwerken blokkeren het
- [ ] Het kan niet door NAT
- [ ] Het is altijd trager

Dan is een fallback nodig.

</details>

<details>
<summary>Waarvoor dient uitgaand UDP 3478?</summary>

- [ ] SSH
- [x] STUN
- [ ] DNS

Je publieke endpoint ontdekken.

</details>

<details>
<summary>Wat is een NAT mapping?</summary>

- [ ] Een DNS-record
- [ ] Een vaste VLAN
- [x] Een tijdelijke vertaling van adres en poort

De router onthoudt ze.

</details>

<details>
<summary>Waardoor ontstaat ze meestal?</summary>

- [ ] Door een herstart
- [ ] Door inkomend verkeer
- [x] Door uitgaand verkeer

De interne host begint.

</details>

<details>
<summary>Waarvoor dienen keepalives?</summary>

- [ ] DNS vernieuwen
- [ ] Sleutels wissen
- [x] De NAT-state levend houden

Anders verloopt de mapping.

</details>

<details>
<summary>Wat doet een stateful firewall met ongevraagd inkomend verkeer?</summary>

- [ ] Vertalen naar TCP
- [x] Meestal blokkeren
- [ ] Altijd doorlaten

Alleen antwoorden mogen terug.

</details>

<details>
<summary>Verschil tussen NAT en firewall?</summary>

- [ ] Geen
- [x] NAT vertaalt, firewall beslist of iets mag
- [ ] NAT versleutelt

Vaak in een toestel, toch twee functies.

</details>

<details>
<summary>Wat maakt een hard NAT moeilijk?</summary>

- [x] De publieke poort verschilt per bestemming
- [ ] Hij heeft geen poorten
- [ ] Hij blokkeert TCP 443

De ontdekte poort klopt dan niet.

</details>

<details>
<summary>Wat is PAT?</summary>

- [x] Meerdere hosts delen een publiek IP via poorten
- [ ] Een sleutelsoort
- [ ] Een relayprotocol

Gewoon bij thuisrouters.

</details>

## 5. NAT traversal

Twee laptops zitten elk thuis achter een eigen NAT-router en firewall. Ze kennen elkaars privéadres niet of kunnen er niets mee, want privéadressen zijn over internet onbereikbaar. En geen van beide routers laat ongevraagd verkeer binnen. **NAT traversal** ("door de NAT heen geraken") is de verzameling trucs waarmee ze toch een rechtstreeks pad vinden, zonder NAT uit te zetten.

![Twee laptops achter NAT: rechtstreeks over UDP of via een DERP relay](assets/vpn-nat.svg)

### Stap 1: kandidaten verzamelen

Elk toestel verzamelt **endpoints**: combinaties van adres en poort waarop het misschien bereikbaar is.

- Het **lokale endpoint**, zoals `192.168.1.50:41641`. Dat is nuttig als de andere peer op hetzelfde LAN zit: dan is geen omweg via het internet nodig.
- Het **publieke endpoint**, zoals `203.0.113.20:45123`. Dat kent de laptop zelf niet, want de vertaling gebeurt in de router. Daarvoor dient **STUN** (Session Traversal Utilities for NAT): de client stuurt een pakketje naar een server op internet en die antwoordt "ik zag je komen van dit adres en deze poort". STUN vervoert geen gegevens en opent niets; het is alleen een waarneming.

### Stap 2: hole punching

De toestellen wisselen hun kandidaten uit via de control plane. Daarna sturen ze **beide** UDP-pakketten naar elkaar, ongeveer tegelijk.

```mermaid
sequenceDiagram
    participant A as Laptop A
    participant C as Coordinatie
    participant B as Laptop B
    A->>C: mijn mogelijke adressen
    B->>C: mijn mogelijke adressen
    C-->>A: adressen van B
    C-->>B: adressen van A
    A->>B: UDP (maakt een mapping in NAT A)
    B->>A: UDP (maakt een mapping in NAT B)
    Note over A,B: beide firewalls zien nu verwacht verkeer
    A->>B: WireGuard rechtstreeks
```

Waarom moeten beide eerst zelf sturen? Het eerste pakket van A wordt bij B nog tegengehouden, maar A's eigen router heeft nu onthouden: "A praat met B, antwoorden van B mogen binnen". Als B hetzelfde doet, ontstaat die toestand aan de andere kant ook. Elk pakket van de ander lijkt vanaf dan een antwoord. Er is als het ware een gaatje geprikt in beide firewalls.

Het datapad loopt daarna van A naar B. De control plane hielp alleen adressen uitwisselen en zit er niet tussen.

### Waarom het soms niet lukt

| Oorzaak | Effect |
| --- | --- |
| symmetric (hard) NAT | de via STUN ontdekte poort is voor de peer niet bruikbaar |
| UDP geblokkeerd | geen direct pad mogelijk, want WireGuard gebruikt UDP; een relay is nodig |
| **CGNAT** (Carrier-Grade NAT: de provider doet zelf nog eens NAT, typisch op mobiele netwerken) | je kan die NAT niet instellen |
| dubbele NAT (twee routers na elkaar) | een poort openzetten op de ene helpt niet voor de andere |
| korte UDP-timeout | de mapping verdwijnt snel |

### Wat bewijst een direct pad?

Alleen dat er **nu** een weg is voor **dit paar** toestellen. Het betekent niet dat een van de twee voor iedereen publiek bereikbaar is, en op een ander netwerk kan het resultaat anders zijn.

De opbouw kost even tijd. Zie je bij de eerste meting nog een omweg via een relay, besluit dan nog niets en meet verder.

### Test jezelf

<details>
<summary>Wat probeert NAT traversal?</summary>

- [x] Een direct pad vinden ondanks NAT
- [ ] NAT uitschakelen
- [ ] Verkeer ontsleutelen

Beide kanten zitten vaak achter NAT.

</details>

<details>
<summary>Waar staat STUN voor?</summary>

- [x] Session Traversal Utilities for NAT
- [ ] Secure Tunnel Network
- [ ] Static Translation Unit

Voor endpoint discovery.

</details>

<details>
<summary>Wat vertelt een STUN-server?</summary>

- [ ] Je wachtwoord
- [ ] De inhoud van pakketten
- [x] Welk publiek adres en poort hij ziet

Alleen een observatie.

</details>

<details>
<summary>Waarom sturen beide peers bij hole punching eerst zelf iets?</summary>

- [x] Om state te maken in hun eigen NAT en firewall
- [ ] Om DNS te vullen
- [ ] Om de sleutel te delen

Daarna past het antwoord.

</details>

<details>
<summary>Loopt het directe datapad via de control plane?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen de eerste byte per pakket

Die helpt alleen met adressen.

</details>

<details>
<summary>Wat is CGNAT?</summary>

- [ ] Een VPN-type
- [ ] Een Cisco-protocol
- [x] NAT bij de provider

Je kan hem niet instellen.

</details>

<details>
<summary>Wat gebeurt als UDP volledig geblokkeerd is?</summary>

- [x] Geen direct pad, relay nodig
- [ ] Directe verbinding lukt toch
- [ ] DNS neemt over

WireGuard gebruikt UDP.

</details>

<details>
<summary>Bewijst een direct pad dat een peer altijd publiek bereikbaar is?</summary>

- [x] Nee
- [ ] Alleen bij IPv4
- [ ] Ja

Het geldt nu, voor dit paar.

</details>

<details>
<summary>Wat bereikt een lokaal endpoint beter?</summary>

- [x] Een peer op hetzelfde LAN
- [ ] Een peer in een ander land
- [ ] Een DNS-server

Geen omweg nodig.

</details>

<details>
<summary>Eerste pong via DERP: conclusie?</summary>

- [ ] De VPN is stuk
- [ ] Direct is onmogelijk
- [x] Nog geen, meet verder

De opbouw vraagt tijd.

</details>

## 6. DERP en relays

Lukt een rechtstreekse verbinding niet (of nog niet), dan moet er een tussenstation zijn dat beide kanten wel kunnen bereiken. Zo'n doorgeefluik heet een **relay**. Beide peers verbinden er zelf **uitgaand** naartoe, en dat laten NAT en firewalls toe.

**DERP** (Designated Encrypted Relay for Packets) is de relay van Tailscale: servers op verschillende plaatsen in de wereld (regio's). Ze werken over TCP-poort 443, dezelfde poort als HTTPS, die bijna overal openstaat. Ook als UDP geblokkeerd is, kom je er dus door.

DERP **ontsleutelt niets**. De pakketten zijn al door WireGuard versleuteld op je eigen toestel en worden pas op het andere toestel weer geopend. De relay heeft de sleutels niet en schuift alleen dozen door.

| Type | Weg | Snelheid |
| --- | --- | --- |
| **direct** | toestel naar toestel over UDP | het beste: kortste weg, laagste vertraging |
| **peer relay** | via een ander toestel in je eigen tailnet dat daarvoor is ingesteld | meestal goed, vaak dichterbij dan DERP |
| **DERP** | via een relayserver van Tailscale | meestal trager |

Voorbeeld: twee laptops in Vlaanderen met een relay in een ver land sturen elk pakket heen en weer over een veel langere weg dan nodig. Dat is een **omweg**, en die voel je als vertraging.

### Hoe een pad gekozen wordt

Een nieuwe verbinding **start via DERP**, zodat je meteen kan werken. Ondertussen probeert Tailscale NAT traversal. Lukt dat, dan schakelt het verkeer vanzelf over.

```mermaid
flowchart TD
    A[Nieuw paar] --> B[Meteen bruikbaar via DERP] --> C{Direct gelukt?}
    C -->|ja| D[Direct over UDP]
    C -->|nee| E{Peer relay beschikbaar?}
    E -->|ja| F[Peer relay]
    E -->|nee| G[DERP blijft]
```

Eerst DERP en daarna direct is dus **normaal**. Pas als het verkeer blijvend via een relay loopt, is er iets te onderzoeken. Een direct pad kan later ook terugvallen op een relay, bijvoorbeeld als je van netwerk wisselt.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="nat-traversal" />

### Meten

```text
tailscale ping vdl-web-01
tailscale status
tailscale netcheck
```

| Regel | Wat doet het? |
| --- | --- |
| `tailscale ping vdl-web-01` | stuurt testberichten naar die peer en toont weg en tijd; je ziet eerst `via DERP(...)` en later eventueel `via ip:poort` (dat is direct) |
| `tailscale status` | toont alle peers, en per actieve peer `direct`, `relay <regio>` of `peer-relay` |
| `tailscale netcheck` | onderzoekt je eigen netwerk: werkt UDP, hoe gedraagt de NAT zich, welke relays zijn dichtbij |

Een `pong` is het antwoord op zo'n ping. Doe er meerdere, en noteer bij een meting altijd tijdstip, bronnetwerk, doel en type verbinding; anders kan je twee metingen niet vergelijken. `netcheck` is een momentopname van jouw kant alleen en zegt niet of het met een bepaalde peer direct zal lukken.

### Relay is niet onveilig

De inhoud blijft versleuteld. Een relay is vooral **trager**, en de beheerder ervan ziet metadata: wie verbonden is en hoeveel er passeert. Blokkeer daarom nooit de relays "om direct verkeer te forceren": als direct niet lukt, is er dan niets meer. Wil je direct verkeer, laat dan uitgaand UDP toe en meet opnieuw.

### Test jezelf

<details>
<summary>Waar staat DERP voor?</summary>

- [ ] Dynamic External Relay Proxy
- [x] Designated Encrypted Relay for Packets
- [ ] Direct Encrypted Route Protocol

Een relay van Tailscale.

</details>

<details>
<summary>Ontsleutelt DERP het verkeer?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen HTTP

Het stuurt versleutelde pakketten door.

</details>

<details>
<summary>Waarmee start een nieuwe verbinding?</summary>

- [ ] Via DNS
- [x] Via DERP
- [ ] Altijd direct

Daarna zoekt ze iets beters.

</details>

<details>
<summary>Wat is een peer relay?</summary>

- [ ] Een switchpoort
- [ ] Een publieke DNS
- [x] Een toestel in de tailnet dat doorstuurt

Vaak dichterbij dan DERP.

</details>

<details>
<summary>Welk pad heeft meestal de laagste latency?</summary>

- [ ] DERP
- [ ] Een relay ver weg
- [x] Direct

Geen omweg.

</details>

<details>
<summary>Wat toont tailscale status?</summary>

- [x] Per peer of het direct of via relay loopt
- [ ] De kabelsnelheid
- [ ] Je wachtwoorden

Zo herken je relaygebruik.

</details>

<details>
<summary>Wat toont tailscale netcheck?</summary>

- [ ] De policy
- [x] UDP, NAT-gedrag en relays in je netwerk
- [ ] De inhoud van pakketten

Een momentopname.

</details>

<details>
<summary>Wat toont tailscale ping (les 7)?</summary>

- [ ] De firewallregels
- [ ] De DNS-zone
- [x] De weg naar een peer en de tijd

Meerdere pongs zijn nodig.

</details>

<details>
<summary>Betekent relay dat het onveilig is?</summary>

- [x] Nee, vooral trager en metadata
- [ ] Alleen op hotelwifi
- [ ] Ja

De inhoud blijft versleuteld.

</details>

<details>
<summary>Wat doe je niet om direct verkeer te forceren?</summary>

- [ ] Meten
- [ ] UDP toelaten
- [x] De relays blokkeren

Dan kan alles breken.

</details>

## 7. Wie ziet wat?

Een **observator** is iedereen die iets van je verkeer kan waarnemen. Wat hij ziet, hangt af van **waar** hij staat: voor de versleuteling, onderweg, of na de ontsleuteling.

Twee routes komen vaak terug. Een **subnet router** is een toestel in de tailnet dat ook een gewoon intern netwerk bereikbaar maakt, voor apparaten die zelf geen Tailscale hebben. Een **exit node** is een toestel waarlangs **al** je internetverkeer naar buiten gaat.

| Observator | Ziet wel | Ziet niet |
| --- | --- | --- |
| wifi of LAN | je toestel, buitenste bestemmingen, volume, lokale DNS | wat in de tunnel zit |
| bedrijfsfirewall | gebruiker of toestel, geblokkeerde en toegelaten stromen | de inhoud |
| provider (**ISP**, Internet Service Provider) | publieke adressen, tijdstip, volume | interne adressen en bestanden |
| beheerder van de VPN | toestellen, gebruikers, tags, policy, routes, logs | niet vanzelf de inhoud |
| relay | wie verbonden is, volume | de inhoud |
| subnet router | interne bestemming en poort | HTTPS-inhoud |
| exit node | internetbestemmingen, volume, mogelijk DNS | HTTPS-inhoud |
| eindpunt zelf | alles, na ontsleuteling | |

Een **tag** is een label dat je in Tailscale aan een toestel geeft (bijvoorbeeld `server`) om regels op te baseren. **HTTPS** is webverkeer met een eigen versleuteling bovenop, dus ook na de tunnel blijft de inhoud daarvan dicht.

Encryptie haalt zichtbaarheid niet weg, ze **verdeelt** ze anders. En uit metadata kan je veel afleiden: elke nacht een grote upload naar dezelfde peer is waarschijnlijk een back-up.

### Capture als bewijs

Een **packet capture** is een opname van pakketten, bijvoorbeeld met Wireshark. Het resultaat hangt af van de **interface** (netwerkaansluiting) waarop je meet. Tailscale maakt op je toestel een virtuele netwerkkaart aan.

| Waar je meet | Je ziet |
| --- | --- |
| op de Tailscale-interface | het gewone verkeer (HTTP, SSH), want het is al ontsleuteld |
| op de fysieke wifikaart | versleutelde UDP-pakketten naar de peer of relay |

Zie je op de Tailscale-interface leesbare inhoud, dan is dat normaal en geen bewijs dat de VPN niet versleutelt.

### Split en full tunnel

Bij **split tunnel** gaat alleen het verkeer voor interne netwerken door de VPN. Bij **full tunnel** gaat alles erdoor, via een exit node.

| | Split tunnel | Full tunnel (exit node) |
| --- | --- | --- |
| door de VPN | alleen interne netwerken | alles |
| lokaal netwerk ziet | je gewone websites | vooral VPN-verkeer |
| metadata bij de VPN-uitgang | weinig | veel |

Een full tunnel maakt je **niet anoniem**: het zicht verhuist van de wifi naar de exit node en wie die beheert. Kijk ook naar **IPv6**: stuurt de tunnel alleen IPv4 om en gaat IPv6 nog rechtstreeks buiten, dan lekt een deel van je verkeer en klopt je belofte niet.

### DNS en SNAT

DNS-vragen die buiten de VPN gaan, verraden welke systemen je zoekt, ook al is de verbinding erna versleuteld. Split DNS houdt interne namen binnen.

**SNAT** (Source NAT) vervangt het bronadres van een pakket. Doet een subnet router dat, dan ziet de interne server in zijn logs het adres van **de router** in plaats van dat van de echte client. Dat maakt de routing eenvoudig (de server moet de tailnetadressen niet kennen), maar je kan minder goed nagaan wie het was.

### Test jezelf

<details>
<summary>Wat ziet een provider normaal niet?</summary>

- [x] Bestanden in de tunnel
- [ ] Je publieke IP
- [ ] Het volume

De inhoud is versleuteld.

</details>

<details>
<summary>Wat ziet de VPN-beheerder?</summary>

- [x] Toestellen, gebruikers, tags en policy
- [ ] Niets
- [ ] Alle plaintext vanzelf

Vertrouwen verschuift.

</details>

<details>
<summary>Wat ziet een relay?</summary>

- [x] Verbonden toestellen en volume
- [ ] SSH-commando's
- [ ] HTTP-headers

Alleen metadata.

</details>

<details>
<summary>Wat zie je op de fysieke interface?</summary>

- [ ] De HTTP-request
- [ ] De SSH-sessie
- [x] Versleutelde buitenste pakketten

Binnenin is verborgen.

</details>

<details>
<summary>Wat zie je op de Tailscale-interface?</summary>

- [ ] Alleen ruis
- [ ] Niets
- [x] Het verkeer na ontsleuteling

Dat is normaal aan een eindpunt.

</details>

<details>
<summary>Wat ziet een exit node?</summary>

- [ ] Niets
- [ ] De inhoud van alle HTTPS
- [x] Internetbestemmingen en volume

Ze neemt de zichtbaarheid over.

</details>

<details>
<summary>Maakt full tunnel je anoniem?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen met IPv6

Vertrouwen verschuift alleen.

</details>

<details>
<summary>Wat ziet een server bij SNAT op de subnet router?</summary>

- [ ] Geen adres
- [ ] Het Tailscale-adres van de client
- [x] Het adres van de router

Minder traceerbaar.

</details>

<details>
<summary>Waarom moet je bij full tunnel IPv6 nakijken?</summary>

- [ ] IPv6 kan niet versleuteld
- [x] Het kan buiten de tunnel blijven gaan
- [ ] IPv6 heeft geen DNS

Dan lekt verkeer.

</details>

<details>
<summary>Wat kan je uit metadata afleiden?</summary>

- [x] Bijvoorbeeld dat er een back-up loopt
- [ ] De bestandsinhoud
- [ ] Het wachtwoord

Volume en tijd zeggen veel.

</details>

## 8. Port forwarding en performance

Wil je dat een toestel van buiten rechtstreeks bereikbaar is, dan kan je op de router een **poort openzetten**. Wat van buiten op die poort binnenkomt, gaat dan naar een vast intern toestel, ook zonder dat dat eerst zelf iets stuurde.

### Drie manieren

| Manier | Wie regelt het | Risico |
| --- | --- | --- |
| **UPnP**, **NAT-PMP**, **PCP** | het toestel vraagt het zelf aan de router | ongewilde openingen |
| handmatige port forwarding | de beheerder | vergeten regel |
| alleen hostfirewall | op het toestel | helpt niet tegen NAT |

UPnP (Universal Plug and Play), NAT-PMP (NAT Port Mapping Protocol) en PCP (Port Control Protocol) zijn protocollen waarmee een programma de router automatisch om een opening vraagt. Handig, maar dan kan ook ongewenste software dat doen. Een **hostfirewall** draait op het toestel zelf; daar iets toelaten verandert niets aan wat de router ervoor doet.

```text
WAN UDP 41641 -> 192.168.1.50 UDP 41641
```

| Regel | Wat doet het? |
| --- | --- |
| `WAN UDP 41641 -> ...` | alles wat van buiten (de WAN-kant) op UDP 41641 aankomt, gaat naar dat ene interne toestel |

Achter **CGNAT** helpt dit niet: de NAT bij de provider blijft ervoor staan en die kan je niet instellen.

### Zinvol of niet?

| Toestel | Forwarding? |
| --- | --- |
| laptop van een medewerker | nee: wisselend netwerk |
| vaste subnet router, exit node | soms |
| site-to-site gateway (verbindt twee vestigingen) | vaak |
| tijdelijke test-VM | liever niet |

```mermaid
flowchart TD
    A{Traag?} -->|nee| B[Niets wijzigen]
    A -->|ja| C{Blijvend via relay?}
    C -->|nee| D[Zoek verlies, MTU, CPU of toepassing]
    C -->|ja| E{Vast en beheerd toestel?}
    E -->|nee| F[Relay aanvaarden]
    E -->|ja| G[Kleine UDP-opening en voor en na meten]
```

Forwarding gaat over bereikbaarheid en snelheid, **niet over wie mag**: de VPN-policy blijft nodig. Schrijf bij elke regel een **eigenaar en een reviewdatum** (wanneer kijken we of ze nog nodig is), anders blijft ze voor altijd staan.

### Performance meten

| Begrip | Betekenis |
| --- | --- |
| latency (**RTT**, Round-Trip Time) | tijd heen en terug |
| throughput | hoeveelheid data per seconde |
| jitter | hoe sterk de vertraging schommelt; hinderlijk bij spraak en video |
| packet loss | het deel van de pakketten dat verloren gaat |
| **MTU** (Maximum Transmission Unit) | grootste pakket dat over een link kan |

Kijk bij traagheid **eerst** of het pad direct of via een relay loopt, anders gok je. De throughput wordt bepaald door de **traagste schakel**. Rekenvoorbeeld: laptop A kan 100 Mbit/s uploaden, de relay haalt 40 Mbit/s en laptop B kan 300 Mbit/s downloaden. Je haalt dan hoogstens 40 Mbit/s; een bestand van 500 MB (4000 Mbit) duurt minstens 100 seconden.

Een tunnel plakt extra headers rond elk pakket, waardoor er minder ruimte overblijft voor je data. Staat de MTU verkeerd, dan werken kleine pings, maar blijven grote downloads hangen omdat de volle pakketten niet door geraken.

> [!NOTE]
> **Extra** (niet uit de cursus)
> WireGuard voegt ongeveer 60 tot 80 byte toe per pakket (IPv4 of IPv6 als buitenkant). Bij een netwerk-MTU van 1500 blijft er dus zo'n 1420 over; Tailscale gebruikt standaard 1280 om aan de veilige kant te blijven.

Meet voor en na met dezelfde toestellen en duur, verander **een** ding, en test daarna ook dat verboden diensten nog steeds geweigerd worden. Zet nooit `allow any any` (alles mag van overal naar overal) om snelheid te testen.

### Test jezelf

<details>
<summary>Wat doet UPnP?</summary>

- [ ] Verkeer versleutelen
- [ ] DNS regelen
- [x] Toestellen zelf een poortopening laten vragen

Handig maar riskant.

</details>

<details>
<summary>Voor welk toestel is forwarding soms zinvol?</summary>

- [x] Een vaste subnet router
- [ ] Een tijdelijke test-VM
- [ ] Een laptop onderweg

Vaste, beheerde infrastructuur.

</details>

<details>
<summary>Helpt forwarding op je router achter CGNAT?</summary>

- [x] Nee
- [ ] Ja
- [ ] Alleen voor TCP

De NAT bij de provider blijft.

</details>

<details>
<summary>Wat meet je eerst bij traagheid?</summary>

- [ ] De kleur van de kabel
- [ ] Het aantal gebruikers in DNS
- [x] Of het pad direct of relayed is

Anders gok je.

</details>

<details>
<summary>Wat bepaalt de haalbare throughput?</summary>

- [x] De traagste schakel in het pad
- [ ] De naam van de peer
- [ ] Altijd de server

Alles in de keten telt.

</details>

<details>
<summary>Wat is jitter?</summary>

- [x] Schommeling in de vertraging
- [ ] De grootste pakketmaat
- [ ] Verlies van sleutels

Hinderlijk voor spraak.

</details>

<details>
<summary>Kleine pings werken maar downloads hangen: verdacht?</summary>

- [ ] De naam van de router
- [x] MTU
- [ ] DNS

Tunneloverhead verkleint de ruimte.

</details>

<details>
<summary>Wat controleer je na een nieuwe opening?</summary>

- [x] Dat verboden diensten geweigerd blijven
- [ ] Niets
- [ ] Alleen de snelheid

De autorisatie mag niet veranderen.

</details>

<details>
<summary>Wat hoort bij een forwardingregel?</summary>

- [ ] allow any any
- [ ] Geen logging
- [x] Eigenaar en reviewdatum

Anders blijft ze vergeten staan.

</details>

<details>
<summary>Is forwarding een vervanging voor VPN-policy?</summary>

- [ ] Ja
- [ ] Alleen voor exit nodes
- [x] Nee

Het gaat om bereikbaarheid en snelheid.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| NAT, PAT | Network / Port Address Translation | adressen en poorten vertalen |
| CGNAT | Carrier-Grade NAT | NAT bij de provider |
| STUN | Session Traversal Utilities for NAT | je publieke adres en poort ontdekken |
| DERP | Designated Encrypted Relay for Packets | relay van Tailscale |
| UPnP, NAT-PMP, PCP | port mapping-protocollen | de router om een opening vragen |
| EDR | Endpoint Detection and Response | bewaking van eindpunten |
| RTT | Round-Trip Time | heen-en-terugtijd |
| MTU | Maximum Transmission Unit | grootste pakket |
| SNI | Server Name Indication | servernaam die bij TLS zichtbaar is |
| VPN | Virtual Private Network | versleutelde verbinding over een vreemd netwerk |
| MFA | Multi-Factor Authentication | naast het wachtwoord een tweede bewijs |
| TCP, UDP | Transmission Control / User Datagram Protocol | transport met of zonder herstel van verlies |
| DNS | Domain Name System | namen vertalen naar IP-adressen |
| ARP | Address Resolution Protocol | IP-adres koppelen aan MAC-adres op het LAN |
| MITM | Man-in-the-middle | iemand die tussen twee peers zit |
| ACL | Access Control List | regels over wie waarheen mag |
| SNAT | Source NAT | het bronadres vervangen |
| ISP | Internet Service Provider | je internetprovider |

## Kort overzicht

- Encryptie, integriteit, authenticatie en autorisatie zijn vier verschillende dingen.
- De control plane regelt, de data plane vervoert.
- NAT traversal zoekt een direct pad; lukt dat niet, dan is er een relay.
- Een relay is trager, niet automatisch onveiliger.
- Iedere observator ziet iets anders; metadata blijft altijd.
- Poorten open je klein, bewust, gemeten en met een einddatum.
