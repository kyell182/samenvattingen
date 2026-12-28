# Les 10: Identity-aware access met Traefik en Authentik

Les 8 publiceerde webapps, les 9 wist wie de gebruiker is. Hier komen ze samen: de proxy laat alleen door wie voor **die** applicatie toegelaten is. Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 10 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch10). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 10](../samenvattingen/Hoofdstuk%2010%20-%20Identity-aware%20access%20-%20samenvatting.md).

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn namen zijn verzonnen voor deze les.

**Na deze les kan je:**

- netwerktoegang en applicatietoegang onderscheiden;
- application, provider, outpost en Traefik uit elkaar houden;
- forward auth stap voor stap uitleggen;
- single-application en domain-level kiezen;
- step-up MFA en identity-headers beoordelen;
- sessies, logs en fail-closed uitleggen;
- bewijzen dat er geen omweg is.

## De route door deze les

```mermaid
flowchart TD
    A[1. Bereiken is niet mogen] --> B[2. De onderdelen] --> C[3. Forward auth] --> D[4. Routes en outpostpad]
    D --> E[5. Groepen en step-up MFA] --> F[6. Identity-headers] --> G[7. Sessies, logs en storingen] --> H[8. Testen, VPN en productie]
```

## 1. Bereiken is niet mogen

Kort wat je uit de vorige lessen nodig hebt. Een **reverse proxy** (hier Traefik) ontvangt alle webverzoeken en stuurt ze door naar de juiste server erachter, de **backend**. Een **identity provider** (IdP, hier Authentik) meldt gebruikers centraal aan.

Een **firewallregel** kijkt naar IP-adressen, protocol en poorten: "verkeer uit het VPN-subnet mag naar de monitoringserver op poort 443". Dat opent een netwerkpad, maar zegt niet **welke mens** erachter zit. Een IP-adres is geen identiteit:

| Situatie | Waarom het adres niets bewijst |
| --- | --- |
| NAT (adresvertaling) | een heel kantoor komt met hetzelfde publieke adres |
| VPN-pool | adressen worden telkens aan andere gebruikers uitgedeeld |
| gedeeld toestel | meerdere personen op een machine |
| proxy | de backend ziet het adres van de proxy |
| besmet toestel | een aanvaller gebruikt een toegelaten adres |

Een bron-IP is niet nutteloos: het is **context** (dit komt via de VPN), maar geen bewijs van wie je bent.

### Drie aparte vragen

| Vraag | Wordt beantwoord door |
| --- | --- |
| 1. Bereikt de client het toegangspunt? | netwerk en firewall |
| 2. Wie is de gebruiker? | **authenticatie** (bewijzen wie je bent) |
| 3. Mag die **deze** app openen? | **autorisatie** (beslissen wat je mag) |

```mermaid
flowchart TD
    A[Kim bereikt Traefik] --> B[Kim meldt zich aan bij Authentik] --> C{Zit Kim in de juiste groep?}
    C -->|ja| D[App opent]
    C -->|nee| E[Deny]
```

Kim kan stap 1 en 2 halen en bij stap 3 terecht geweigerd worden. Toegang die per applicatie afhangt van wie je bent en in welke groep je zit, noem je **identity-aware access**. Een **identity-aware proxy** is een proxy die dat controleert voor hij doorstuurt.

### Wat dit niet oplost

| Resterend probleem | Waarom |
| --- | --- |
| kwetsbare backend | aanmelden dicht geen lek in de software; updates blijven nodig |
| rechten binnen de app | wie een ticket mag wissen, beslist de app zelf |
| SSH, RDP, databankverkeer | een controle voor HTTP (webverkeer) beschermt die niet vanzelf |
| malware op een aangemeld toestel | die kan de geldige sessie misbruiken |
| segmentatie | backends moeten nog altijd van directe toegang afgeschermd worden |

### Test jezelf

<details>
<summary>Waarom is een IP-adres geen identiteit?</summary>

- [ ] Ze zijn versleuteld
- [x] Meerdere mensen kunnen erachter zitten
- [ ] IP-adressen bestaan niet

Denk aan NAT en VPN-pools.

</details>

<details>
<summary>Welke drie vragen zijn apart?</summary>

- [ ] DNS, DHCP, NTP
- [x] Bereiken, wie, mag
- [ ] Kabel, switch, router

Elke vraag een eigen controle.

</details>

<details>
<summary>Kan authenticatie slagen en toegang toch geweigerd worden?</summary>

- [ ] Nee
- [ ] Alleen zonder DNS
- [x] Ja

De groep beslist.

</details>

<details>
<summary>Wat beslist een firewall niet?</summary>

- [ ] Welk adres door mag
- [x] Welke mens de app opent
- [ ] Welke poort open is

Ze kijkt naar netwerkgegevens.

</details>

<details>
<summary>Patcht authenticatie een kwetsbare backend?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen met MFA

Andere maatregelen blijven nodig.

</details>

<details>
<summary>Beschermt forward auth voor HTTP ook SSH?</summary>

- [ ] Altijd
- [ ] Alleen met DNS
- [x] Niet vanzelf

Het gaat om webverkeer.

</details>

<details>
<summary>Wat voegt identity-aware access toe?</summary>

- [x] Gebruikers- en groepscontext per app
- [ ] Nieuwe VLAN's
- [ ] Meer bandbreedte

De beslissing is persoonlijk.

