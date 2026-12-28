# Les 7: VPN security en NAT traversal

Waarom is een VPN veilig op een netwerk dat je niet vertrouwt, en welke weg volgen de pakketten echt? Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 7 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch7). De workshops en opdrachten staan daar, niet hier.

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

| Eigenschap | Vraag |
| --- | --- |
| **vertrouwelijkheid** (encryptie) | kan iemand de inhoud lezen? |
| **integriteit** | kan iemand ongemerkt iets wijzigen? |
| **authenticatie** | spreek ik met de juiste peer? |
| **autorisatie** | mag die peer deze dienst gebruiken? |
| **replaybescherming** | kan een oud pakket opnieuw effect hebben? |
| **forward secrecy** | blijft oud verkeer veilig als later een sleutel lekt? |

De ene eigenschap vervangt de andere niet. Een tunnel kan perfect versleuteld zijn en toch iedereen overal binnenlaten.

Bij authenticatie heeft elk toestel een **private key** (geheim, blijft op het toestel) en een **public key** (mag gedeeld worden). Een peer toont zijn private key niet: hij **bewijst** dat hij ze heeft.

Een VPN maakt ook niets anders betrouwbaar:

| Probleem | Wat je erbij nodig hebt |
| --- | --- |
| besmette laptop | patching, EDR, isolatie |
| gestolen account | MFA |
| te brede policy | least privilege en negatieve tests |
| lekke webtoepassing | patching en hardening |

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

| Aanval | Wat de VPN doet | Wat overblijft |
| --- | --- | --- |
| meeluisteren op wifi | inhoud is versleuteld | adressen, tijdstip, volume |
| namaak-wifi (*evil twin*) | peers controleren elkaar | captive portal, verstoring |
| DNS-manipulatie | Split DNS houdt interne vragen binnen | vragen buiten de VPN |
| ARP spoofing | lezen en wijzigen lukt niet | pakketten droppen kan nog |

Een **man-in-the-middle** kan dus zien dát er verkeer is en het blokkeren, maar niet lezen, wijzigen of zich voordoen als peer. Vraag bij elk scenario apart: wat kan de aanvaller **lezen, afleiden, wijzigen en blokkeren**?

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

Tailscale vervoert de pakketten met **WireGuard**: klein, modern, over UDP.

### Cryptokey routing

Een gewone route zegt "dit subnet via die router". WireGuard koppelt het aan een sleutel:

```text
172.16.40.0/24 via peer met public key ABC...
```

| Regel | Wat doet het? |
| --- | --- |
| `172.16.40.0/24 via peer ...` | verkeer voor dat subnet gaat naar, en mag alleen komen van, de peer met die sleutel |

Na een **handshake** hebben beide kanten **sessiesleutels**, die regelmatig vernieuwd worden.

WireGuard beschermt de tunnel. Wie de gebruiker is, welke ACL's gelden en welke routes goedgekeurd zijn, regelt de beheerlaag.

### Twee vlakken

| | Data plane | Control plane |
| --- | --- | --- |
| doet | gebruikerspakketten vervoeren | toestellen, sleutels, policy, routes en DNS verdelen |
| bij Tailscale | WireGuard tussen de toestellen | de centrale coördinatiedienst |
| ziet inhoud | ja, op de eindpunten | niet nodig |

Valt de control plane even weg, dan blijven bestaande verbindingen meestal werken; nieuwe aanmeldingen en policywijzigingen niet.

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

Zet je TCP in een TCP-tunnel, dan proberen **twee lagen** tegelijk verlies te herstellen. Dat geeft haperingen. UDP laat het herstel aan de toepassing over.

Nadeel: sommige netwerken blokkeren uitgaand UDP.

| Uitgaand | Waarvoor |
| --- | --- |
| UDP (bron standaard 41641) | directe paden |
| UDP naar 3478 | STUN |
| TCP naar 443 | control plane en DERP |

### NAT mapping

