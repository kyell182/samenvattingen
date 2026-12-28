# Les 6: VPN policy en routed access

Les 5 ging over de vraag of je het doel kan **bereiken**. Deze les gaat over de vraag of je het **mag**. Ze is in eigen woorden geschreven bij de theorie van hoofdstuk 6 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch6). De workshops en opdrachten staan daar, niet hier.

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

Een werkende tunnel zegt niets over rechten. De juiste vraag is: **mag deze identiteit, vanaf dit toestel, naar deze dienst op dit protocol en deze poort, en blijft al de rest dicht?**

| Een route beantwoordt | Een access policy beantwoordt |
| --- | --- |
| **waarheen** gaat het pakket? | **mag** het? |

Stel voor elke stroom vier vragen: wie start, naar wat, welk protocol en welke poort, en waarom? Zonder reden kan je later niet beoordelen of de regel weg mag.

### ZTNA

Bij een klassieke VPN voelde het als een virtuele netwerkkabel: verbonden = binnen. **ZTNA** (*Zero Trust Network Access*) geeft alleen toegang tot wat uitdrukkelijk is toegelaten, op basis van gebruiker, toestel en doel. Een product maakt dat niet vanzelf waar: ook in Tailscale kan je "iedereen mag alles" schrijven.

### De gewenste stromen eerst

![Directe toegang tot een getagde VM en routed access via een subnet router](assets/vpn-policy.svg)

| Bron | Doel | Dienst | Verwacht |
| --- | --- | --- | --- |
| laptop | web-VM | tcp 80 | allow |
| laptop | web-VM | tcp 443 | deny |
| laptop | intranet | tcp 443 | allow |
| laptop | intranet | tcp 22 | deny |
| laptop | DNS | udp 53 | allow |

Schrijf die tabel **vóór** je configureert, anders pas je je verwachting aan het resultaat aan.

| | Direct device access | Routed access |
| --- | --- | --- |
| Tailscale op het doel | ja | niet nodig |
| policy wijst naar | toestel of tag | IP-adres of subnet |
| extra onderdeel | geen | subnet router |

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

Alle regels staan in één centraal bestand, in **HuJSON**: JSON waarin commentaar en een komma na het laatste element mogen.

| Sectie | Dient voor |
| --- | --- |
| `groups` | gebruikers bundelen |
| `hosts` | een naam voor een IP-adres |
| `tagOwners` | wie welke tag mag toekennen |
| `acls`, `grants` | netwerktoegang |
| `ssh` | Tailscale SSH |
| `autoApprovers` | routes automatisch goedkeuren |
| `tests`, `sshTests` | verwachtingen die moeten blijven kloppen |

### De valkuil van de standaardpolicy

Een nieuwe tailnet kan een policy hebben die **alles toelaat**. Pas met een expliciete toegangssectie geldt **deny by default**. Controleer dus altijd met een negatieve test.

### ACL's en grants

```json
{ "action": "accept", "src": ["autogroup:member"], "dst": ["tag:webserver:80"] }
{ "src": ["autogroup:member"], "dst": ["tag:webserver"], "ip": ["tcp:80"] }
```

| Regel | Wat doet het? |
| --- | --- |
| eerste regel | ACL-vorm: de poort staat achter het doel |
| tweede regel | grant-vorm: protocol en poort staan apart in `ip` |

**Grants** zijn aanbevolen voor nieuwe policies en kunnen ook rechten in een toepassing regelen. ACL's blijven werken. Staan beide in het bestand, dan tellen de toelatingen op: een smalle regel heft een brede niet op.

### Eigenschappen

| Eigenschap | Betekenis |
| --- | --- |
| deny by default | niet toegelaten is geblokkeerd |
| directioneel | A naar B geeft B niet het recht om A te starten |
| stateful | antwoorden op een toegelaten verbinding mogen terug |
| lokaal afgedwongen | de toestellen zelf filteren |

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

