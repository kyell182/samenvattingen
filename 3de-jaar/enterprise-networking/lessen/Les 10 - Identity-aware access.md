# Les 10: Identity-aware access met Traefik en Authentik

Les 8 publiceerde webapps, les 9 wist wie de gebruiker is. Hier komen ze samen: de proxy laat alleen door wie voor **die** applicatie toegelaten is. Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 10 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch10). De workshops en opdrachten staan daar, niet hier.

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

Een firewallregel kijkt naar adressen en poorten. Een IP-adres is geen persoon: door NAT, VPN-pools, gedeelde toestellen en proxies kan er eender wie achter zitten.

| Vraag | Wordt beantwoord door |
| --- | --- |
| 1. Bereikt de client het toegangspunt? | netwerk en firewall |
| 2. Wie is de gebruiker? | authenticatie |
| 3. Mag die **deze** app openen? | autorisatie |

Kim kan stap 1 en 2 halen en bij stap 3 terecht geweigerd worden.

Wat dit **niet** oplost: kwetsbare backends, rechten binnen de app, SSH of RDP, malware op een aangemeld toestel en segmentatie.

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

Drie dingen met "proxy" in de naam, die niet hetzelfde zijn:

| Onderdeel | Is | Doet |
| --- | --- | --- |
| **proxy provider** | configuratie | beschrijft modus, externe URL en flows |
| **proxy outpost** | draaiend proces | voert die controle uit |
| **Traefik** | reverse proxy | stuurt het echte verzoek naar de backend |

| Vraag | Waar ingesteld |
| --- | --- |
| wie mag de app openen | Authentik application en bindings |
| welke login- en toegangsflow | proxy provider |
| welke hostnaam | Traefik-router **en** external host van de provider |
| welke interne backend | Traefik-service |

De provider moet aan de outpost **toegewezen** zijn, anders kent die ze niet. Een **embedded outpost** draait mee in Authentik (eenvoudig); een losse outpost kan in een eigen zone staan en apart schalen.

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

Traefik blijft de proxy, maar vraagt voor elk beschermd verzoek eerst een oordeel.

<StappenSpeler reeks="forward-auth" />

| Situatie | Gevolg | Bereikt de backend? |
| --- | --- | --- |
| geen sessie | redirect naar login | nog niet |
| juiste persoon, verkeerde groep | deny | nee |
| juiste persoon en groep | allow | ja |

Een loginpagina zien bewijst niet dat de autorisatie klopt.

| | Native OIDC | Forward auth |
| --- | --- | --- |
| wie spreekt het protocol | de app zelf | proxy en outpost |
| de app krijgt | tokens en claims | headers |
| geschikt voor oude app | alleen na aanpassing | meestal wel |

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

Eerst beslis je per applicatie, daarna pas configureer je:

| Applicatie | Doelgroep | Beleid |
| --- | --- | --- |
| publieke status | iedereen | geen login |
| intranet | medewerkers | `vdl-employees` |
| monitoring | IT | `vdl-it` |
| admin | beheerders | `vdl-it-admins` plus MFA |
| partnerportaal | partners | `vdl-partners` |

Vergeet je de middleware op een router, dan werkt alles "normaal" maar zonder login. Alleen een negatieve test toont dat.

### Single-application of domain-level

| | Single-application | Domain-level |
| --- | --- | --- |
| providers | een per app | een voor `*.domein` |
| eigen doelgroep per app | ja | **nee** |
| eigen MFA-flow per app | ja | nee |
| beheerwerk | meer | minder |

Verschilt doelgroep, MFA of audit per app, kies single-application.

### Het outpostpad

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
| `middlewares: authentik` | eerst forward auth, dan pas de backend |
| `monitoring-outpost:` | aparte route voor login, callback en logout |
| `PathPrefix(...)` | alleen dat technische pad |
| `priority: 100` | dit specifiekere pad wint van de gewone route |
| geen `middlewares` | anders moet je aanmelden om te kunnen aanmelden: redirectloop |

`/outpost.goauthentik.io/ping` met status **204** bewijst dat de route tot aan de outpost werkt, niet dat de policy klopt.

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

| Gebruiker | Groepen | Intranet | Monitoring | Admin | Partner |
| --- | --- | --- | --- | --- | --- |
| Sam | `vdl-employees` | allow | deny | deny | deny |
| Kim | employees, it, it-admins | allow | allow | na MFA | deny |
| Noa (extern) | `vdl-partners` | deny | deny | deny | allow |

`vdl-it` en `vdl-it-admins` zijn bewust apart. Verlaat Kim het adminteam, dan gaat alleen die groep weg. Een application **zonder** binding kan breder openstaan dan je denkt.

### Step-up

Voor een gevoelige app vraag je een **extra of verse** controle, ook al bestaat er al een SSO-sessie.

```mermaid
flowchart TD
    A[Kim heeft een SSO-sessie] --> B[Opent admin] --> C{In vdl-it-admins?}
    C -->|nee| D[Deny]
    C -->|ja| E{TOTP geldig?}
    E -->|nee of geen toestel| D
    E -->|ja| F[Toegang]
```