Thuis delen toestellen een publiek adres via **PAT**. De router onthoudt tijdelijk de vertaling:

```text
192.168.1.50:41641  ->  203.0.113.20:45123
```

| Regel | Wat doet het? |
| --- | --- |
| links | het adres en de poort van de laptop in het thuisnet |
| rechts | wat de buitenwereld ziet; antwoorden daarnaartoe gaan terug naar de laptop |

De mapping ontstaat door **uitgaand** verkeer en verdwijnt na een tijd stilte. Daarom sturen VPN's **keepalives**. Sommige NAT's kiezen per bestemming een andere publieke poort (*hard NAT*); dat maakt een direct pad veel moeilijker.

### Stateful firewall

Uitgaand mag, antwoorden mogen terug, ongevraagd inkomend niet.

| Mechanisme | Beslist |
| --- | --- |
| routing | waarheen |
| NAT | hoe adres en poort vertaald worden |
| firewall | of het door mag |
| VPN-policy | of deze identiteit de dienst mag gebruiken |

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

Twee laptops zitten allebei achter NAT. Hun privéadressen zijn over internet onbruikbaar en geen van beide heeft een open poort.

![Twee laptops achter NAT: rechtstreeks over UDP of via een DERP relay](assets/vpn-nat.svg)

### Stap 1: je eigen publieke adres ontdekken

Met **STUN** vraagt een client aan een server op internet: "van welk adres en welke poort zie jij mijn pakket komen?" STUN vervoert geen gegevens en opent niets.

### Stap 2: hole punching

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

Omdat beide kanten eerst zelf iets sturen, lijkt het antwoord van de ander toegelaten verkeer.

### Waarom het soms niet lukt

| Oorzaak | Effect |
| --- | --- |
| symmetric (hard) NAT | ontdekte poort is voor de peer niet bruikbaar |
| UDP geblokkeerd | geen direct pad mogelijk |
| **CGNAT** (NAT bij de provider) | je kan die NAT niet instellen |
| dubbele NAT | port mapping bereikt alleen de eerste |
| korte UDP-timeout | mapping verdwijnt snel |

Een direct pad bewijst alleen dat er **nu** een weg is voor **dit paar**.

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

**DERP** (*Designated Encrypted Relay for Packets*) stuurt versleutelde pakketten door. Het ontsleutelt niets.

| Type | Weg | Snelheid |
| --- | --- | --- |
| **direct** | toestel naar toestel | het beste |
| **peer relay** | via een ander toestel in de tailnet | meestal goed |
| **DERP** | via een relayserver | meestal trager |

Een nieuwe verbinding **start via DERP** en zoekt intussen iets beters:

```mermaid
flowchart TD
    A[Nieuw paar] --> B[Meteen bruikbaar via DERP] --> C{Direct gelukt?}
    C -->|ja| D[Direct over UDP]
    C -->|nee| E{Peer relay beschikbaar?}
    E -->|ja| F[Peer relay]
    E -->|nee| G[DERP blijft]
```

```text
tailscale ping vdl-web-01
tailscale status
tailscale netcheck
```

| Regel | Wat doet het? |
| --- | --- |
| `tailscale ping vdl-web-01` | pingt herhaaldelijk; je ziet eerst `via DERP(...)` en later eventueel `via ip:poort` |
| `tailscale status` | toont per peer `direct`, `relay <regio>` of `peer-relay` |
| `tailscale netcheck` | toont of UDP werkt, hoe de NAT zich gedraagt en welke relays dichtbij zijn |

Eerst DERP en daarna direct is **normaal**. Noteer bij een meting altijd tijdstip, bronnetwerk, doel en type verbinding.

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