| Selector | Wie is dat? |
| --- | --- |
| een gebruiker | één persoon |
| `group:planners` | een zelfgemaakte groep |
| `autogroup:member` | alle directe leden |
| `autogroup:admin` | toestellen van beheerders |
| `autogroup:self` | je eigen andere toestellen |
| `autogroup:internet` | internet via een exit node |
| `*` | zowat alles |

```json
"groups": {
  "group:planners": ["sam@vandaele.example", "kim@vandaele.example"]
}
```

| Regel | Wat doet het? |
| --- | --- |
| `"group:planners": [...]` | verandert iemand van functie, dan pas je alleen deze lijst aan |

### User-owned of tagged

Een **laptop** hoort bij een persoon (*user-owned*): vertrekt die persoon, dan vervalt de toegang. Een **server** hoort niet bij een persoon maar bij een rol: geef hem een **tag**.

Een getagd toestel is **niet meer** van de gebruiker: de tag wordt zijn identiteit.

Meerdere tags **tellen op**. Een extra tag beperkt niets, ze kan juist een extra regel activeren.

### tagOwners is beveiliging

```json
"tagOwners": {
  "tag:webserver": ["autogroup:admin"],
  "tag:subnet-router": ["autogroup:admin"]
}
```

| Regel | Wat doet het? |
| --- | --- |
| `"tag:webserver": ["autogroup:admin"]` | alleen beheerders mogen een toestel die rol geven |

Mocht iedereen die tag toekennen, dan kan een eigen toestel zich voordoen als server en krijgt het diens rechten. **Wie tags mag uitdelen, bepaalt indirect de toegang.**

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

Een server zonder scherm kan niet in een browser aanmelden. Een **auth key** laat hem registreren.

| Eigenschap | Betekenis | Risico |
| --- | --- | --- |
| **one-off** | werkt één keer | weinig |
| **reusable** | werkt meermaals | diefstal levert veel valse toestellen |
| **ephemeral** | toestel verdwijnt vanzelf als het wegblijft | niet voor blijvende servers |
| **pre-approved** | geen aparte goedkeuring | meer macht voor de sleutel |
| **tagged** | toestel krijgt meteen een tag | verkeerde tag, verkeerde rechten |

```text
sudo tailscale logout
sudo tailscale up --auth-key=<AUTH-KEY> --hostname=vdl-web-01
tailscale status
tailscale ip -4
```

| Regel | Wat doet het? |
| --- | --- |
| `sudo tailscale logout` | meldt het toestel af van zijn huidige identiteit |
| `sudo tailscale up --auth-key=... --hostname=...` | meldt het opnieuw aan met de sleutel en een duidelijke naam |
| `tailscale status` | controleert of het verbonden is en onder welke naam |
| `tailscale ip -4` | toont het Tailscale-adres |

`<AUTH-KEY>` is een plaatshouder. Een echte sleutel hoort in een geheimenkluis, nooit in code, shellgeschiedenis of verslag.

### Drie soorten verval

| Begrip | Gevolg |
| --- | --- |
| **auth key verloopt** | je kan er geen nieuwe toestellen meer mee aanmelden |
| **auth key ingetrokken** | hetzelfde, op jouw initiatief |
| **device key verloopt** | een bestaand toestel moet opnieuw aanmelden |

Een verlopen auth key **verwijdert geen toestel**. Bij getagde toestellen staat het verval van de device key meestal uit, dus nakijken en opruimen is des te belangrijker.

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
| `"proto": "tcp"` | alleen TCP (zonder deze regel ook andere protocollen) |
| `"dst": ["tag:webserver:80"]` | toestellen met die tag, alleen poort 80 |

Een **ping** gebruikt geen poort. Gebruik ze om bereikbaarheid te testen, niet om een poortregel te bewijzen.

```json
"hosts": { "intranet": "172.16.40.10" }
```

| Regel | Wat doet het? |
| --- | --- |
| `"intranet": "172.16.40.10"` | in regels mag je nu `intranet:443` schrijven; wijst de naam fout, dan is de regel fout |