</details>

<details>
<summary>Wie bepaalt wie tickets mag wissen?</summary>

- [ ] De router
- [ ] De DNS-server
- [x] De applicatie zelf

Fijnmazige rechten.

</details>

<details>
<summary>Is een bron-IP nutteloos?</summary>

- [ ] Alleen voor DNS
- [ ] Ja
- [x] Nee, het is context maar geen bewijs

Het kan bv. VPN aanduiden.

</details>

<details>
<summary>Kan malware op een aangemeld toestel de sessie misbruiken?</summary>

- [ ] Nee
- [ ] Alleen op Linux
- [x] Ja

Daarom ook endpointbeheer.

</details>

## 2. De onderdelen

![Traefik vraagt eerst aan de outpost of een verzoek door mag, pas daarna gaat het naar de backend](assets/forward-auth.svg)

In Authentik beschrijf je eerst **wat** er beschermd wordt. Daarvoor zijn er twee configuratieobjecten:

- de **application**: de app zoals gebruikers ze kennen, met naam, adres en **bindings** (koppelingen die zeggen welke gebruikers of groepen erin mogen);
- de **provider**: de technische manier van beschermen.

Voor deze les is dat een **proxy provider**. Daarnaast is er een draaiend programma nodig dat de controle echt uitvoert: de **outpost**.

Drie dingen met "proxy" in de naam, die niet hetzelfde zijn:

| Onderdeel | Is | Doet |
| --- | --- | --- |
| **proxy provider** | configuratie, ontvangt zelf geen verkeer | beschrijft modus, externe URL en flows |
| **proxy outpost** | draaiend proces | voert die controle uit |
| **Traefik** | reverse proxy | stuurt het echte verzoek naar de backend |

Vergelijk: de provider is het reglement, de outpost de bewaker die het toepast, Traefik de deur.

De **external host** is het exacte adres dat de gebruiker in de browser intikt, met `http` of `https`, hostnaam en eventueel poort. Een **flow** is een reeks stappen in Authentik, zoals de aanmeldstappen.

| Vraag | Waar ingesteld |
| --- | --- |
| wie mag de app openen | Authentik application en bindings |
| welke login- en toegangsflow | proxy provider |
| welke hostnaam | Traefik-router **en** external host van de provider |
| welke interne backend | Traefik-service |

De **Traefik-router** bepaalt welke verzoeken bij een route horen; de **Traefik-service** bevat het interne adres van de backend. De provider kent dat interne adres in deze opstelling niet. Een provider aanmaken publiceert dus niets: Traefik heeft nog routers en services nodig. En de hostnaam moet aan beide kanten overeenkomen, anders vindt de outpost niet welke provider bij het verzoek hoort.

### Toewijzen aan de outpost

De provider moet aan de outpost **toegewezen** zijn. Een outpost bedient niet automatisch alles; ontbreekt de koppeling, dan bestaan application en provider wel, maar kan de outpost ze niet afhandelen.

| Soort outpost | Draait waar | Voordeel | Nadeel |
| --- | --- | --- | --- |
| **embedded outpost** | mee in de Authentik-server | eenvoudig, niets extra | deelt capaciteit en plaats met Authentik |
| losse outpost | eigen container of server | eigen netwerkzone, apart schalen | meer te beheren |

(Een **container** is een afgesloten pakketje waarin een programma draait.)

### Test jezelf

<details>
<summary>Wat is de proxy provider?</summary>

- [ ] Een draaiende container
- [ ] Een firewall
- [x] Een configuratieobject

Ze beschrijft de controle.

</details>

<details>
<summary>Wat is de outpost?</summary>

- [x] De component die de controle uitvoert
- [ ] Een database
- [ ] Een DNS-record

Ze draait echt.

</details>

<details>
<summary>Wat doet Traefik bij forward auth?</summary>

- [ ] Gebruikers beheren
- [ ] Wachtwoorden opslaan
- [x] Het echte verkeer naar de backend sturen

Na een allow.

</details>

<details>
<summary>Waar staat de interne backend-URL?</summary>

- [ ] In de provider
- [ ] In de binding
- [x] In de Traefik-service

Traefik routeert.

</details>

<details>
<summary>Waar staan de bindings (les 10)?</summary>

- [x] Op de Authentik application
- [ ] In DNS
- [ ] In Traefik

Wie mag erin.

</details>

<details>
<summary>Wat als de provider niet aan de outpost toegewezen is?</summary>

- [ ] Niets
- [ ] Alles gaat open
- [x] De outpost kan ze niet afhandelen

De koppeling is expliciet.

</details>

<details>
<summary>Wat is een embedded outpost?</summary>

- [x] Een outpost die mee draait in Authentik
- [ ] Een outpost op de laptop
- [ ] Een tweede proxy

Eenvoudig voor een klein lab.

</details>

<details>
<summary>Wat is een voordeel van een losse outpost?</summary>

- [ ] Geen configuratie nodig
- [x] Eigen zone en schaalbaarheid
- [ ] Geen Authentik nodig

Wel meer beheer.

</details>

<details>
<summary>Publiceert een provider de app vanzelf?</summary>

- [ ] Ja
- [ ] Alleen met TLS
- [x] Nee

Traefik heeft routes nodig.

</details>

<details>
<summary>Waarmee moet de external host overeenkomen?</summary>

- [ ] Het MAC-adres
- [x] De hostnaam in de Traefik-router
- [ ] De naam van de container