| Observator | Ziet wel | Ziet niet |
| --- | --- | --- |
| wifi of LAN | je toestel, buitenste bestemmingen, volume, lokale DNS | wat in de tunnel zit |
| bedrijfsfirewall | gebruiker of toestel, geblokkeerde en toegelaten stromen | de inhoud |
| provider | publieke adressen, tijdstip, volume | interne adressen en bestanden |
| beheerder van de VPN | toestellen, gebruikers, tags, policy, routes, logs | niet vanzelf de inhoud |
| relay | wie verbonden is, volume | de inhoud |
| subnet router | interne bestemming en poort | HTTPS-inhoud |
| exit node | internetbestemmingen, mogelijk DNS | HTTPS-inhoud |
| eindpunt zelf | alles, na ontsleuteling | |

Encryptie haalt zichtbaarheid niet weg, ze **verdeelt** ze anders. En uit metadata kan je veel afleiden: veel upload naar een vaste peer is waarschijnlijk een back-up.

### Capture als bewijs

| Waar je meet | Je ziet |
| --- | --- |
| op de Tailscale-interface | het gewone verkeer, na ontsleuteling |
| op de wifikaart | versleutelde UDP-pakketten naar de peer of relay |

### Split en full tunnel

| | Split tunnel | Full tunnel (exit node) |
| --- | --- | --- |
| door de VPN | alleen interne netwerken | alles |
| lokaal netwerk ziet | je gewone websites | vooral VPN-verkeer |
| metadata bij de VPN-uitgang | weinig | veel |

Kijk bij full tunnel ook naar **IPv6**: gaat dat er nog buiten, dan klopt je belofte niet. Een VPN maakt je niet anoniem.

### DNS en SNAT

DNS-vragen buiten de VPN verraden welke systemen je zoekt. Split DNS houdt interne namen binnen. Doet een subnet router **SNAT**, dan ziet de server in zijn logs de router in plaats van de echte client.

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

### Drie manieren om een poort te openen

| Manier | Wie regelt het | Risico |
| --- | --- | --- |
| UPnP, NAT-PMP, PCP | het toestel vraagt het zelf aan de router | ongewilde openingen |
| handmatige port forwarding | de beheerder | vergeten regel |
| alleen hostfirewall | op het toestel | helpt niet tegen NAT |

```text
WAN UDP 41641 -> 192.168.1.50 UDP 41641
```

| Regel | Wat doet het? |
| --- | --- |
| `WAN UDP 41641 -> ...` | alles wat van buiten op UDP 41641 aankomt, gaat naar dat ene interne toestel |

### Zinvol of niet?

| Toestel | Forwarding? |
| --- | --- |
| laptop van een medewerker | nee: wisselend netwerk |
| subnet router, exit node | soms |
| site-to-site gateway | vaak |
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

Achter **CGNAT** helpt forwarding op je eigen router niet.

### Performance meten

| Begrip | Betekenis |
| --- | --- |
| latency (RTT) | tijd heen en terug |
| throughput | hoeveelheid per seconde; de traagste schakel bepaalt ze |
| jitter | hoe sterk de vertraging schommelt |
| MTU | grootste pakket; een tunnel maakt de ruimte kleiner |

Werken kleine pings maar blijven grote downloads hangen, denk dan aan de **MTU**.

> [!NOTE]
> **Extra** (niet uit de cursus)
> WireGuard voegt ongeveer 60 tot 80 byte toe per pakket. Bij een netwerk-MTU van 1500 blijft er dus zo'n 1420 over; Tailscale gebruikt standaard 1280 om aan de veilige kant te blijven.

Meet voor en na met dezelfde toestellen en duur, verander **een** ding, en test ook dat verboden diensten nog steeds geweigerd worden. Nooit `allow any any` om snelheid te testen.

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

## Kort overzicht

- Encryptie, integriteit, authenticatie en autorisatie zijn vier verschillende dingen.
- De control plane regelt, de data plane vervoert.
- NAT traversal zoekt een direct pad; lukt dat niet, dan is er een relay.
- Een relay is trager, niet automatisch onveiliger.
- Iedere observator ziet iets anders; metadata blijft altijd.
- Poorten open je klein, bewust, gemeten en met een einddatum.