### Deny by omission

Je schrijft geen aparte deny-regels: **wat niet matcht, is geweigerd**. Dat geldt alleen als er geen brede regel tussen staat.

```json
{ "action": "accept", "src": ["*"], "dst": ["*:*"] }
```

| Regel | Wat doet het? |
| --- | --- |
| `"src": ["*"], "dst": ["*:*"]` | iedereen mag overal op elke poort; alle smalle regels zijn daarmee waardeloos |

Versmal in stappen: behoefte opschrijven, kleinste bron, precies doel, protocol en poort, reden, tests, brede regel **weg**.

### Policytests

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
| `"accept"` | dit moet toegelaten blijven |
| `"deny"` | dit moet geweigerd blijven |

Faalt een test, dan weigert Tailscale de nieuwe policy. Ze testen alleen de **regels**: niet of de dienst draait, de route er is of het certificaat klopt.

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

| Vorm | Wat gebeurt er? |
| --- | --- |
| klassieke SSH | naar `sshd` over LAN of internet |
| OpenSSH over Tailscale | naar `sshd` via het Tailscale-adres |
| **Tailscale SSH** | Tailscale zelf neemt poort 22 over en gebruikt je identiteit |

Drie voorwaarden, alle drie nodig:

```mermaid
flowchart TD
    A[Tailscale SSH aan op de server] --> B[Netwerkregel: tcp 22 toegelaten] --> C[SSH-regel: deze bron als deze gebruiker] --> D[Sessie werkt]
```

```text
sudo tailscale set --ssh
```

| Regel | Wat doet het? |
| --- | --- |
| `sudo tailscale set --ssh` | zet Tailscale SSH aan op deze server |

```json
"ssh": [
  { "action": "accept", "src": ["autogroup:member"], "dst": ["tag:webserver"], "users": ["debian"] }
]
```

| Regel | Wat doet het? |
| --- | --- |
| `"src"` en `"dst"` | wie naar welke servers |
| `"users": ["debian"]` | alleen als de lokale gebruiker `debian`, dus niet als `root` |

Met `"action": "check"` moet de gebruiker zich periodiek opnieuw aanmelden, zinvol voor gevoelig beheer. Een `nc`-test op poort 22 zegt alleen dat de poort open is, niet wie mag aanmelden.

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

Een **subnet router** maakt een netwerk bereikbaar waarvan de toestellen zelf geen Tailscale draaien.

| Voorwaarde | Typische fout |
| --- | --- |
| Tailscale op de router | toestel offline |
| IP forwarding | niet actief na herstart |
| route geadverteerd | verkeerd prefix |
| route goedgekeurd | blijft in wachtrij |
| route geaccepteerd door client | Linux doet dat niet vanzelf |
| policy laat de stroom toe | pakket wordt gefilterd |
| firewall op het LAN en de host | blokkeert alsnog |
| terugweg of SNAT | antwoord komt niet terug |

```text
sudo sysctl -w net.ipv4.ip_forward=1
sudo tailscale up --advertise-routes=172.16.40.0/24 --hostname=vdl-router
sudo tailscale set --accept-routes
```

| Regel | Wat doet het? |
| --- | --- |
| `sysctl -w net.ipv4.ip_forward=1` | laat Linux pakketten doorsturen; weg na een herstart |
| `--advertise-routes=172.16.40.0/24` | de router meldt dat dit netwerk via hem gaat |
| `--accept-routes` | op de **Linux-client**: gebruik aangeboden routes |

### SNAT

| | Met SNAT (standaard) | Zonder SNAT |
| --- | --- | --- |
| het doel ziet als bron | de router | de echte client |
| terugweg | vanzelf goed | het LAN heeft een route nodig |

### Beperken

Route en policy zijn verschillende lagen: route zonder toelating wordt gefilterd, toelating zonder route heeft geen pad. Een brede route verplicht je niet om alles toe te laten:

| Doel | Betekenis |
| --- | --- |
| `172.16.40.10:443` | HTTPS op het intranet, **achter** de router |
| `tag:subnet-router:22` | beheer van de router **zelf** |

Het ene geeft niet automatisch het andere.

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

| | MagicDNS | Split DNS |
| --- | --- | --- |
| namen van | tailnet-toestellen | records in een interne zone |
| voorbeeld | `vdl-web-01` | `intranet.vandaele.internal` |
| resolver nodig | nee | ja, bijvoorbeeld `172.16.40.53` |

Split DNS zegt alleen **welke** resolver een zone beantwoordt. Je hebt daarnaast een route ernaartoe en een regel voor poort 53 nodig (UDP, soms TCP).

Test in deze volgorde:

```text
curl -kI https://172.16.40.10
nslookup intranet.vandaele.internal
curl -kI https://intranet.vandaele.internal
```

| Regel | Wat doet het? |
| --- | --- |
| `curl -kI https://172.16.40.10` | test route, regel en dienst; `-I` haalt alleen de headers, `-k` negeert het certificaat (alleen in een labo) |
| `nslookup intranet...` | test of de naam opgezocht wordt |
| `curl -kI https://intranet...` | test de hele keten op naam |

### Exit node

Een exit node is voor **internet**, een subnet router voor **privénetwerken**. Recht op `autogroup:internet` betekent niet dat de client er vanzelf een kiest. Bedenk wie er een mag aanbieden, de capaciteit, de privacy en wat er bij uitval gebeurt.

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

```mermaid
flowchart TD
    A[Identiteit en toestel] --> B[Route of rechtstreeks pad] --> C[Tailnet policy] --> D[Router en hostfirewall] --> E[Dienst luistert] --> F[Rechten in de toepassing]
```

| Symptoom | Kijk eerst naar |
| --- | --- |
| peer onbereikbaar | `tailscale status` en policy |
| ping werkt, webpagina niet | regel voor poort 80, firewall, webdienst |
| IP werkt, naam niet | DNS |
| poort 22 open, aanmelden faalt | SSH-regel of lokale gebruiker |
| aanmelden werkt, actie geweigerd | rechten in de toepassing |

| Foutmelding | Betekent meestal |
| --- | --- |
| timeout | filtering, route of stil toestel |
| connection refused | host bereikbaar, niets luistert |
| name not resolved | DNS |
| certificaatfout | naam of vertrouwen, niet de route |
| 403 | netwerk werkt, de toepassing weigert |

Verander **één ding per keer** en zet nooit "even" `*:*` aan om te zoeken.

```text
ss -lntup
```

| Regel | Wat doet het? |
| --- | --- |
| `ss -lntup` | toont op Linux welke programma's op welke TCP- en UDP-poorten luisteren |

### Opruimen en bewijs

Sleutel intrekken, toestel verwijderen, route uitzetten en regel weghalen zijn **vier aparte** acties.

| Bron | Toont |
| --- | --- |
| configuratie-auditlog | wie de policy, routes, DNS of tags wijzigde |
| netwerkflowlog | welke verbindingen er waren (niet de inhoud) |
| policytest | wat de regels beslissen |
| test op de client | wat er echt gebeurt |

Een geweigerde poging staat niet altijd in een flowlog. Een ontbrekende logregel bewijst dus niets.

In productie komen daar bij: gescheiden rollen, twee subnet routers, policy met review en versiebeheer, geldige certificaten en automatisch opruimen.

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

## Kort overzicht

- Een route is geen toegangsrecht.
- Schrijf een expliciete deny-by-default-policy en test ook wat niet mag.
- Mensen in groups, servers met tags; wie tags uitdeelt, deelt rechten uit.
- Auth keys zijn geheimen en verwijderen geen toestellen.
- Tailscale SSH heeft een netwerkregel én een SSH-regel nodig.
- Adverteer breed indien nodig, laat smal toe.
- Test eerst op IP, daarna DNS, en ruim na afloop alles op.