Inclusief scheme en poort.

</details>

## 3. Forward auth

Je kan een app op twee manieren achter de IdP zetten. Bij **native OIDC** kan de app zelf met de IdP praten (OIDC, OpenID Connect, is het aanmeldprotocol uit les 9). Veel oudere apps kunnen dat niet. Daarvoor dient **forward auth** ("doorgestuurde authenticatie"): Traefik blijft de proxy, maar vraagt voor **elk** beschermd verzoek eerst een oordeel aan de outpost. Pas bij een ja gaat het verzoek naar de backend.

Die extra stap in Traefik heet een **middleware**: een bewerking die een router op het verzoek toepast.

<StappenSpeler reeks="forward-auth" />

Stap voor stap zonder bestaande **sessie** (het "je bent aangemeld"-geheugen, bijgehouden met een cookie in je browser):

1. Kim vraagt de monitoringpagina op.
2. Traefik stuurt een aparte controlevraag naar de outpost.
3. De outpost vindt geen sessie en Kim wordt naar de loginpagina van Authentik gestuurd (een **redirect**).
4. Na het aanmelden komt de browser terug en krijgt een cookie.
5. Kim vraagt de pagina opnieuw op. Traefik controleert **opnieuw** bij de outpost, die nu de sessie en de bindings bekijkt.
6. Bij allow stuurt Traefik het oorspronkelijke verzoek naar de backend, met enkele extra headers over wie Kim is.

| Situatie | Gevolg | Bereikt de backend? |
| --- | --- | --- |
| geen sessie | redirect naar login | nog niet |
| juiste persoon, verkeerde groep | deny | nee |
| juiste persoon en groep | allow | ja |

