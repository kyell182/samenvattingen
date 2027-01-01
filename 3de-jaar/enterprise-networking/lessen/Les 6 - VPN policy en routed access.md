# Les 6: VPN policy en routed access

Les 5 ging over de vraag of je het doel kan **bereiken**. Deze les gaat over de vraag of je het **mag**. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 6 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch6). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 6](../samenvattingen/Hoofdstuk%206%20-%20VPN%20policy%20en%20routed%20access%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn adressen zijn verzonnen voor deze les.

**Na deze les kan je:**

- bereikbaarheid en autorisatie onderscheiden;
- een Tailscale-policy lezen en schrijven;
- users, groups en tags juist gebruiken;
- een server veilig aanmelden met een auth key;
- Tailscale SSH met zijn twee lagen instellen;
- een subnet router beperken en troubleshooten;
- bewijzen wat wel en niet mag.

## De route door deze les

```mermaid
flowchart TD
    A[1. Bereiken of mogen] --> B[2. De policy file] --> C[3. Users, groups en tags] --> D[4. Auth keys] --> E[5. ACL's]
    E --> F[6. Tailscale SSH] --> G[7. Subnet router] --> H[8. DNS en exit node] --> I[9. Lagen, levensloop en testen]
```

## 1. Bereiken of mogen?

In les 5 bouwde je met **Tailscale** een privénetwerk (een **tailnet**) over het internet: een **VPN**, met een versleutelde **tunnel** tussen je toestellen. Werkt die tunnel, dan weet je dat er een pad is. Over rechten zegt dat niets: een gestolen laptop of een vergeten testmachine kan perfect verbonden zijn. De juiste vraag is daarom: **mag deze identiteit, vanaf dit toestel, naar deze dienst op dit protocol en deze poort, en blijft al de rest dicht?**

Een **protocol** is de afspraak waarmee wordt gecommuniceerd (vaak **TCP** of **UDP**), een **poort** is het nummer van de dienst op de bestemming: 80 voor HTTP, 443 voor HTTPS, 22 voor SSH (beheer via de opdrachtregel), 53 voor DNS (namen opzoeken).

| Een route beantwoordt | Een access policy beantwoordt |
| --- | --- |
| **waarheen** gaat het pakket? | **mag** het? |

Een **route** is een regel in een routingtabel: "voor dit netwerk ga je langs daar". Een **access policy** is de verzameling toegangsregels. Een route naar `172.16.40.0/24` (de 256 adressen van het servernetwerk) geeft je dus niet het recht om elk toestel daar te gebruiken.

Een **stroom** (*flow*) is een verbinding van een bron naar een doel. Stel voor elke stroom vier vragen: wie start, naar wat, welk protocol en welke poort, en waarom? De reden staat niet in de regel zelf, maar zonder reden kan je later niet beoordelen of de regel weg mag.

### ZTNA

Bij een klassieke VPN voelde verbinden als een virtuele netwerkkabel: verbonden is binnen, en dan stond vaak een heel netwerk open. **ZTNA** (*Zero Trust Network Access*) vertrekt omgekeerd: niemand wordt "binnen" gezet. Je krijgt alleen toegang tot een bepaalde dienst die uitdrukkelijk is toegelaten, op basis van gebruiker, toestel en doel. Aanmelden met een tweede factor (**MFA**) is goed, maar maakt daarna niet alles toegelaten. En een product maakt ZTNA niet vanzelf waar: ook in Tailscale kan je "iedereen mag alles" schrijven. Wie de regels ontwerpt, bepaalt het resultaat.

### Twee vormen van toegang

![Directe toegang tot een getagde VM en routed access via een subnet router](assets/vpn-policy.svg)

| | Direct device access | Routed access |
| --- | --- | --- |
| Tailscale op het doel | ja | niet nodig |
| policy wijst naar | toestel of tag | IP-adres of subnet |
| extra onderdeel | geen | subnet router |

Bij **direct device access** draait Tailscale op het doel zelf, bijvoorbeeld een **VM** (virtuele machine) met een webserver. Een **tag** is een rol-etiket op zo'n toestel (onderdeel 3). Bij **routed access** draait er geen Tailscale op het doel: een **subnet router** is een Tailscale-toestel dat het verkeer doorstuurt naar het netwerk erachter. Een exit node is nog iets anders: die stuurt internetverkeer naar buiten.

### De gewenste stromen eerst

| Bron | Doel | Dienst | Verwacht |
| --- | --- | --- | --- |
| laptop | web-VM | tcp 80 | allow |
| laptop | web-VM | tcp 443 | deny |
| laptop | intranet | tcp 443 | allow |
| laptop | intranet | tcp 22 | deny |
| laptop | DNS | udp 53 | allow |

*Allow* is toelaten, *deny* weigeren. Schrijf die tabel **voor** je configureert. Anders pas je achteraf je verwachting aan aan wat toevallig werkt.

### Wat bewijst een test?

`curl` is een programma dat vanaf de opdrachtregel een webpagina opvraagt. Slaagt `curl` naar de web-VM, dan werkt precies die ene stroom. Het zegt niet dat poort 22 dicht is, niet dat het intranet afgeschermd is en niet dat de policy klopt: met een regel "alles mag" slaagt dezelfde test ook. Test daarom altijd ook wat **niet** mag.

### Test jezelf

<details>
<summary>Wat beantwoordt een access policy?</summary>

- [ ] Hoe snel de verbinding is
- [x] Of een stroom toegelaten is
- [ ] Waarheen een pakket gaat

Een route zegt alleen waarheen.

</details>

<details>
<summary>Geeft een route naar een subnet toegang tot alle hosts daarin?</summary>

- [ ] Alleen bij TCP
- [x] Nee, de policy beslist per stroom
- [ ] Ja, altijd

Bereikbaar is niet hetzelfde als toegelaten.

</details>

<details>
<summary>Waar staat ZTNA voor?</summary>

- [ ] Zone Traffic Network Address
- [ ] Zentral Tunnel Name Access
- [x] Zero Trust Network Access

Toegang wordt per stroom toegekend.

</details>

<details>
<summary>Wat is de ZTNA-reflex?</summary>

- [ ] Iedereen mag na MFA alles
- [x] Toegang tot een specifieke dienst voor een bepaalde identiteit
- [ ] Verbonden is binnen

Geen algemeen binnen.

</details>

<details>
<summary>Welke vier vragen stel je per stroom?</summary>

- [ ] Welke kabel, kleur, lengte en prijs
- [x] Wie, naar wat, welke poort en waarom
- [ ] Alleen het IP-adres

De reden hoort erbij.

</details>

<details>
<summary>Waarom maak je de verwachte stromen vooraf?</summary>

- [ ] Omdat Tailscale dat afdwingt
- [ ] Om sneller te typen
- [x] Zodat je de test niet aan het resultaat aanpast

Zo is de test controleerbaar.

</details>

<details>
<summary>Wat is routed access?</summary>

- [x] Via een router een toestel zonder Tailscale bereiken
- [ ] Internet via een exit node
- [ ] Rechtstreeks een getagde VM bereiken

De subnet router staat ertussen.

</details>

<details>
<summary>Waar wijst de policy bij direct device access naar?</summary>

- [ ] Een kabel
- [ ] Een VLAN-poort
- [x] Een toestel of tag

Het doel draait zelf Tailscale.

</details>

<details>
<summary>Maakt Tailscale een ontwerp vanzelf zero trust?</summary>

- [ ] Alleen met MagicDNS
- [ ] Ja
- [x] Nee, je kan ook alles toelaten

De ontwerper bepaalt de regels.

</details>

<details>
<summary>Wat bewijst een geslaagde curl?</summary>

- [ ] Dat al de rest dicht is
- [ ] Dat de policy volledig klopt
- [x] Alleen dat die ene stroom werkt

Test daarom ook wat niet mag.

</details>

## 2. De policy file

Tailscale bewaart alle toegangsregels van een tailnet in een centraal bestand, de **policy file**. Je past ze op een plaats aan, niet toestel per toestel. Het formaat is **HuJSON**: **JSON** (een tekstnotatie met `"naam": waarde`, lijsten tussen `[ ]` en blokken tussen `{ }`) waarin ook commentaar en een komma na het laatste element mogen. Zo kan je bij een regel noteren waarom ze bestaat. Het is geen database en niet versleuteld.

| Sectie | Dient voor |
| --- | --- |
| `groups` | gebruikers bundelen |
| `hosts` | een leesbare naam voor een IP-adres of subnet |
| `tagOwners` | wie welke tag mag toekennen |
| `acls`, `grants` | netwerktoegang |
| `ssh` | wie Tailscale SSH mag gebruiken |
| `autoApprovers` | aangeboden routes en exit nodes automatisch goedkeuren |
| `tests`, `sshTests` | verwachtingen die moeten blijven kloppen |

De sectie `hosts` is alleen een afkorting binnen de policy file: ze maakt geen DNS-namen en geen toestellen aan. De sectie `tests` bevat voorbeelden als "dit moet mogen, dat niet"; klopt er een niet meer, dan wordt je wijziging geweigerd (onderdeel 5).

### Hoe de regels afgedwongen worden

```mermaid
flowchart TD
    P[Policy file, centraal] --> C[Control plane maakt filterregels]
    C --> A[Laptop]
    C --> B[Server: filtert inkomend verkeer]
    A -->|gegevens| B
```

De **control plane** (het centrale deel van Tailscale) vertaalt de policy naar filterregels en stuurt ze naar de toestellen. Die filteren de pakketten **zelf**. Je gegevens hoeven dus niet langs een centrale firewall of langs de control plane, en de DNS-server speelt er geen rol in.

### De valkuil van de standaardpolicy

Een nieuwe of nooit aangepaste tailnet kan een policy hebben die **alles toelaat**, om gemakkelijk te kunnen starten. Pas als je zelf toegangsregels in `acls` of `grants` zet, geldt **deny by default**: alleen wat een regel toelaat, mag. Veronderstel dus nooit dat iets geblokkeerd is omdat jij er geen regel voor schreef. Controleer de volledige policy en doe een test die moet mislukken.

### ACL's en grants

Er zijn twee schrijfwijzen voor netwerktoegang. Een **ACL** (*Access Control List*) is de oorspronkelijke, een **grant** de nieuwere.

```json
{ "action": "accept", "src": ["autogroup:member"], "dst": ["tag:webserver:80"] }
{ "src": ["autogroup:member"], "dst": ["tag:webserver"], "ip": ["tcp:80"] }
```

| Regel | Wat doet het? |
| --- | --- |
| eerste regel | ACL-vorm: leden mogen (`accept`) van `src` (bron) naar `dst` (doel); de poort staat achter het doel |
| tweede regel | grant-vorm: bron en doel apart, protocol en poort in het veld `ip`; een grant heeft geen `action`, want ze laat altijd toe |

**Grants** zijn aanbevolen voor nieuwe policies en kunnen via een extra veld ook rechten binnen een toepassing regelen. ACL's blijven werken.

Staan beide in het bestand, dan **tellen de toelatingen op**. Er is geen "smalste regel wint": een pakket dat door een enkele regel wordt toegelaten, mag. Laat een ACL alles toe, dan beperkt een nauwkeurige grant daaronder niets meer. Je moet de brede regel verwijderen.

### Eigenschappen

| Eigenschap | Betekenis |
| --- | --- |
| deny by default | niet toegelaten is geblokkeerd |
| directioneel | A naar B geeft B niet het recht om zelf A te starten |
| stateful | antwoorden op een toegelaten verbinding mogen terug |
| lokaal afgedwongen | de toestellen zelf filteren |

Voorbeeld: de regel "laptop naar webserver op tcp 80" laat de laptop een verbinding openen. Het antwoord van de webserver komt vanzelf terug, omdat de filter onthoudt dat deze verbinding toegelaten was (**stateful**); je schrijft daar geen tweede regel voor. Wil de webserver zelf een nieuwe verbinding naar de laptop opzetten, dan is dat een andere stroom en wordt die geweigerd (**directioneel**).

### Test jezelf

<details>
<summary>Waar staan de toegangsregels van een tailnet?</summary>

- [ ] Op elke switch apart
- [ ] In de DNS-zone
- [x] In een centrale policy file

De toestellen krijgen er filters van.

</details>

<details>
<summary>Wat is HuJSON?</summary>

- [x] JSON waarin commentaar mag
- [ ] Een versleutelde database
- [ ] Een routingprotocol

Handig om regels toe te lichten.

</details>

<details>
<summary>Wat is het gevaar van een nooit aangepaste policy?</summary>

- [ ] Ze blokkeert alles
- [ ] Ze wist toestellen
- [x] Ze kan alles toelaten

Veronderstel dus geen deny.

</details>

<details>
<summary>Wat doet de sectie tests?</summary>

- [ ] De snelheid meten
- [ ] Kabels testen
- [x] Verwachte allows en denies bewaken

Falen ze, dan wordt de wijziging geweigerd.

</details>

<details>
<summary>Wat is aanbevolen voor nieuwe policies?</summary>

- [x] Grants
- [ ] Spanning tree
- [ ] Alleen ACL's

ACL's blijven wel werken.

</details>

<details>
<summary>Wat betekent directioneel?</summary>

- [ ] Antwoorden worden geblokkeerd
- [ ] Verkeer mag maar een keer
- [x] A naar B geeft B geen startrecht naar A

Elke richting is een eigen toelating.

</details>

<details>
<summary>Heb je een aparte regel nodig voor antwoorden?</summary>

- [x] Nee, ze horen bij de toegelaten verbinding
- [ ] Ja, altijd
- [ ] Alleen voor UDP 53

De policy is stateful.

</details>

<details>
<summary>Waar wordt de policy afgedwongen?</summary>

- [ ] Alleen in de cloud
- [x] Op de toestellen zelf
- [ ] Op de DNS-server

Het dataverkeer gaat niet langs de control plane.

</details>

<details>
<summary>Een brede ACL en een smalle grant: wat geldt?</summary>

- [ ] De smalle wint
- [ ] De brede wordt genegeerd
- [x] De toelatingen tellen op

Verwijder de brede regel.

</details>

<details>
<summary>Wat doet de sectie hosts?</summary>

- [ ] DNS vervangen voor iedereen
- [x] Een naam geven aan een IP-adres
- [ ] Toestellen aanmaken

Regels worden leesbaarder.

</details>

## 3. Users, groups en tags

Een regel zegt wie (`src`) naar wat (`dst`) mag. De woorden waarmee je dat aanduidt, heten **selectors**.

| Selector | Wie is dat? |
| --- | --- |
| een gebruiker (e-mailadres) | een persoon, met al zijn eigen toestellen |
| `group:planners` | een zelfgemaakte groep gebruikers |
| `tag:webserver` | alle toestellen met die rol |
| `autogroup:member` | toestellen van alle directe leden van de tailnet |
| `autogroup:admin` | toestellen van beheerders |
| `autogroup:self` | je eigen andere toestellen |
| `autogroup:internet` | internet via een exit node |
| `*` | zowat alles |

Een **autogroup** vult Tailscale zelf in; je hoeft ze niet te onderhouden. Een *directe* lid is iemand die bij de tailnet hoort, in tegenstelling tot iemand van buiten met wie alleen een toestel gedeeld is.

### Groups

Een **group** bundelt gebruikers met dezelfde toegangsbehoefte.

```json
"groups": {
  "group:planners": ["sam@vandaele.example", "kim@vandaele.example"]
}
```

| Regel | Wat doet het? |
| --- | --- |
| `"group:planners": [...]` | verandert iemand van functie, dan pas je alleen deze lijst aan, niet elke regel |

`autogroup:member` is handig in een oefentailnet waar jij het enige lid bent. In een bedrijf omvat ze **alle** leden: ook de stagiair en de boekhouding krijgen dan wat alleen de planners nodig hebben. Gebruik daar groups per functie. Een group maakt geen subnet en opent geen switchpoorten; ze is alleen een naam in de policy.

### User-owned of tagged

| | User-owned | Tagged |
| --- | --- | --- |
| typisch | laptop, telefoon | server, subnet router |
| identiteit | de persoon die aanmeldde | de rol (de tag) |
| vertrek van de persoon | toegang vervalt mee | toestel blijft werken |

Een **laptop** hoort bij een persoon (*user-owned*): de rechten volgen die persoon. Een **server** hoort bij een functie: hij mag niet van rechten veranderen omdat de collega die hem installeerde van job wisselt. Geef hem daarom een **tag**.

Een getagd toestel is **niet meer** van de gebruiker: de tag vervangt de gebruiker als identiteit. Het is niet tegelijk beide, en regels voor "de toestellen van Sam" gelden er niet meer voor.

### Meerdere tags tellen op

Een toestel kan meerdere tags hebben, bijvoorbeeld `tag:webserver` en `tag:ssh-server`. Elke regel die **een** van die tags noemt, geldt voor het toestel. De tags werken dus niet als een beperking ("alleen wat beide mogen"), maar als een optelsom. Een extra tag kan net een bijkomende regel activeren en zo meer toegang geven.

### tagOwners is beveiliging

`tagOwners` legt vast wie een tag mag toekennen.

```json
"tagOwners": {
  "tag:webserver": ["autogroup:admin"],
  "tag:subnet-router": ["autogroup:admin"]
}
```

| Regel | Wat doet het? |
| --- | --- |
| `"tag:webserver": ["autogroup:admin"]` | alleen beheerders mogen een toestel de rol webserver geven |
| `"tag:subnet-router": ["autogroup:admin"]` | hetzelfde voor de rol subnet router |

Stel dat iedereen `tag:webserver` mag zetten. Dan geeft een gebruiker zijn eigen laptop die tag en krijgt die laptop alle toegang die regels aan webservers geven, bijvoorbeeld naar een database. Meer rechten verwerven dan je hoort te hebben heet **privilege-escalatie**. Kortom: **wie tags mag uitdelen, bepaalt indirect de toegang.**

Let ook op de beheerrollen. Wie owner, admin of netwerkbeheerder van de tailnet is, kan tags toekennen en de policy zelf aanpassen. Een strenge `tagOwners` helpt dus niet als te veel mensen zo'n rol hebben.

### Test jezelf

<details>
<summary>Wat is autogroup:member?</summary>

- [ ] Alle servers
- [x] De toestellen van directe leden
- [ ] Het hele internet

Tailscale vult die groep zelf in.

</details>

<details>
<summary>Waarvoor gebruik je een group?</summary>

- [ ] Poorten openen op een switch
- [x] Gebruikers met dezelfde behoefte bundelen
- [ ] Een subnet maken

Wijzigingen doe je dan op een plek.

</details>

<details>
<summary>Wat past bij een laptop van een medewerker?</summary>

- [ ] Een servertag
- [x] User-owned
- [ ] Een auth key die blijft rondslingeren

De rechten volgen de persoon.

</details>

<details>
<summary>Wat past bij een webserver?</summary>

- [x] Een tag als rol
- [ ] autogroup:self
- [ ] De account van de stagiair

De rol blijft ook als mensen veranderen.

</details>

<details>
<summary>Wat gebeurt er met het eigenaarschap als je een toestel tagt?</summary>

- [x] De tag wordt de identiteit
- [ ] Het toestel wordt verwijderd
- [ ] De gebruiker blijft ook eigenaar

Het is niet tegelijk beide.

</details>

<details>
<summary>Wat doen meerdere tags?</summary>

- [x] Hun rechten tellen op
- [ ] Ze beperken elkaar
- [ ] Alleen de eerste telt

Een extra tag kan meer toegang geven.

</details>

<details>
<summary>Waarvoor dient tagOwners?</summary>

- [x] Bepalen wie een tag mag toekennen
- [ ] Routes goedkeuren
- [ ] De kleur van een toestel kiezen

Het is een veiligheidsgrens.

</details>

<details>
<summary>Wat als elke gebruiker tag:webserver mag zetten?</summary>

- [ ] Niets
- [ ] De tag verdwijnt
- [x] Een eigen toestel kan serverrechten krijgen

Zo ontstaat privilege-escalatie.

</details>

<details>
<summary>Waarom is autogroup:member in een bedrijf vaak te breed?</summary>

- [ ] Het omvat niemand
- [x] Het omvat alle leden
- [ ] Het werkt alleen in labs

Gebruik groepen per functie.

</details>

<details>
<summary>Compenseert strenge tagOwners te veel admins?</summary>

- [ ] Alleen met grants
- [ ] Ja, volledig
- [x] Nee, admins kunnen zelf tags toekennen

Kijk ook de beheerrollen na.

</details>

## 4. Auth keys

Je laptop meld je aan via de browser. Een server zonder scherm, een container (een afgeschermd programma-pakket) of een automatisch aangemaakte VM kan dat niet. Een **auth key** is een geheime tekenreeks die je vooraf in de beheerconsole maakt en waarmee zo'n toestel (in Tailscale ook **node** genoemd) zich registreert, zonder browserlogin.

Wie de sleutel heeft, kan een toestel in je netwerk zetten. Het is dus een **credential**, even gevoelig als een wachtwoord.

```mermaid
flowchart LR
    A[Beheerder maakt auth key] --> B[Server meldt zich aan met de sleutel] --> C[Server krijgt eigen device key] --> D[Server werkt verder met zijn eigen sleutel]
```

### Eigenschappen van een sleutel

| Eigenschap | Betekenis | Risico |
| --- | --- | --- |
| **one-off** | werkt voor een enkele registratie | weinig |
| **reusable** | werkt voor meerdere registraties | diefstal levert veel valse toestellen |
| **ephemeral** | het toestel wordt automatisch verwijderd als het een tijd weg is | niet voor blijvende servers |
| **pre-approved** | het toestel heeft geen aparte goedkeuring nodig | meer macht voor de sleutel |
| **tagged** | het toestel krijgt meteen een tag | verkeerde tag, verkeerde rechten |

Voor een enkele server kies je een one-off sleutel met korte geldigheid. Een reusable sleutel is handig om 50 identieke toestellen uit te rollen, maar lekt hij, dan kan een aanvaller er zelf ook zoveel aanmelden. Een ephemeral toestel past bij containers en korte taken.

### Een server opnieuw aanmelden

```text
sudo tailscale logout
sudo tailscale up --auth-key=<AUTH-KEY> --hostname=vdl-web-01
tailscale status
tailscale ip -4
```

| Regel | Wat doet het? |
| --- | --- |
| `sudo tailscale logout` | meldt het toestel af van zijn huidige identiteit (het schakelt niet uit en de policy blijft) |
| `sudo tailscale up --auth-key=<AUTH-KEY> --hostname=vdl-web-01` | meldt het opnieuw aan met de sleutel, onder de naam `vdl-web-01` |
| `tailscale status` | controleert of het verbonden is en onder welke naam |
| `tailscale ip -4` | toont het IPv4-adres van het toestel in de tailnet |

`sudo` voert een opdracht uit met beheerdersrechten. Met `--hostname` kies je een duidelijke naam; **MagicDNS** (automatische namen in de tailnet) gebruikt diezelfde naam. `<AUTH-KEY>` is een plaatshouder. Een echte sleutel hoort in een **geheimenkluis** (een programma dat wachtwoorden en sleutels versleuteld bewaart), nooit in code, in de geschiedenis van je opdrachtregel, in een schermafbeelding of in een verslag.

### Drie soorten verval

Er zijn twee verschillende sleutels. De **auth key** dient alleen om binnen te komen. Daarna heeft het toestel een eigen **device key** (ook node key), waarmee het bewijst dat het dat toestel is.

| Begrip | Gevolg |
| --- | --- |
| **auth key verloopt** | je kan er geen nieuwe toestellen meer mee aanmelden |
| **auth key ingetrokken** | hetzelfde, op jouw initiatief |
| **device key verloopt** | dat bestaande toestel moet opnieuw aanmelden, anders verliest het de verbinding |

Een verlopen of ingetrokken auth key **verwijdert geen toestel** dat er al mee aangemeld is. Een gelekte sleutel intrekken volstaat dus niet: controleer ook welke toestellen ermee binnengekomen zijn en verwijder ze.

Bij getagde toestellen staat het verval van de device key meestal uit, zodat een server niet plots stilvalt. De keerzijde is dat een vergeten server voor altijd blijft meedoen. Kijk de toestellenlijst daarom regelmatig na en ruim op.

### Test jezelf

<details>
<summary>Waarvoor dient een auth key?</summary>

- [x] Een node registreren zonder browserlogin
- [ ] Verkeer versleutelen
- [ ] DNS instellen

Handig voor servers zonder scherm.

</details>

<details>
<summary>Wat is een one-off key?</summary>

- [x] Ze werkt voor een registratie
- [ ] Ze werkt alleen op dinsdag
- [ ] Ze werkt altijd

Dat beperkt misbruik.

</details>

<details>
<summary>Wat is het risico van een reusable key?</summary>

- [ ] Ze verwijdert toestellen
- [x] Diefstal kan veel valse nodes opleveren
- [ ] Ze werkt maar een keer

Gebruik ze alleen gecontroleerd.

</details>

<details>
<summary>Wat is een ephemeral node?</summary>

- [ ] Een reserveswitch
- [ ] Een toestel zonder IP
- [x] Een tijdelijk toestel dat vanzelf verdwijnt

Voor containers en korte taken.

</details>

<details>
<summary>Waar bewaar je een auth key?</summary>

- [ ] In je verslag
- [ ] In de code
- [x] In een geheimenkluis

Ze is een credential.

</details>

<details>
<summary>Verwijdert een verlopen auth key het toestel?</summary>

- [ ] Alleen de tags
- [ ] Ja
- [x] Nee, het blijft bestaan

Het toestel heeft eigen sleutels.

</details>

<details>
<summary>Wat gebeurt er als een device key verloopt?</summary>

- [ ] De policy wordt gewist
- [x] Het toestel moet opnieuw aanmelden
- [ ] Alle toestellen verdwijnen

Dat is iets anders dan de auth key.

</details>

<details>
<summary>Wat doet tailscale logout?</summary>

- [ ] De laptop uitschakelen
- [x] Het toestel van zijn identiteit afmelden
- [ ] De policy verwijderen

Daarna kan het met een sleutel aanmelden.

</details>

<details>
<summary>Wat doet --hostname?</summary>

- [x] Het toestel een duidelijke naam geven
- [ ] Een DNS-server installeren
- [ ] Een route adverteren

Die naam gebruikt ook MagicDNS.

</details>

<details>
<summary>Waarom is nakijken extra belangrijk bij getagde servers?</summary>

- [x] Hun key verloopt meestal niet vanzelf
- [ ] Ze hebben geen IP
- [ ] Ze kunnen niet verwijderd worden

Vergeten servers blijven anders actief.

</details>

## 5. ACL's lezen en schrijven

Zo ziet een volledige ACL-regel eruit:

```json
{
  "action": "accept",
  "src": ["autogroup:member"],
  "proto": "tcp",
  "dst": ["tag:webserver:80"]
}
```

| Regel | Wat doet het? |
| --- | --- |
| `"action": "accept"` | de stroom mag |
| `"src"` | wie de verbinding start |
| `"proto": "tcp"` | alleen TCP (zonder deze regel geldt ze ook voor UDP) |
| `"dst": ["tag:webserver:80"]` | het doel: toestellen met die tag, alleen poort 80 (geen 80 webservers en geen VLAN 80) |

Lees een regel altijd als een zin: "toestellen van leden mogen een TCP-verbinding starten naar poort 80 op elke webserver".

Een **ping** test met **ICMP**-berichten of een toestel antwoordt, en gebruikt geen poort. Gebruik ping om te zien of er een pad is, nooit om te bewijzen dat poort 80 open of dicht is.

### Hosts als alias

```json
"hosts": { "intranet": "172.16.40.10" }
```

| Regel | Wat doet het? |
| --- | --- |
| `"intranet": "172.16.40.10"` | in regels mag je nu `intranet:443` schrijven |

Een alias maakt regels leesbaar, niet veiliger. Staat er per ongeluk `172.16.40.11`, dan leest `intranet:443` correct maar laat de regel de verkeerde server toe. Niets verbetert dat vanzelf.

### Deny by omission

In een policy met expliciete regels schrijf je geen aparte verbodsregels: **wat nergens matcht, is geweigerd** (*deny by omission*, weigeren door weglaten). Staat er een regel voor poort 80 en geen voor 443, dan is 443 dicht. Dat geldt alleen als er geen brede regel tussen staat.

```json
{ "action": "accept", "src": ["*"], "dst": ["*:*"] }
```

| Regel | Wat doet het? |
| --- | --- |
| `"src": ["*"], "dst": ["*:*"]` | iedereen mag naar alles op elke poort |

Het sterretje betekent "alles"; `*:*` is elk doel op elke poort. Met deze regel erbij zijn alle smalle regels waardeloos, ook al staan ze eronder: een match volstaat.

**Least privilege** (niet meer rechten dan nodig) bereik je door in stappen te versmallen:

1. schrijf de behoefte op in gewone woorden;
2. kies de kleinste passende bron;
3. kies een precies doel;
4. beperk protocol en poort;
5. noteer de reden en voeg tests toe;
6. verwijder de brede regel.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="tailnet-policy" />

### Policytests

In de sectie `tests` leg je vast wat de regels moeten beslissen.

```json
"tests": [
  {
    "src": "sam@vandaele.example",
    "proto": "tcp",
    "accept": ["tag:webserver:80", "172.16.40.10:443"],
    "deny": ["tag:webserver:443", "172.16.40.10:22"]
  }
]
```

| Regel | Wat doet het? |
| --- | --- |
| `"src"` | vanuit wiens standpunt getest wordt |
| `"proto": "tcp"` | de tests gaan over TCP |
| `"accept"` | dit moet toegelaten blijven |
| `"deny"` | dit moet geweigerd blijven |

Bij elke wijziging rekent Tailscale de tests na. Faalt er een, dan wordt de **nieuwe policy geweigerd** en blijft de oude gelden. Zo merk je niet pas in productie dat een aanpassing iets openzette of afsloot.

De tests rekenen alleen met de **regels**. Er wordt geen echte verbinding gemaakt.

| Een policytest toont niet | Controleer met |
| --- | --- |
| dat de webserver draait | de pagina echt opvragen |
| dat de route er is | de routingtabel en `tailscale status` |
| dat een firewall op het toestel het toelaat | een verbindingstest |
| dat het certificaat klopt | een gewone HTTPS-client |

### Test jezelf

<details>
<summary>Wat betekent src in een ACL?</summary>

- [x] Wie de verbinding start
- [ ] Het doeladres
- [ ] De poort

dst is het doel met de poort.

</details>

<details>
<summary>Wat doet proto tcp?</summary>

- [x] De regel beperken tot TCP
- [ ] TCP blokkeren
- [ ] Poort 80 kiezen

Zonder dat veld geldt meer dan TCP.

</details>

<details>
<summary>Wat betekent tag:webserver:80?</summary>

- [ ] 80 webservers
- [ ] VLAN 80
- [x] Poort 80 op toestellen met die tag

Doel en poort staan samen.

</details>

<details>
<summary>Wat is deny by omission?</summary>

- [x] Wat niet matcht is geweigerd
- [ ] Alleen ping is geblokkeerd
- [ ] Elke deny schrijf je apart

Dat vraagt een expliciete policy.

</details>

<details>
<summary>Wat doet src * met dst *:*?</summary>

- [ ] Alles blokkeren
- [x] Iedereen mag alles
- [ ] Alleen DNS toelaten

Smalle regels beperken dan niets meer.

</details>

<details>
<summary>Hoe los je een te brede regel op?</summary>

- [ ] De tests wissen
- [ ] Er een smalle onder zetten
- [x] Ze verwijderen en smalle regels schrijven

Een match op de brede regel volstaat.

</details>

<details>
<summary>Wat gebeurt er als een policytest faalt?</summary>

- [x] De nieuwe policy wordt geweigerd
- [ ] De server herstart
- [ ] Niets

Zo voorkom je regressies.

</details>

<details>
<summary>Wat bewijst een policytest niet?</summary>

- [x] Dat de webserver draait
- [ ] Dat de regels weigeren
- [ ] Dat de regels toelaten

Ze evalueert alleen de policy.

</details>

<details>
<summary>Waarvoor gebruik je ping niet als bewijs?</summary>

- [x] Of een applicatiepoort open is
- [ ] Of een toestel antwoordt
- [ ] Of er een pad is

Ping gebruikt geen TCP-poort.

</details>

<details>
<summary>Wat als de hostalias naar een fout adres wijst?</summary>

- [ ] DNS neemt het over
- [ ] Tailscale verbetert het
- [x] De regel is fout, ook al leest ze goed

Een alias is geen beveiliging.

</details>

## 6. Tailscale SSH

**SSH** (*Secure Shell*) is versleuteld aanmelden op de opdrachtregel van een ander toestel, gewoonlijk op TCP-poort 22. Het serverprogramma dat daarop wacht, heet `sshd` (uit het pakket OpenSSH). Je bewijst er normaal wie je bent met een wachtwoord of een sleutelpaar dat je zelf op elke server moet beheren.

| Vorm | Wat gebeurt er? |
| --- | --- |
| klassieke SSH | naar `sshd` over het LAN of internet |
| OpenSSH over Tailscale | naar `sshd`, maar via het Tailscale-adres |
| **Tailscale SSH** | Tailscale zelf neemt poort 22 op het Tailscale-adres over en gebruikt je tailnet-identiteit |

Bij **Tailscale SSH** hoef je geen SSH-sleutels op de servers te zetten: Tailscale weet al wie je bent. Wie mag aanmelden, staat centraal in de policy file.

### Drie voorwaarden

Alle drie zijn nodig. Ontbreekt er een, dan mislukt de sessie.

```mermaid
flowchart TD
    A[1. Tailscale SSH aan op de server] --> B[2. Netwerkregel: tcp 22 toegelaten] --> C[3. SSH-regel: deze bron als deze gebruiker] --> D[Sessie werkt]
```

**1. De functie aanzetten** op de server:

```text
sudo tailscale set --ssh
```

| Regel | Wat doet het? |
| --- | --- |
| `sudo tailscale set --ssh` | zet Tailscale SSH aan op deze server, met beheerdersrechten |

Zorg eerst voor een ander beheerpad (bijvoorbeeld de console), want het omschakelen kan lopende sessies onderbreken.

**2. Een netwerkregel** in `acls` of `grants` die de bron naar TCP-poort 22 op het doel toelaat. Zonder netwerkpad komt de aanmelding nooit aan. Poort 53 (DNS) of 443 (HTTPS) helpen hier niet.

**3. Een SSH-regel** in de sectie `ssh`:

```json
"ssh": [
  { "action": "accept", "src": ["autogroup:member"], "dst": ["tag:webserver"], "users": ["debian"] }
]
```

| Regel | Wat doet het? |
| --- | --- |
| `"action": "accept"` | de aanmelding is toegelaten |
| `"src"` en `"dst"` | wie naar welke servers |
| `"users": ["debian"]` | alleen als de lokale gebruiker `debian` op de server, dus niet als `root` |

De **lokale gebruiker** is het account op de server waaronder je werkt. `root` is het account dat alles mag. Staat alleen `debian` in de lijst en mislukt aanmelden als `root`, dan is dat geen storing maar precies wat de regel moet doen. De lokale gebruiker moet ook echt op de server bestaan.

| Probleem | Ontbrekende laag |
| --- | --- |
| geen verbinding | functie uit, of geen netwerkregel voor poort 22 |
| verbinding, maar aanmelden geweigerd | geen passende SSH-regel of verkeerde lokale gebruiker |

### accept of check

Met `"action": "accept"` volstaat je bestaande aanmelding in de tailnet. Met `"action": "check"` moet je je na een bepaalde periode (`checkPeriod`) opnieuw bij de identity provider aanmelden. Dat is zinvol voor gevoelig beheer: een laptop die open blijft staan, geeft dan niet onbeperkt toegang.

### Wat je test en wat niet

`nc` (*netcat*) is een klein programma dat probeert een verbinding met een poort te openen. Een geslaagde `nc`-test op poort 22 zegt alleen dat de poort bereikbaar lijkt, niet of de SSH-regel klopt of wie mag aanmelden. Test dat door echt aan te melden, als toegelaten en als verboden gebruiker.

### Het gewone LAN blijft het gewone LAN

Tailscale SSH neemt alleen het verkeer naar het **Tailscale-adres** over. Verbind je met het gewone LAN- of lab-adres van de server, dan antwoordt de gewone `sshd` met haar eigen instellingen en sleutels; die worden niet gewist of gestopt. Dat verkeer gaat niet door Tailscale en valt dus **niet** onder de tailnet policy. Wil je dat pad beperken, dan doe je dat met de firewall op de server.

### Test jezelf

<details>
<summary>Wat doet Tailscale SSH?</summary>

- [ ] Alleen wachtwoorden bewaren
- [x] Poort 22 overnemen en de tailnet-identiteit gebruiken
- [ ] SSH zonder netwerk mogelijk maken

Het is een eigen autorisatielaag.

</details>

<details>
<summary>Welke netwerkregel heeft Tailscale SSH nodig?</summary>

- [ ] UDP 53
- [x] TCP 22 naar het doel
- [ ] TCP 443

Zonder pad geen sessie.

</details>

<details>
<summary>Welke drie voorwaarden gelden?</summary>

- [ ] Alleen een wachtwoord
- [x] Feature aan, netwerkregel en ssh-regel
- [ ] Alleen de ssh-regel

Ontbreekt er een, dan faalt het.

</details>

<details>
<summary>Wat doet tailscale set --ssh?</summary>

- [ ] Een sleutel printen
- [ ] sshd verwijderen
- [x] Tailscale SSH aanzetten op de server

Controleer eerst of je een ander beheerpad hebt.

</details>

<details>
<summary>Wat beperkt users debian?</summary>

- [ ] Alleen Debian-laptops als bron
- [ ] Alleen poort 80
- [x] Aanmelden alleen als die lokale gebruiker

root is dan niet toegestaan.

</details>

<details>
<summary>Wat doet action check?</summary>

- [x] Periodiek opnieuw laten aanmelden
- [ ] De kabel testen
- [ ] De verbinding altijd weigeren

Voor gevoelig beheer.

</details>

<details>
<summary>Wat bewijst nc op poort 22?</summary>

- [ ] Dat de ssh-regel klopt
- [x] Alleen dat de poort bereikbaar lijkt
- [ ] Dat root mag aanmelden

Het zegt niets over de gebruiker.

</details>

<details>
<summary>Aanmelden als root faalt terwijl debian werkt: is dat fout?</summary>

- [ ] Het wijst op een DNS-probleem
- [ ] Ja, altijd
- [x] Niet als root niet toegelaten hoort te zijn

De regel doet dan haar werk.

</details>

<details>
<summary>Verandert Tailscale SSH de sshd op het gewone LAN?</summary>

- [x] Nee, alleen verkeer naar het Tailscale-adres
- [ ] Ja, alle sleutels worden gewist
- [ ] Ja, sshd stopt

Het lokale pad regel je met de hostfirewall.

</details>

<details>
<summary>Valt SSH via het gewone lab-IP onder de tailnet policy?</summary>

- [ ] Alleen met tags
- [ ] Ja
- [x] Nee

Dat verkeer gaat niet door Tailscale.

</details>

## 7. Subnet router

Een **subnet router** is een Tailscale-toestel dat verkeer doorstuurt naar een netwerk waarvan de toestellen zelf geen Tailscale draaien: printers, oude servers, netwerktoestellen.

```mermaid
flowchart LR
    L[Laptop] ===|versleutelde tunnel| R[Subnet router] -->|gewoon LAN| S["Intranet 172.16.40.10"]
```

### De keten van voorwaarden

| Voorwaarde | Typische fout |
| --- | --- |
| Tailscale op de router | toestel offline |
| **IP forwarding** (pakketten voor anderen doorsturen) | niet actief na herstart |
| route **geadverteerd** (aangekondigd) | verkeerd prefix |
| route **goedgekeurd** door de beheerder | blijft in de wachtrij |
| route **geaccepteerd** door de client | Linux doet dat vaak niet vanzelf |
| policy laat de stroom toe | pakket wordt gefilterd |
| firewall op het LAN en op het doel | blokkeert alsnog |
| terugweg of **SNAT** | antwoord komt niet terug |

```text
sudo sysctl -w net.ipv4.ip_forward=1
sudo tailscale up --advertise-routes=172.16.40.0/24 --hostname=vdl-router
sudo tailscale set --accept-routes
```

| Regel | Wat doet het? |
| --- | --- |
| `sudo sysctl -w net.ipv4.ip_forward=1` | op de router: laat de Linux-kernel (de kern van het besturingssysteem) IPv4-pakketten doorsturen |
| `sudo tailscale up --advertise-routes=172.16.40.0/24 --hostname=vdl-router` | op de router: meldt dat dit netwerk via hem bereikbaar is, onder de naam `vdl-router` |
| `sudo tailscale set --accept-routes` | op de **Linux-client**: gebruik de aangeboden routes |

`sysctl -w` wijzigt alleen de lopende instelling: na een herstart kan ze weg zijn en stuurt de router niets meer door. In productie leg je ze blijvend vast in de configuratie van het systeem. Windows, macOS en telefoons accepteren routes doorgaans vanzelf.

Na het adverteren volgen dus nog goedkeuring in de beheerconsole (of automatisch via `autoApprovers`), acceptatie door de client en een toelating in de policy.

### SNAT

**SNAT** (*Source NAT*) betekent dat de router het bronadres van het pakket vervangt door zijn eigen LAN-adres.

| | Met SNAT (standaard) | Zonder SNAT |
| --- | --- | --- |
| het doel ziet als bron | de router | het Tailscale-adres van de client |
| terugweg | vanzelf goed | het LAN heeft een route naar de Tailscale-adressen via de router nodig |
| logs op het doel | je ziet niet welke client het was | de echte client is zichtbaar |

Voorbeeld met SNAT: je laptop `100.90.1.5` vraagt het intranet op. De router heeft in het LAN adres `172.16.40.2` en zet dat als bron. Het intranet antwoordt aan een buur in zijn eigen subnet, en de router stuurt het antwoord door naar je laptop. Zonder SNAT antwoordt het intranet aan `100.90.1.5`, stuurt dat naar zijn default gateway, en die weet niet waar `100.x` zit: het antwoord verdwijnt.

### Route en policy zijn verschillende lagen

| Situatie | Gevolg |
| --- | --- |
| route, geen toelating | er is een pad, maar het verkeer wordt gefilterd |
| toelating, geen route | de policy zou het toelaten, maar de client kent geen pad |
| route en toelating | nodig, maar dienst en firewalls moeten ook meewerken |

Een breed geadverteerd netwerk verplicht je niet om alles toe te laten. Adverteer je `172.16.40.0/24`, dan kan de policy toch alleen `172.16.40.10:443` toelaten. Andere hosts, en poort 22 of 80 op het intranet, blijven dicht.

### De router zelf is een ander doel

| Doel in de policy | Betekenis |
| --- | --- |
| `172.16.40.10:443` | HTTPS op het intranet, **achter** de router |
| `tag:subnet-router:22` | beheer van de router **zelf** |

Een regel naar de tag van de router geeft geen toegang tot het netwerk erachter, en omgekeerd. Dat de route zichtbaar is in je routingtabel, betekent ook nog niet dat je er iets mag.

### Test jezelf

<details>
<summary>Wat doet een subnet router (les 6)?</summary>

- [x] Verkeer doorsturen naar een netwerk zonder Tailscale-clients
- [ ] Internet filteren
- [ ] Toestellen taggen

Handig voor oude systemen en printers.

</details>

<details>
<summary>Wat moet Linux kunnen om te routeren?</summary>

- [x] IP forwarding
- [ ] SNMP
- [ ] STP

Anders stuurt het geen pakketten door.

</details>

<details>
<summary>Wat gebeurt er met sysctl -w na een herstart?</summary>

- [x] De instelling kan weg zijn
- [ ] De route verdwijnt nooit
- [ ] Ze wordt permanent

Leg ze in productie vast.

</details>

<details>
<summary>Wat volgt na het adverteren van een route?</summary>

- [ ] Niets
- [ ] Een nieuwe kabel
- [x] Goedkeuren en door de client accepteren

Daarnaast moet de policy het toelaten.

</details>

<details>
<summary>Welke client moet routes vaak uitdrukkelijk accepteren?</summary>

- [ ] Elke telefoon
- [ ] Een printer
- [x] Een Linux-client

Daarvoor dient --accept-routes.

</details>

<details>
<summary>Wat ziet het doel als bron bij SNAT?</summary>

- [ ] Het Tailscale-adres van de laptop
- [ ] Het publieke IP
- [x] Het adres van de router

Daarom komt het antwoord vanzelf terug.

</details>

<details>
<summary>Wat is nodig zonder SNAT?</summary>

- [ ] Een tweede DNS
- [x] Een terugroute in het LAN
- [ ] Een exit node

Anders verdwijnen de antwoorden.

</details>

<details>
<summary>Route maar geen allow: wat gebeurt er?</summary>

- [ ] De route wordt gewist
- [ ] Alles werkt
- [x] Het verkeer wordt niet toegelaten

Beide zijn nodig.

</details>

<details>
<summary>Geeft toegang tot tag:subnet-router:22 toegang tot het subnet?</summary>

- [ ] Ja, tot alles
- [x] Nee, alleen tot de router zelf
- [ ] Alleen tot poort 443

Het zijn verschillende doelen.

</details>

<details>
<summary>Moet een brede route ook breed toegelaten worden?</summary>

- [x] Nee, de policy kan smal blijven
- [ ] Alleen bij DNS
- [ ] Ja

Laat alleen nodige hosts en poorten toe.

</details>

## 8. DNS en exit node

### Twee soorten namen

**DNS** (*Domain Name System*) zet een naam om naar een IP-adres. De DNS-server die je vraag beantwoordt, heet de **resolver**. In een tailnet werken twee mechanismen, die iets anders doen.

| | MagicDNS | Split DNS |
| --- | --- | --- |
| namen van | toestellen in de tailnet | records in een interne **zone** (een domein zoals `vandaele.internal`) |
| voorbeeld | `vdl-web-01` | `intranet.vandaele.internal` |
| eigen resolver nodig | nee | ja, bijvoorbeeld `172.16.40.53` |

**MagicDNS** maakt automatisch een naam voor elk Tailscale-toestel; het kent geen andere bedrijfsnamen. **Split DNS** stuurt alleen de vragen over een gekozen zone naar je eigen interne resolver; alle andere vragen, zoals publieke websites, gaan naar de gewone resolver.

### DNS heeft zelf een pad nodig

De instelling "vraag deze zone aan `172.16.40.53`" maakt geen route en geen toelating naar die server. Je hebt ook nodig:

```mermaid
flowchart TD
    A[Client gebruikt de DNS-instellingen van de tailnet] --> B[Zone wijst naar 172.16.40.53] --> C[Route via de subnet router] --> D[Policy laat poort 53 toe] --> E[Resolver kent de naam]
```

DNS gebruikt poort **53**, meestal over UDP; bij grote antwoorden soms over TCP.

### Testen in de juiste volgorde

```text
curl -kI https://172.16.40.10
nslookup intranet.vandaele.internal
curl -kI https://intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `curl -kI https://172.16.40.10` | test route, regel en dienst op IP-adres, dus zonder DNS |
| `nslookup intranet.vandaele.internal` | vraagt alleen het adres van de naam op en toont welke resolver antwoordde |
| `curl -kI https://intranet.vandaele.internal` | test de hele keten: naam opzoeken en de dienst aanspreken |

De optie `-I` haalt alleen de **headers** op: de eerste regels van het antwoord, met de statuscode. Dat volstaat om te zien dat de dienst antwoordt. De optie `-k` laat `curl` doorgaan ook al klopt het **TLS**-certificaat niet (TLS is de versleuteling van HTTPS; het certificaat bewijst dat de server echt die naam heeft). Dat mag alleen in een labo met een zelfgemaakt certificaat. In productie zou je zo ook een valse server aanvaarden.

Faalt de eerste test, dan ligt het niet aan DNS en helpt records wijzigen niet. Slaagt de eerste en faalt de tweede, kijk dan naar de zone-instelling, de regel voor poort 53 en de bereikbaarheid van de resolver.

### Exit node

Een **exit node** is een Tailscale-toestel waarlangs andere toestellen naar het **internet** gaan. Een subnet router is voor **privénetwerken**: voor een intern printernetwerk heb je geen exit node nodig.

```mermaid
flowchart LR
    A[1. Toestel biedt zich aan] --> B[2. Beheerder keurt goed] --> C[3. Policy laat autogroup:internet toe] --> D[4. Client kiest de exit node]
```

Alle vier zijn nodig. Het recht op `autogroup:internet` betekent niet dat een client vanzelf een exit node gebruikt: de gebruiker selecteert er een. Met de policy kies je wie exit nodes mag gebruiken, niet precies welke.

Omdat al het internetverkeer erdoor kan lopen, stel je in productie deze vragen: wie mag er een aanbieden, is er genoeg capaciteit, welke **metadata** (wie, wanneer, waarheen, niet de inhoud) wordt gelogd en hoe lang, en wat gebeurt er als hij uitvalt?

### Test jezelf

<details>
<summary>Wat doet Split DNS?</summary>

- [ ] Elke naam blokkeren
- [ ] Toestellen tailnet-namen geven
- [x] Vragen over een bepaalde zone naar een eigen resolver sturen

De rest gaat naar de gewone resolver.

</details>

<details>
<summary>Wat doet MagicDNS?</summary>

- [x] Tailnet-toestellen een naam geven
- [ ] Poorten openen
- [ ] Een interne zone beheren

Geen aparte resolver nodig.

</details>

<details>
<summary>Maakt de DNS-instelling een route naar de resolver?</summary>

- [x] Nee, route en regel zijn apart nodig
- [ ] Ja
- [ ] Alleen over UDP

Anders is de resolver onbereikbaar.

</details>

<details>
<summary>Welke poort gebruikt DNS?</summary>

- [ ] 22
- [ ] 80
- [x] 53

Meestal UDP, soms TCP.

</details>

<details>
<summary>Wat test je eerst?</summary>

- [x] De dienst op IP-adres
- [ ] Het certificaat
- [ ] De naam

Faalt dat, dan is DNS niet het probleem.

</details>

<details>
<summary>Wat doet curl -I?</summary>

- [x] Alleen de antwoordheaders ophalen
- [ ] Een route toevoegen
- [ ] Het certificaat maken

Genoeg om te zien of de dienst antwoordt.

</details>

<details>
<summary>Waarom gebruik je curl -k niet in productie?</summary>

- [ ] Het blokkeert DNS
- [x] Certificaatfouten worden genegeerd
- [ ] Het is te traag

Een geldige keten hoort gecontroleerd.

</details>

<details>
<summary>Waarvoor dient een exit node?</summary>

- [x] Internetverkeer via een ander toestel sturen
- [ ] SSH toestaan
- [ ] Een intern printernet bereiken

Voor privénetwerken is er de subnet router.

</details>

<details>
<summary>Kiest een client vanzelf een exit node als hij mag?</summary>

- [ ] Ja
- [ ] Alleen op Linux
- [x] Nee, hij moet ze selecteren

Aanbieden, goedkeuren en kiezen.

</details>

<details>
<summary>Wat is een productievraag bij exit nodes?</summary>

- [ ] Welke kleur heeft de laptop
- [ ] Welke STP-variant
- [x] Welke metadata wordt gelogd

Al het internet kan erdoor lopen.

</details>

## 9. Lagen, levensloop en testen

Een werkende toepassing is het resultaat van meerdere lagen na elkaar. Elk kan op zich weigeren.

```mermaid
flowchart TD
    A[Identiteit en toestel] --> B[Route of rechtstreeks pad] --> C[Tailnet policy] --> D[Router en hostfirewall] --> E[Dienst luistert] --> F[Rechten in de toepassing]
```

De **hostfirewall** is de firewall op het doeltoestel zelf. De laatste laag is de **toepassing**: de tailnet policy laat je tot aan de aanmeldpagina, maar wat je daarna mag (lezen, wijzigen, beheren) beslist de toepassing.

### Waar zoeken?

| Symptoom | Kijk eerst naar |
| --- | --- |
| peer (ander toestel) onbereikbaar | `tailscale status` en policy |
| ping werkt, webpagina niet | regel voor poort 80, firewall, webdienst |
| IP werkt, naam niet | DNS |
| poort 22 open, aanmelden faalt | SSH-regel of lokale gebruiker |
| aanmelden werkt, actie geweigerd | rechten in de toepassing |

| Foutmelding | Betekent meestal |
| --- | --- |
| *timeout* | geen antwoord: filtering, ontbrekende route of toestel dat stil is |
| *connection refused* | de host is bereikbaar maar niets luistert op die poort, of een firewall weigert actief |
| *name not resolved* | DNS |
| certificaatfout | naam of vertrouwen klopt niet; de route werkt |
| **403** (*Forbidden*) | netwerk en HTTP werken, de toepassing weigert jou |

Bij een 403 heb je al antwoord van de server gekregen, dus zoek niet in de VPN, de kabel of de route.

Verander **een ding per keer**: formuleer een vermoeden, pas een instelling aan en herhaal dezelfde test. Zet nooit "even" `*:*` open om te zoeken: werkt het dan, dan weet je nog niet welke regel ontbrak, en de brede regel blijft gemakkelijk staan.

```text
ss -lntup
```

| Regel | Wat doet het? |
| --- | --- |
| `ss -lntup` | toont op Linux welke programma's op welke poorten luisteren: `-l` alleen luisterende, `-n` nummers in plaats van namen, `-t` TCP, `-u` UDP, `-p` met de naam van het programma |

Staat de poort er niet bij, dan ligt het niet aan de policy: de dienst draait niet. Het commando herstart niets.

### Opruimen

Elk toestel heeft een levensloop: aanvragen, aanmelden, gebruiken, nakijken, verwijderen. Bij het afbouwen zijn dit **vier aparte** acties:

1. de auth key intrekken (geen nieuwe aanmeldingen);
2. het toestel verwijderen (bestaande toegang stopt);
3. de route uitzetten;
4. de regel uit de policy halen.

Een ervan doen, regelt de andere niet.

### Bewijs en logs

| Bron | Toont |
| --- | --- |
| configuratie-auditlog | wie wanneer de policy, routes, DNS, tags of sleutels wijzigde |
| netwerkflowlog | welke verbindingen er waren, niet de inhoud |
| policytest | wat de regels beslissen |
| test op de client | wat er echt gebeurt |

Een geweigerde poging staat niet altijd in een flowlog. Een ontbrekende logregel bewijst dus niet dat iets geblokkeerd werd; combineer een negatieve test met de policytest.

In een verslag horen toestelnamen, tags, de relevante adressen, regels en testresultaten. Auth keys, tokens (digitale toegangsbewijzen), wachtwoorden en herstelcodes nooit. Lekt er toch een, trek hem dan in: wazig maken in een schermafbeelding is niet genoeg.

### Van labo naar productie

Een labo heeft vaak een enkele subnet router. Die is een **single point of failure**: valt hij uit, dan verdwijnen het intranet en ook de interne DNS erachter. In productie voorzie je twee subnet routers, gescheiden beheerrollen, policywijzigingen met nazicht door een collega en versiebeheer, geldige certificaten, centrale logs (vaak in een **SIEM**, *Security Information and Event Management*, een systeem dat logs verzamelt en analyseert) en automatisch opruimen.

### Test jezelf

<details>
<summary>Welke laag beslist wat je na aanmelden in een toepassing mag?</summary>

- [ ] De route
- [x] De toepassing zelf
- [ ] De tailnet policy

Netwerktoegang is geen autorisatie in de app.

</details>

<details>
<summary>Wat betekent connection refused meestal?</summary>

- [ ] De laptop staat uit
- [ ] DNS faalt
- [x] De host is bereikbaar maar niets luistert

Of een firewall weigert actief.

</details>

<details>
<summary>Wat betekent een 403?</summary>

- [ ] De kabel is stuk
- [x] Het netwerk werkt, de toepassing weigert
- [ ] De route ontbreekt

Zoek dan niet in de VPN.

</details>

<details>
<summary>Wat doet ss -lntup?</summary>

- [ ] Een server herstarten
- [ ] DNS testen
- [x] Tonen welke programma's op welke poorten luisteren

Zo weet je of de dienst draait.

</details>

<details>
<summary>Waarom zet je niet even *:* open om te zoeken?</summary>

- [ ] Dat is verboden door DNS
- [x] Dan verlies je het zicht op de oorzaak
- [ ] De router gaat uit

Verander een hypothese tegelijk.

</details>

<details>
<summary>Is een auth key intrekken hetzelfde als een node verwijderen?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen bij tags

Ruim alle gekoppelde dingen op.

</details>

<details>
<summary>Wat toont een configuratie-auditlog?</summary>

- [ ] De wachtwoorden
- [x] Wie wat in de instellingen wijzigde
- [ ] De inhoud van elk pakket

Dat is iets anders dan een flowlog.

</details>

<details>
<summary>Waarom bewijst een ontbrekende flowlog geen deny?</summary>

- [ ] Flowlogs tonen alles
- [ ] Denies bestaan niet
- [x] Geblokkeerde pogingen worden niet altijd gelogd

Combineer met tests.

</details>

<details>
<summary>Wat is in het schema van deze les het single point of failure voor routed access?</summary>

- [x] De subnet router
- [ ] De laptop van de gebruiker
- [ ] MagicDNS alleen

Valt hij uit, dan zijn het intranet en de interne DNS erachter onbereikbaar.

</details>

<details>
<summary>Wat neem je niet op in een verslag?</summary>

- [ ] Toestelnamen
- [ ] Testresultaten
- [x] Auth keys en tokens

Een gelekte sleutel moet je intrekken.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| ACL | Access Control List | toegangsregels |
| ZTNA | Zero Trust Network Access | toegang alleen per toegelaten stroom |
| HuJSON | Human JSON | JSON met commentaar |
| SSH | Secure Shell | versleuteld beheer op afstand |
| SNAT | Source NAT | bronadres vertalen |
| DNS | Domain Name System | namen naar adressen |
| TLS | Transport Layer Security | versleuteling van HTTPS |
| SIEM | Security Information and Event Management | centrale loganalyse |
| VPN | Virtual Private Network | afgeschermd pad over een vreemd netwerk |
| MFA | Multi-Factor Authentication | aanmelden met een tweede bewijs |
| JSON | JavaScript Object Notation | tekstnotatie voor gegevens |
| TCP | Transmission Control Protocol | verbinding met bevestiging |
| UDP | User Datagram Protocol | losse berichten zonder verbinding |
| ICMP | Internet Control Message Protocol | test- en foutberichten, gebruikt door ping |
| VM | Virtual Machine | virtuele computer |
| IP forwarding | Internet Protocol forwarding | pakketten voor anderen doorsturen |

## Kort overzicht

- Een route is geen toegangsrecht.
- Schrijf een expliciete deny-by-default-policy en test ook wat niet mag.
- Mensen in groups, servers met tags; wie tags uitdeelt, deelt rechten uit.
- Auth keys zijn geheimen en verwijderen geen toestellen.
- Tailscale SSH heeft een netwerkregel én een SSH-regel nodig.
- Adverteer breed indien nodig, laat smal toe.
- Test eerst op IP, daarna DNS, en ruim na afloop alles op.