Dat gebeurt in de **authorization flow** van die provider, want de authentication flow is al voorbij.

| Toestand | Genoeg? |
| --- | --- |
| toestel geregistreerd | nee |
| code gevalideerd in de juiste flow | ja |
| recent gevalideerd | hangt af van de ingestelde termijn |

| Zonder factor | Gedrag |
| --- | --- |
| Skip | binnen zonder MFA: fout voor admin |
| Deny | geweigerd: veilig, registratie vooraf |
| Configure | eerst registreren: controleer wie het is |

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

Bij allow geeft de outpost gegevens terug, en Traefik kopieert alleen de headers uit de lijst `authResponseHeaders` (dataminimalisatie).

```text
X-authentik-username: kim
X-authentik-groups: vdl-employees|vdl-it
X-authentik-email: kim@vandaele.example
X-authentik-uid: 7c1f...
```

| Regel | Wat doet het? |
| --- | --- |
| `username` | naam om te tonen of te koppelen |
| `groups` | voor een beperkte rol in de app |
| `email` | contact, geen vaste sleutel |
| `uid` | vaste, gehashte sleutel voor een lokaal profiel |

De app beslist nog altijd zelf wie binnen de app iets mag wissen.

### Header spoofing

Een client kan zelf `X-authentik-username: admin` sturen. Dat is alleen onschadelijk als:

- de backend **geen** eigen gepubliceerde poort heeft en de firewall alleen de proxy toelaat;
- de proxy clientheaders **overschrijft**;
- de backend alleen de bekende proxy vertrouwt.

```text
curl -i -H "X-authentik-username: admin" https://admin.vandaele.internal
curl -I http://172.16.70.20:8080
```

| Regel | Wat doet het? |
| --- | --- |
| eerste regel | stuurt een valse header; zonder sessie mag je niets van admin zien |
| tweede regel | probeert de backend rechtstreeks; dit moet mislukken |

Doe **beide**: de eerste test alleen zegt niets over een omweg.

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

| Sessie | Van wie |
| --- | --- |
| centrale Authentik-sessie | Authentik core |
| providersessie | outpost |
| applicatiesessie | eventueel de app |

| Actie | Kan blijven bestaan |
| --- | --- |
| providerlogout (`/outpost.goauthentik.io/sign_out`) | centrale sessie |
| centrale logout | sessies in apps |
| account uitschakelen | al uitgegeven sessies, tot intrekken of verval |

Noteer bij een test dus altijd de **starttoestand**: privévenster, wie aangemeld is, recente MFA.

### Logs samen lezen

| Bron | Toont |
| --- | --- |
| Traefik-accesslog | welk verzoek, welke status |
| Authentik-events | wie, welke app, allow of deny, MFA |
| backendlog | wat na allow aankwam |

Log geen wachtwoorden, codes, cookies of tokens.

### Fail-closed

Kan er geen geldige beslissing komen, dan gaat een beschermde app **dicht**. Fail-open zou de beveiliging uitschakelen net wanneer het misgaat.

| Storing | Publiek | Beschermd |
| --- | --- | --- |
| Authentik uit | werkt | geen toegang |
| backend uit | afhankelijk | login lukt, daarna 502 |

De IdP is dus kritiek: redundantie, back-up met geteste restore, monitoring, juiste tijd. Een **break-glass**-account is beperkt, apart bewaard, gealarmeerd bij gebruik en regelmatig getest.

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

| Test | Verwacht |
| --- | --- |
| anoniem naar publiek | allow |
| anoniem naar intranet | redirect |
| Sam naar monitoring | deny |
| Kim naar admin | extra TOTP |
| Noa naar intranet | deny |
| valse header en directe poort | geen toegang |
| Authentik gestopt | beschermd blijft dicht |

### Vervangt dit een VPN?

| | VPN | Identity-aware proxy |
| --- | --- | --- |
| geeft | een netwerkpad | toegang tot webapps |
| protocollen | veel | vooral HTTP(S) |
| beslissing per app | niet vanzelf | ja |
| voorbeeld | SSH naar switches | partnerportaal |

Ze vullen elkaar aan.

### Van labo naar productie

| Labo | Productie |
| --- | --- |
| HTTP en hosts file | HTTPS en beheerde DNS |
| open dashboard | afschermen of uit |
| een instantie van alles | redundantie en herstelplan |
| geheimen in `.env` | geheimenkluis en rotatie |
| lokale logs | centrale logs met bewaartermijn |

Controleer periodiek of groepen en bindings nog kloppen met de functies.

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

## Kort overzicht

- Netwerk, identiteit en autorisatie zijn drie aparte voorwaarden.
- Provider is configuratie, outpost voert uit, Traefik stuurt door.
- Het outpostpad krijgt een eigen route met voorrang en zonder forward auth.
- Verschillend beleid per app vraagt single-application.
- MFA telt pas als ze in de juiste flow gevalideerd wordt.
- Headers vertrouw je alleen als er geen omweg is.
- Beschermd betekent fail-closed, en dat bewijs je met tests.