Twee dingen om te onthouden. De backend ziet het **wachtwoord** nooit: dat gaat alleen naar de IdP. En het echte applicatieverkeer (pagina's, bestanden) loopt via **Traefik**, niet via de outpost; die geeft alleen ja of nee.

Een loginpagina zien bewijst niet dat de autorisatie klopt. Ze toont alleen dat de controle actief is. Of de verkeerde groep geweigerd wordt, weet je pas na een deny-test.

| | Native OIDC | Forward auth |
| --- | --- | --- |
| wie spreekt het protocol | de app zelf | proxy en outpost |
| de app krijgt | **tokens** (ondertekende toegangsbewijzen) en **claims** (gegevens over de gebruiker) | **headers**: extra regels in het HTTP-verzoek |
| geschikt voor oude app | alleen na aanpassing | meestal wel, zonder code te wijzigen |

Native OIDC is vaak beter geïntegreerd als de app het goed ondersteunt. Forward auth is de oplossing als je de app niet kan of wil aanpassen.

### Test jezelf

<details>
<summary>Wat vraagt Traefik voor een beschermd verzoek?</summary>

- [ ] Het wachtwoord aan de backend
- [x] Of de outpost het toelaat
- [ ] De DNS om toegang

Pas daarna verder.

</details>

<details>
<summary>Wat gebeurt zonder geldige sessie?</summary>

- [ ] De backend antwoordt
- [x] Redirect naar de login
- [ ] Stille toegang

Eerst aanmelden.

</details>

<details>
<summary>Bereikt een geweigerd verzoek de backend?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen de headers

Traefik stopt het.

</details>

<details>
<summary>Ziet de backend het wachtwoord?</summary>

- [x] Nee
- [ ] Alleen bij TOTP
- [ ] Ja

Het blijft bij de IdP.

</details>

<details>
<summary>Wat bewijst een loginredirect niet?</summary>

- [x] Dat de autorisatie klopt
- [ ] Dat er geen sessie is
- [ ] Dat forward auth actief is

Test ook een deny.

</details>

<details>
<summary>Voor welke app is forward auth handig?</summary>

- [x] Een oude app zonder SSO
- [ ] Een switch zonder web
- [ ] Een printerkabel

Zonder haar code te wijzigen.

</details>

<details>
<summary>Wat krijgt een app bij native OIDC?</summary>

- [x] Tokens en claims
- [ ] Niets
- [ ] Alleen een IP

Ze spreekt het protocol zelf.

</details>

<details>
<summary>Wat krijgt ze meestal bij forward auth?</summary>

- [ ] Het client secret
- [ ] Een VLAN
- [x] Identity-headers

Na de controle.

</details>

<details>
<summary>Wie proxyt de applicatiegegevens?</summary>

- [ ] De outpost altijd
- [x] Traefik
- [ ] Authentik core

De outpost beoordeelt.

</details>

<details>
<summary>Wat gebeurt na de login voor de backend bereikt wordt?</summary>

- [ ] DNS wordt gewist
- [ ] Niets
- [x] Een nieuwe controle met de sessie

Dan pas allow.

</details>

## 4. Routes en het outpostpad

Eerst beslis je **per applicatie** wie erin mag, daarna pas configureer je. Een publieke route is geen fout, zolang het een bewuste keuze is.

| Applicatie | Doelgroep | Beleid |
| --- | --- | --- |
| publieke status | iedereen | geen login |
| intranet | medewerkers | `vdl-employees` |
| monitoring | IT | `vdl-it` |
| admin | beheerders | `vdl-it-admins` plus MFA |
| partnerportaal | partners | `vdl-partners` |

(**MFA**, multi-factorauthenticatie: naast het wachtwoord nog een tweede bewijs.) Vergeet je de forward-auth-middleware op een router, dan werkt alles "normaal": de naam klopt, de pagina verschijnt, alleen zonder login. Alleen een negatieve test (anoniem openen, dus zonder aangemeld te zijn) toont dat.

### Single-application of domain-level

Forward auth kent twee modi. Bij **single-application** heeft elke app een eigen application en provider. Bij **domain-level** beschermt een enkele provider alle apps onder een gedeeld domein, zoals `*.vandaele.internal` (het sterretje staat voor elke naam).

| | Single-application | Domain-level |
| --- | --- | --- |
| providers | een per app | een voor `*.domein` |
| eigen doelgroep per app | ja | **nee** |
| eigen MFA-flow per app | ja | nee |
| beheerwerk | meer | minder |

Twintig tools die allemaal voor alle medewerkers zijn: domain-level past en scheelt werk. Partners die maar een portaal mogen zien, of een admin met eigen MFA: single-application, want bij domain-level kan je per app geen andere bindings afdwingen.

### Het outpostpad

Bij het aanmelden moet de browser met de outpost kunnen praten, op hetzelfde adres als de app. Daarvoor is het vaste pad `/outpost.goauthentik.io/` gereserveerd. Langs daar verlopen de start van de login, de terugkeer na het aanmelden (**callback**) en het uitloggen.

```yaml
http:
  routers:
    monitoring:
      rule: "Host(`monitoring.vandaele.internal`)"
      middlewares:
        - authentik
      service: monitoring
    monitoring-outpost:
      rule: "Host(`monitoring.vandaele.internal`) && PathPrefix(`/outpost.goauthentik.io/`)"
      priority: 100
      service: authentik-outpost
```

| Regel | Wat doet het? |
| --- | --- |
| `monitoring:` | de gewone route naar de app |
| `rule: "Host(...)"` | geldt voor deze hostnaam |
| `middlewares: authentik` | eerst forward auth, dan pas de backend |
| `service: monitoring` | de backend van de app |
| `monitoring-outpost:` | aparte route voor login, callback en logout |
| `PathPrefix(...)` | alleen paden die zo beginnen; `&&` betekent dat beide voorwaarden moeten kloppen |
| `priority: 100` | bij twee passende routes wint de hoogste; zo vangt de gewone route dit pad niet weg |
| `service: authentik-outpost` | stuur naar de outpost zelf |
| geen `middlewares` | anders moet je aangemeld zijn om te kunnen aanmelden: een **redirectloop** (eindeloos doorverwijzen) |

Ontbreekt de outpostroute, dan krijg je een 404 of start de login niet. Testen kan met `/outpost.goauthentik.io/ping`: status **204** (gelukt, geen inhoud) bewijst dat de naam, de route en de outpost bereikbaar zijn. Het bewijst niets over de groep, MFA of de backend.

### Test jezelf

<details>
<summary>Wat gebeurt als de middleware op een router ontbreekt?</summary>

- [x] De app opent zonder login
- [ ] De router verdwijnt
- [ ] Alles geeft 404

Alleen een negatieve test toont het.

</details>

<details>
<summary>Is een publieke route een fout?</summary>

- [x] Nee, als ze bewust zo is
- [ ] Alleen zonder DNS
- [ ] Ja, altijd

Classificeer eerst.

</details>

<details>
<summary>Wat kan domain-level niet?</summary>

- [ ] Login vragen
- [x] Per app andere bindings afdwingen
- [ ] Meerdere hosts bedienen

Een gedeelde provider.

</details>

<details>
<summary>Wanneer past domain-level?</summary>

- [ ] Partners apart
- [ ] Admin met eigen MFA
- [x] Veel apps met hetzelfde beleid

Minder objecten.

</details>

<details>
<summary>Welk pad heeft een eigen route nodig?</summary>

- [ ] /admin/api
- [ ] /login.php
- [x] /outpost.goauthentik.io/

Voor callback en logout.

</details>

<details>
<summary>Waarom geen forward auth op het outpostpad?</summary>

- [ ] DNS verbiedt het
- [ ] Het is te traag
- [x] Anders ontstaat een redirectloop

Je kan dan niet aanmelden.

</details>

<details>
<summary>Waarom een hogere prioriteit?</summary>

- [ ] Voor TLS
- [x] Het specifieke pad moet eerst matchen
- [ ] Voor de snelheid

Anders vangt de approute het.

</details>

<details>
<summary>Wat bewijst ping met status 204?</summary>

- [ ] Dat de groep klopt
- [x] Dat de route tot de outpost werkt
- [ ] Dat MFA werkt

Alleen het technische pad.

</details>

<details>
<summary>Ontbreekt de outpostrouter: symptoom?</summary>

- [x] 404 of login start niet
- [ ] Alles sneller
- [ ] DNS-fout

Het authpad komt niet aan.

</details>

<details>
<summary>Wat beslis je voor je configureert?</summary>

- [x] Per app doelgroep en beleid
- [ ] De containernamen alleen
- [ ] De kleur van de logo's

Eerst classificeren.

</details>

## 5. Groepen en step-up MFA

Een **groep** bundelt gebruikers met dezelfde taak. Een **binding** koppelt die groep aan een application. Zo vertaal je "monitoring is voor IT" naar de techniek.

| Gebruiker | Groepen | Intranet | Monitoring | Admin | Partner |
| --- | --- | --- | --- | --- | --- |
| Sam | `vdl-employees` | allow | deny | deny | deny |
| Kim | employees, it, it-admins | allow | allow | na MFA | deny |
| Noa (extern) | `vdl-partners` | deny | deny | deny | allow |

`vdl-it` en `vdl-it-admins` zijn bewust apart: dashboards bekijken is iets anders dan instellingen wijzigen, en niet elke IT'er moet het tweede kunnen (**least privilege**: niet meer rechten dan nodig). Verlaat Kim het adminteam maar blijft ze in IT, dan haal je alleen `vdl-it-admins` weg. Een application **zonder** binding staat in Authentik standaard open voor elke aangemelde gebruiker.

### Step-up

Kim meldde zich deze ochtend aan voor het intranet en heeft dus een SSO-sessie (eenmaal aanmelden, meerdere apps). Voor het adminportaal is dat niet genoeg. **Step-up authentication** vraagt voor een gevoelige app een **extra of verse** controle, hier een **TOTP**-code (de zescijferige code uit een authenticator-app).

```mermaid
flowchart TD
    A[Kim heeft een SSO-sessie] --> B[Opent admin] --> C{In vdl-it-admins?}
    C -->|nee| D[Deny]
    C -->|ja| E{TOTP geldig?}
    E -->|nee of geen toestel| D
    E -->|ja| F[Toegang]
```

Waar stel je dat in? Een provider heeft twee relevante flows:

| Flow | Wanneer |
| --- | --- |
| **authentication flow** | als je nog niet aangemeld bent: wie ben je? |
| **authorization flow** | telkens voor je bij deze provider binnen mag: welke extra stap? |

Door SSO wordt de authentication flow niet opnieuw doorlopen. De extra controle moet daarom in de **authorization flow** van de adminprovider zitten.

Drie toestanden die niet hetzelfde zijn:

| Toestand | Genoeg? |
| --- | --- |
| toestel geregistreerd | nee: het bewijst niet dat de persoon het nu bij zich heeft |
| code gevalideerd in de juiste flow | ja |
| recent gevalideerd | hangt af van de ingestelde termijn; bij `seconds=0` wordt telkens opnieuw gevraagd |

En wat als iemand nog geen TOTP-toestel heeft? Dat stel je in bij de MFA-stap:

| Zonder factor | Gedrag |
| --- | --- |
| Skip | gaat verder zonder MFA: fout voor admin |
| Deny | geweigerd: dit is **fail-closed** (bij twijfel dicht); registratie moet vooraf gebeuren |
| Configure | eerst registreren in de flow: controleer dan goed wie het is, want een dief van het wachtwoord kan zijn eigen toestel koppelen |

Een goede test: zet Sam tijdelijk in de admingroep zonder TOTP. Met Deny moet hij geweigerd worden, want de groep alleen is niet genoeg.

### Test jezelf

<details>
<summary>Wie krijgt monitoring in het voorbeeld?</summary>

- [x] Leden van vdl-it
- [ ] Alle medewerkers
- [ ] Partners

Least privilege.

</details>

<details>
<summary>Waarom een aparte admingroep?</summary>

- [x] Niet elke IT'er hoeft admin te zijn
- [ ] Voor de DNS
- [ ] Omdat namen lang moeten zijn

Kijken is niet wijzigen.

</details>

<details>
<summary>Is een app zonder binding zeker gesloten?</summary>

- [ ] Ja
- [ ] Altijd
- [x] Nee

Ze kan breder openstaan.

</details>

<details>
<summary>Wat is step-up authentication?</summary>

- [x] Een extra of verse controle voor gevoelige toegang
- [ ] Een nieuw wachtwoord per dag
- [ ] Een snellere login

Bovenop SSO.

</details>

<details>
<summary>In welke flow zit de extra controle?</summary>

- [ ] De DNS-flow
- [x] De authorization flow van de provider
- [ ] De DHCP-flow

De login is al voorbij.

</details>

<details>
<summary>Is een geregistreerd TOTP-toestel genoeg bewijs?</summary>

- [ ] Alleen voor admin
- [ ] Ja
- [x] Nee

Het moet gevalideerd worden.

</details>

<details>
<summary>Wat doet Skip bij een gebruiker zonder factor?</summary>

- [x] Laat door zonder MFA
- [ ] Weigert
- [ ] Registreert

Fout voor verplichte MFA.

</details>

<details>
<summary>Welke keuze is fail-closed?</summary>

- [x] Deny
- [ ] Geen
- [ ] Skip

Registratie regel je vooraf.

</details>

<details>
<summary>Sam tijdelijk in de admingroep zonder TOTP: verwacht?</summary>

- [x] Deny
- [ ] Allow
- [ ] Redirectloop

Groep alleen is niet genoeg.

</details>

<details>
<summary>Kim verlaat het adminteam: wat verwijder je?</summary>

- [ ] Het account
- [ ] Alle groepen
- [x] Alleen vdl-it-admins

De rest blijft nodig.

</details>

## 6. Identity-headers

Na een allow weet de outpost wie de gebruiker is. De backend weet dat niet. Daarom geeft de outpost die gegevens terug als **HTTP-headers** (regels `naam: waarde` in een verzoek), en Traefik plakt ze op het verzoek naar de backend. Alleen de headers die in de lijst `authResponseHeaders` staan, worden gekopieerd. Zo krijgt de app niet meer persoonsgegevens dan nodig (**dataminimalisatie**).

```text
X-authentik-username: kim
X-authentik-groups: vdl-employees|vdl-it
X-authentik-email: kim@vandaele.example
X-authentik-uid: 7c1f...
```

| Regel | Wat doet het? |
| --- | --- |
| `username` | naam om te tonen of te koppelen |
| `groups` | de groepen, gescheiden door `\|`, bijvoorbeeld voor een beperkte rol in de app |
| `email` | contact, geen vaste sleutel |
| `uid` | vaste, gehashte (onherkenbaar omgerekende) code per gebruiker, om een lokaal profiel aan te koppelen |

Een naam of e-mailadres kan wijzigen, bijvoorbeeld na een huwelijk. Gebruik je het als sleutel, dan lijkt het daarna een andere persoon. De `uid` blijft gelijk.

De headers vervangen de autorisatie in de app niet: forward auth zegt "Kim mag de ticketapp openen", de ticketapp beslist of Kim een wachtrij mag wissen.

### Header spoofing

Headers zijn gewone tekst. Een client kan zelf `X-authentik-username: admin` meesturen en hopen dat de app het gelooft. Dat heet **header spoofing**. Het is alleen onschadelijk als:

- de backend **geen** eigen gepubliceerde poort heeft (niet van buiten bereikbaar) en de firewall alleen de proxy toelaat;
- de proxy de identiteitsheaders van de client **overschrijft of verwijdert** met wat uit de controle komt;
- de backend alleen verzoeken van de bekende proxy vertrouwt.

> [!NOTE]
> **Extra** (niet uit de cursus)
> Traefik vervangt precies de headers die in `authResponseHeaders` staan. Een andere header die de client verzint, gaat ongewijzigd door. Laat de app dus alleen steunen op headers uit die lijst.

```text
curl -i -H "X-authentik-username: admin" https://admin.vandaele.internal
curl -I http://172.16.70.20:8080
```

| Regel | Wat doet het? |
| --- | --- |
| eerste regel | stuurt met `curl` (webverzoeken vanaf de opdrachtregel) een valse header mee; `-i` toont ook de antwoordheaders. Zonder sessie mag je niets van admin zien |
| tweede regel | probeert de backend rechtstreeks, buiten de proxy om; `-I` vraagt alleen de headers op. Dit moet mislukken |

Doe **beide**. De eerste test toont alleen dat de weg via Traefik de valse naam niet aanvaardt. Ze zegt niets over een achterdeur: is poort 8080 rechtstreeks bereikbaar, dan slaat een aanvaller Traefik over en gelooft de backend zijn header.

### Test jezelf

<details>
<summary>Wat is header spoofing?</summary>

- [ ] DNS-vergiftiging
- [x] Een client stuurt zelf een identiteitsheader
- [ ] Een nagemaakte kabel

De backend mag dat niet geloven.

</details>

<details>
<summary>Wie levert de betrouwbare headerwaarden?</summary>

- [ ] De client
- [x] De forward-authcontrole
- [ ] De switch

Na allow.

</details>

<details>
<summary>Welke header is een stabiele sleutel?</summary>

- [ ] X-authentik-name
- [x] X-authentik-uid
- [ ] X-authentik-email

Naam en mail kunnen wijzigen.

</details>

<details>
<summary>Wat doet de lijst authResponseHeaders?</summary>

- [ ] DNS aanpassen
- [ ] Alle cookies loggen
- [x] Alleen nodige headers doorgeven

Dataminimalisatie.

</details>

<details>
<summary>Waarom geen hostpoort op de backend?</summary>

- [ ] Voor de snelheid
- [ ] Voor TOTP
- [x] Anders omzeilt men proxy en controle

De vertrouwensgrens.

</details>

<details>
<summary>Wat bewijst alleen de valse-headertest niet?</summary>

- [x] Dat er geen directe weg is
- [ ] Dat er geen sessie is
- [ ] Dat de middleware werkt

Test ook de poort.

</details>

<details>
<summary>Wat verwacht je van de directe backendtest?</summary>

- [ ] Ze geeft 200
- [x] Ze mislukt
- [ ] Ze toont admin

De backend is afgeschermd.

</details>

<details>
<summary>Wat doet de proxy met headers van de client?</summary>

- [ ] Negeren door de backend
- [ ] Doorgeven
- [x] Overschrijven of verwijderen

Geen valse identiteit.

</details>

<details>
<summary>Vervangen headers de autorisatie in de app?</summary>

- [x] Nee
- [ ] Alleen groups
- [ ] Ja

De app beslist over acties.

</details>

<details>
<summary>Waarom is e-mail geen ideale sleutel?</summary>

- [ ] Ze bestaat niet
- [ ] Ze is geheim
- [x] Ze kan veranderen

Gebruik een vaste id.

</details>

## 7. Sessies, logs en storingen

Bij forward auth leven er meerdere sessies naast elkaar.

| Sessie | Van wie |
| --- | --- |
| centrale Authentik-sessie | Authentik core (de hoofdserver) |
| providersessie | outpost, per beschermde provider |
| applicatiesessie | eventueel de app zelf |

| Actie | Kan blijven bestaan |
| --- | --- |
| providerlogout (`/outpost.goauthentik.io/sign_out`) | centrale sessie |
| centrale logout | sessies in apps |
| account uitschakelen | al uitgegeven sessies, tot intrekken of verval |

Noteer bij een test dus altijd de **starttoestand**: privévenster of niet, wie aangemeld is, recente MFA. Door een bestaande sessie kan een verwachte login- of MFA-vraag wegblijven, en dan lijkt dat een fout.

### Logs samen lezen

| Bron | Toont |
| --- | --- |
| Traefik-accesslog | welk verzoek, welke status |
| Authentik-events | wie, welke app, allow of deny, MFA |
| backendlog | wat na allow aankwam |

Log geen wachtwoorden, TOTP-codes, cookies of tokens: ze geven toegang aan wie ze leest.

### Fail-closed

Kan er geen geldige beslissing komen, dan gaat een beschermde app **dicht** (**fail-closed**). Fail-open (dan maar doorlaten) zou de beveiliging uitschakelen net wanneer het misgaat.

| Storing | Publiek | Beschermd |
| --- | --- | --- |
| Authentik uit | werkt, want er is geen controle | geen toegang |
| backend uit | afhankelijk van die backend | login lukt, daarna 502 of 503 |

Dat tweede geval is belangrijk bij het zoeken. **502** (geen geldig antwoord van de backend) of **503** (niet beschikbaar) na een geslaagde login betekent dat de toegangsbeslissing al positief was. Het probleem zit achter de controle, niet bij de groepen.

De IdP is dus kritiek: redundantie (meer dan een exemplaar), back-up met geteste restore, monitoring en juiste tijd. Hoe snel moet de dienst terug zijn (**RTO**, Recovery Time Objective) en hoeveel recente gegevens mag je verliezen (**RPO**, Recovery Point Objective)? Voorbeeld: RTO 1 uur en RPO 24 uur betekent binnen een uur weer werkend, met hoogstens een dag aan wijzigingen kwijt, dus minstens een back-up per dag.

Een **break-glass**-account is een noodaccount voor als de normale weg kapot is (letterlijk: breek het glas). Het is beperkt, apart bewaard, slaat alarm bij elk gebruik en wordt regelmatig getest.

### Zoeken laag per laag

```mermaid
flowchart TD
    A[Naam] --> B[Router] --> C[Outpostpad] --> D[Provider en outpost] --> E[Binding en groep] --> F[Backend] --> G[Headers]
```

Bij deny pas je de backend niet aan; bij 502 na allow niet de groepen.

### Test jezelf

<details>
<summary>Welke sessielagen zijn er?</summary>

- [x] Centraal, provider en eventueel app
- [ ] Alleen een
- [ ] Alleen cookies in DNS

Benoem welke je test.

</details>

<details>
<summary>Wat eindigt providerlogout?</summary>

- [x] De sessie van die provider
- [ ] Alle accounts
- [ ] Het netwerk

De centrale sessie kan blijven.

</details>

<details>
<summary>Kan een appsessie doorlopen na uitschakelen van het account?</summary>

- [x] Ja, tot intrekken of verval
- [ ] Alleen op wifi
- [ ] Nee nooit

Trek sessies in.

</details>

<details>
<summary>Wat is fail-closed?</summary>

- [ ] Alles openzetten bij storing
- [ ] De server afsluiten
- [x] Zonder geldige beslissing geen toegang

Veiligheid gaat voor.

</details>

<details>
<summary>Authentik uit: wat doet een publieke route?</summary>

- [ ] Ze valt altijd uit
- [ ] Ze vraagt MFA
- [x] Ze blijft werken

Geen controle nodig.

</details>

<details>
<summary>Backend uit na geslaagde login: symptoom?</summary>

- [ ] Deny in Authentik
- [ ] Redirectloop
- [x] 502 of 503

De controle slaagde wel.

</details>

<details>
<summary>Welke bron toont allow of deny?</summary>

- [ ] Traefik-config
- [x] Authentik-events
- [ ] De hosts file

Daar staat de beslissing.

</details>

<details>
<summary>Wat is een break-glass-account?</summary>

- [ ] Een kapot account
- [ ] Een testgebruiker voor iedereen
- [x] Een streng bewaakte noodtoegang

Elk gebruik wordt gemeld.

</details>

<details>
<summary>Waarom de starttoestand noteren?</summary>

- [ ] Voor de opmaak
- [x] SSO kan een prompt overslaan
- [ ] Voor de DNS-TTL

Anders lijkt het een fout.

</details>

<details>
<summary>Wat log je niet (les 10)?</summary>

- [x] TOTP-codes en cookies
- [ ] Appnamen
- [ ] Tijdstippen

Ze geven toegang.

</details>

## 8. Testen, VPN en productie

### Testplan

Een werkende login toont maar de helft. Test ook dat de grenzen dicht zijn.

| Test | Verwacht | Wat het toont |
| --- | --- | --- |
| anoniem naar publiek | allow | publieke route werkt bewust |
| anoniem naar intranet | redirect naar login | forward auth is actief |
| Sam naar monitoring | deny | aangemeld zijn volstaat niet |
| Kim naar admin | extra TOTP | step-up werkt |
| Noa naar intranet | deny | partners zijn gescheiden |
| valse header en directe poort | geen toegang | geen omweg |
| Authentik gestopt | beschermd blijft dicht | fail-closed |

Een screenshot van een geslaagde login is dus niet genoeg als bewijs.

### Vervangt dit een VPN?

Een **VPN** (versleutelde tunnel naar een netwerk) geeft je toestel een netwerkpad; daarover kan elk protocol. Een identity-aware proxy geeft toegang tot bepaalde webapplicaties, zonder dat de gebruiker op het netwerk komt.

| | VPN | Identity-aware proxy |
| --- | --- | --- |
| geeft | een netwerkpad | toegang tot webapps |
| protocollen | veel | vooral HTTP(S) |
| beslissing per app | niet vanzelf | ja |
| voorbeeld | SSH naar switches | partnerportaal |

Voor **SSH** (beheer via de opdrachtregel) naar switches heb je een VPN naar de **managementzone** (het aparte beheernetwerk) nodig: dat is geen webverkeer. Een partner die alleen een webportaal nodig heeft, geef je beter geen netwerkpad naar binnen. Ze vullen elkaar aan.

### Van labo naar productie

| Labo | Productie | Waarom |
| --- | --- | --- |
| HTTP en **hosts file** (lokaal bestandje dat namen aan adressen koppelt) | HTTPS met geldig certificaat en beheerde DNS | anders zijn cookies en wachtwoorden leesbaar |
| open dashboard | afschermen of uit | het toont je hele opbouw |
| een instantie van alles | redundantie en herstelplan | uitval raakt alle apps |
| geheimen in `.env` (een tekstbestand met instellingen) | geheimenkluis en **rotatie** (regelmatig vervangen) | een bestand wordt gemakkelijk gekopieerd of in Git gezet |
| lokale logs | centrale logs met bewaartermijn | onderzoek achteraf mogelijk, en logs blijven niet eeuwig staan |

Let ook op na de ingebruikname. Mensen veranderen van functie en de groepen volgen niet vanzelf. Een **access review** is een periodieke controle: klopt elk groepslidmaatschap en elke binding nog met iemands taak? Zonder die controle stapelen rechten zich op en is least privilege na een jaar verdwenen.

### Test jezelf

<details>
<summary>Is identity-aware access een vervanging voor VPN?</summary>

- [ ] Ja
- [ ] Alleen voor SSH
- [x] Nee

Ze lossen iets anders op.

</details>

<details>
<summary>Wat past voor SSH naar switches?</summary>

- [x] VPN naar de managementzone
- [ ] Een publieke route
- [ ] Forward auth

Geen webprotocol.

</details>

<details>
<summary>Wat past voor een partner met een webportaal?</summary>

- [x] Identity-aware proxy
- [ ] VPN naar het hele netwerk
- [ ] Een open poort

Geen breed netwerkpad.

</details>

<details>
<summary>Wat verwacht je van anoniem naar intranet?</summary>

- [ ] Allow
- [ ] 502
- [x] Een redirect naar login

Forward auth is actief.

</details>

<details>
<summary>Wat test het stoppen van Authentik?</summary>

- [x] Dat beschermde apps dicht blijven
- [ ] De kabel
- [ ] De DNS

Fail-closed.

</details>

<details>
<summary>Wat verandert in productie aan HTTP?</summary>

- [x] HTTPS met geldig certificaat
- [ ] Alleen de poort
- [ ] Niets

Cookies en credentials.

</details>

<details>
<summary>Waar horen geheimen in productie?</summary>

- [ ] In screenshots
- [x] In een geheimenkluis met rotatie
- [ ] In Git

Niet in een los bestand.

</details>

<details>
<summary>Waarom periodieke access reviews?</summary>

- [x] Groepen raken achter op functies
- [ ] Voor de DNS
- [ ] Voor de snelheid

Least privilege bewaken.

</details>

<details>
<summary>Is een screenshot van een geslaagde login genoeg?</summary>

- [ ] Ja
- [ ] Alleen voor admin
- [x] Nee, ook grenzen testen

Allow en deny.

</details>

<details>
<summary>Wat onderscheidt een verkeerde backendpoort van een policyfout?</summary>

- [ ] Een deny-event
- [ ] Een loginprompt
- [x] 502 na een allow

De beslissing was al positief.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| IdP | Identity Provider | meldt gebruikers aan |
| SSO | Single Sign-On | een keer aanmelden |
| MFA | Multi-Factor Authentication | meerdere factoren |
| TOTP | Time-based One-Time Password | tijdscode |
| HA | High Availability | hoge beschikbaarheid |
| RTO, RPO | Recovery Time / Point Objective | hersteltijd en aanvaard dataverlies |
| OIDC | OpenID Connect | aanmeldprotocol voor webapps |
| NAT | Network Address Translation | adressen vertalen |
| VPN | Virtual Private Network | versleutelde tunnel naar een netwerk |
| SSH, RDP | Secure Shell, Remote Desktop Protocol | beheer en extern bureaublad |
| HTTP, HTTPS | HyperText Transfer Protocol (Secure) | webprotocol, met of zonder versleuteling |

## Kort overzicht

- Netwerk, identiteit en autorisatie zijn drie aparte voorwaarden.
- Provider is configuratie, outpost voert uit, Traefik stuurt door.
- Het outpostpad krijgt een eigen route met voorrang en zonder forward auth.
- Verschillend beleid per app vraagt single-application.
- MFA telt pas als ze in de juiste flow gevalideerd wordt.
- Headers vertrouw je alleen als er geen omweg is.
- Beschermd betekent fail-closed, en dat bewijs je met tests.
