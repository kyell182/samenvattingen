# Les 9: Identity providers en Authentik

Les 8 wist welke applicatie een verzoek moest krijgen, maar niet **wie** het stuurde. Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 9 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch9). De workshops en opdrachten staan daar, niet hier.

> [!NOTE]
> Blauwe blokken met **Extra** staan niet in de cursus. Het voorbeeldbedrijf **Vandaele Logistiek** en zijn namen zijn verzonnen voor deze les.

**Na deze les kan je:**

- authenticatie en autorisatie onderscheiden;
- uitleggen wat een identity provider en SSO doen;
- toegang regelen met groepen en bindings;
- MFA en de identity lifecycle beoordelen;
- LDAP, SAML, OAuth 2.0 en OIDC kiezen;
- de authorization code flow volgen;
- het verschil tussen application en provider in Authentik uitleggen.

## De route door deze les

```mermaid
flowchart TD
    A[1. Centrale identiteit] --> B[2. Wie ben je, wat mag je] --> C[3. SSO en sessies] --> D[4. Groepen en lifecycle]
    D --> E[5. MFA] --> F[6. Protocollen] --> G[7. De OIDC flow] --> H[8. Authentik] --> I[9. Beheer, audit en testen]
```

## 1. Centrale identiteit

Houdt elke applicatie eigen accounts bij, dan krijg je verschillende wachtwoordregels, vergeten accounts na vertrek en logs op tien plaatsen.

Een **identity provider** (IdP) meldt gebruikers op een plaats aan. De applicaties vertrouwen zijn antwoord.

![Een gebruiker meldt zich een keer aan bij de identity provider en opent daarna meerdere applicaties](assets/sso.svg)

| Voordeel | Concreet |
| --- | --- |
| een levenscyclus | in dienst, functiewijziging en vertrek op een plaats |
| een MFA-beleid | niet per app |
| consistente groepen | elke app krijgt dezelfde informatie |
| centrale logs | aanmeldingen samen |

Nadeel: valt de IdP uit of is ze verkeerd ingesteld, dan liggen **veel** applicaties tegelijk plat. Het is kritieke infrastructuur.

Een **slapend account** is een ongebruikt account dat nog werkt; het vergroot het aanvalsoppervlak. Hergebruikt iemand een wachtwoord, dan opent een lek in de ene app ook de andere. Leg vast wat de **bron van waarheid** is: de plaats die identiteit en groepen bepaalt.

### Test jezelf

<details>
<summary>Wat doet een identity provider?</summary>

- [ ] IP-adressen uitdelen
- [x] Gebruikers centraal aanmelden en identiteitsinformatie leveren
- [ ] Pakketten routeren

Apps vertrouwen haar antwoord.

</details>

<details>
<summary>Wat is een probleem van lokale accounts?</summary>

- [ ] Geen IP-adressen
- [x] Vergeten accounts blijven na vertrek bestaan
- [ ] Te snelle netwerken

Elke app apart opvolgen.

</details>

<details>
<summary>Wat is een voordeel van centrale identiteit?</summary>

- [ ] Geen logs nodig
- [ ] Geen TLS nodig
- [x] Een MFA-beleid voor alle apps

Niet per app regelen.

</details>

<details>
<summary>Wat is het nieuwe risico?</summary>

- [ ] Geen wachtwoorden meer
- [x] Uitval van de IdP raakt veel apps
- [ ] Apps worden trager door DNS

Ze is kritieke infrastructuur.

</details>

<details>
<summary>Waarom is wachtwoordhergebruik gevaarlijk?</summary>

- [ ] Het maakt wifi traag
- [x] Een lek opent andere apps
- [ ] Het breekt DNS

Een wachtwoord op meer plaatsen.

</details>

<details>
<summary>Wat beheer je centraal bij een functiewijziging?</summary>

- [ ] De kabel
- [ ] De MTU
- [x] Groepslidmaatschap

Apps lezen de nieuwe groep.

</details>

<details>
<summary>Vervangt de IdP de logica van een app?</summary>

- [x] Nee
- [ ] Alleen bij SAML
- [ ] Ja

De app kent haar eigen rechten.

</details>

<details>
<summary>Wat blokkeert een uitgeschakelde identiteit?</summary>

- [ ] Het internet
- [ ] De DHCP-server
- [x] Nieuwe centrale logins

Bestaande sessies kijk je na.

</details>

<details>
<summary>Wat is een slapend account?</summary>

- [ ] Een switchpoort
- [ ] Een uitgelogde sessie
- [x] Een ongebruikt account dat nog werkt

Het vergroot het aanvalsvlak.

</details>

<details>
<summary>Wat is de bron van waarheid?</summary>

- [ ] De laptop
- [ ] Het logbestand van een app
- [x] De plaats die identiteit en groepen bepaalt

Een ontwerpvraag.

</details>

## 2. Authenticatie en autorisatie

| | Vraag | Voorbeeld |
| --- | --- | --- |
| **authenticatie** | wie ben je? | wachtwoord, passkey, certificaat |
| **autorisatie** | wat mag je? | alleen IT ziet het monitoringdashboard |

*Authenticated is niet hetzelfde als authorized.* Kunnen aanmelden betekent niet dat je elke app mag openen.

De applicatie die op de IdP vertrouwt heet **service provider** (SAML) of **client / relying party** (OIDC). Ze krijgt normaal **niet** je wachtwoord, wel een ondertekend resultaat dat ze moet controleren.

De IdP levert identiteit en context. Wat een ticket of factuur is en wie het mag wijzigen, weet de applicatie zelf.

### Test jezelf

<details>
<summary>Wat beantwoordt authenticatie?</summary>

- [ ] Wat mag je
- [ ] Waar ben je
- [x] Wie ben je

Een identiteit controleren.

</details>

<details>
<summary>Wat beantwoordt autorisatie?</summary>

- [x] Wat mag je doen
- [ ] Wie ben je
- [ ] Hoe snel is het

Rechten.

</details>

<details>
<summary>Mag wie kan aanmelden automatisch elke app openen?</summary>

- [ ] Ja
- [ ] Alleen met MFA
- [x] Nee

Autorisatie is apart.

</details>

<details>
<summary>Krijgt de applicatie bij SSO je wachtwoord?</summary>

- [ ] Altijd
- [ ] Alleen bij OIDC
- [x] Normaal niet

Ze krijgt een protocolresultaat.

</details>

<details>
<summary>Hoe heet de app bij SAML?</summary>

- [x] Service provider
- [ ] Resolver
- [ ] Identity provider

De partij die vertrouwt.

</details>

<details>
<summary>Wat is een relying party?</summary>

- [ ] De database
- [ ] De firewall
- [x] De OIDC-client die op de IdP vertrouwt

Een andere naam voor client.

</details>

<details>
<summary>Wat moet de app met het resultaat doen?</summary>

- [x] Het controleren
- [ ] Het blind geloven
- [ ] Het publiceren

Handtekening, issuer en meer.

</details>

<details>
<summary>Wat is een voorbeeld van authenticatie?</summary>

- [ ] Een factuur mogen zien
- [x] Een passkey gebruiken
- [ ] In een groep zitten

Het bewijst wie je bent.

</details>

<details>
<summary>Wat is een voorbeeld van autorisatie?</summary>

- [ ] Een TOTP-code invullen
- [ ] Een certificaat tonen
- [x] Alleen IT opent monitoring

Een toegangsbeslissing.

</details>

<details>
<summary>Wat komt eerst?</summary>

- [ ] Geen van beide
- [x] Vaststellen wie, dan wat
- [ ] Wat, dan wie

Autorisatie steunt op identiteit.

</details>

## 3. Single sign-on en sessies

**SSO**: een keer aanmelden, daarna meerdere apps openen zonder opnieuw je wachtwoord.

```mermaid
sequenceDiagram
    participant S as Sam
    participant I as Identity provider
    participant P as Portaal
    participant H as Helpdesk
    S->>P: openen
    P-->>S: ga naar de IdP
    S->>I: aanmelden
    I-->>S: terug met bewijs
    S->>H: openen
    H-->>S: ga naar de IdP
    S->>I: sessie bestaat al
    I-->>S: terug zonder wachtwoord
```

Er zijn minstens **twee soorten sessies**:

| Sessie | Bij wie |
| --- | --- |
| IdP-sessie | identity provider |
| applicatiesessie | elke app apart |

| Actie | Gevolg |
| --- | --- |
| uitloggen uit een app | de IdP-sessie kan blijven |
| uitloggen uit de IdP | apps kunnen hun eigen sessie houden |
| account uitschakelen | geen nieuwe logins; bestaande sessies nakijken |
| sessies intrekken | opnieuw aanmelden verplicht |

Een gestolen SSO-sessie opent veel deuren. Daarom: korte sessies, veilige cookies, TLS, MFA, kunnen intrekken en loggen.

### Test jezelf

<details>
<summary>Wat betekent SSO?</summary>

- [ ] Een server per gebruiker
- [x] Een keer aanmelden voor meerdere apps
- [ ] Een wachtwoord per app

De IdP onthoudt je.

</details>

<details>
<summary>Hoeveel soorten sessies zijn er minstens?</summary>

- [ ] Een
- [x] Twee: IdP en applicatie
- [ ] Geen

Elk met eigen beheer.

</details>

<details>
<summary>Uitloggen uit een app: is de IdP-sessie weg?</summary>

- [ ] Altijd
- [x] Niet noodzakelijk
- [ ] Alleen bij LDAP

Ze zijn apart.

</details>

<details>
<summary>Wat doet de helpdesk als je al aangemeld bent bij de IdP?</summary>

- [x] Je doorsturen, de IdP herkent de sessie
- [ ] Niets
- [ ] Opnieuw je wachtwoord eisen

Dat is SSO.

</details>

<details>
<summary>Wat is het risico van een gestolen SSO-sessie?</summary>

- [x] Toegang tot meerdere apps
- [ ] Alleen trager netwerk
- [ ] Geen

Een sleutel voor veel deuren.

</details>

<details>
<summary>Wat verkleint de tijd dat een gestolen sessie bruikbaar is?</summary>

- [x] Een korte sessieduur
- [ ] Een lang wachtwoord
- [ ] Meer DNS

Daarna moet je opnieuw.

</details>

<details>
<summary>Waarvoor kunnen sessies ingetrokken worden?</summary>

- [x] Bij verlies, vertrek of incident
- [ ] Voor de snelheid
- [ ] Om DNS te wissen

Actief ingrijpen.

</details>

<details>
<summary>Wat doet uitschakelen met bestaande sessies?</summary>

- [ ] Alles meteen wissen
- [ ] Niets mogelijk
- [x] Niet vanzelf alles, controleer ze

Trek sessies en tokens in.

</details>

<details>
<summary>Wanneer is SSO geslaagd?</summary>

- [ ] Als Alice kan inloggen
- [x] Als onbevoegden ook geweigerd worden
- [ ] Als de pagina mooi is

Positief en negatief.

</details>

<details>
<summary>Wat beschermt cookies onderweg?</summary>

- [ ] VLAN-nummers
- [ ] LDAP
- [x] TLS

Anders zijn ze leesbaar.

</details>

## 4. Groepen, rollen, policies en lifecycle

| Begrip | Betekenis |
| --- | --- |
| gebruiker | een identiteit met attributen en een status |
| groep | gebruikers met iets gemeenschappelijks, zoals `vdl-it` |
| rol | een bundel rechten |
| policy | een voorwaarde |
| **binding** | koppelt een gebruiker, groep of policy aan bijvoorbeeld een applicatie |

Drie dingen die op elkaar lijken:

| Type | Geldt voor |
| --- | --- |
| IdP-groep | toegang tot apps en claims |
| Authentik-rol | beheerrechten **in Authentik zelf** |
| applicatierol | rechten binnen de doelapp |

Controleer wat er gebeurt **zonder** binding: dat kan breder zijn dan je denkt.

### Joiner, mover, leaver

```mermaid
flowchart TD
    A[Joiner: account, groepen, MFA, einddatum] --> B[Mover: oude rechten weg, nieuwe erbij] --> C[Leaver: uitschakelen, sessies en tokens intrekken]
```

De **mover** is verraderlijk: nieuwe rechten komen erbij, oude blijven hangen. Bij een **leaver** is alleen het wachtwoord wijzigen niet genoeg: denk ook aan sessies, tokens, app-wachtwoorden en eigenaarschap.

### Test jezelf

<details>
<summary>Wat is een groep?</summary>

- [x] Gebruikers met iets gemeenschappelijks
- [ ] Een server
- [ ] Een token

Handig voor toegang.

</details>

<details>
<summary>Wat is een binding?</summary>

- [x] De koppeling van groep of policy aan een object
- [ ] Een wachtwoord
- [ ] Een kabel

Zo pas je de beslissing toe.

</details>

<details>
<summary>Waarvoor dienen Authentik-rollen vooral?</summary>

- [ ] VLAN's
- [x] Beheerrechten binnen Authentik
- [ ] Rechten in de doelapp

Niet verwarren met applicatierollen.

</details>

<details>
<summary>Wat is een goede groepsnaam?</summary>

- [ ] test
- [ ] groep1
- [x] vdl-finance

Ze zegt waarom ze bestaat.

</details>

<details>
<summary>Wat is least privilege (les 9)?</summary>

- [ ] Geen groepen
- [ ] Iedereen alles
- [x] Toegang alleen bij een zakelijke behoefte

Niet omdat een account bestaat.

</details>

<details>
<summary>Wat is de joiner-fase?</summary>

- [ ] Iemand verandert van job
- [ ] Iemand vertrekt
- [x] Een nieuwe medewerker start

Account en groepen.

</details>

<details>
<summary>Wat is riskant bij een mover?</summary>

- [ ] MFA verdwijnt vanzelf
- [x] Oude rechten blijven hangen
- [ ] Er is geen account

Rechten stapelen op.

</details>

<details>
<summary>Is bij vertrek een wachtwoordwijziging genoeg?</summary>

- [ ] Ja
- [x] Nee
- [ ] Alleen voor partners

Sessies en tokens blijven anders.

</details>

<details>
<summary>Wat hoort bij een tijdelijk account?</summary>

- [x] Een eigenaar en einddatum
- [ ] Adminrechten
- [ ] Geen logging

Zo wordt het opgevolgd.

</details>

<details>
<summary>Wat controleer je bij een applicatie zonder binding?</summary>

- [x] Wat de standaardtoestand toelaat
- [ ] De kabel
- [ ] Niets

Ze kan te breed zijn.

</details>

## 5. MFA

| Factor | Voorbeeld |
| --- | --- |
| iets wat je weet | wachtwoord |
| iets wat je hebt | authenticator, hardwaresleutel |
| iets wat je bent | vingerafdruk |

Twee wachtwoorden zijn **geen** MFA: het is twee keer dezelfde soort.

### TOTP

Server en app delen een geheim en berekenen uit dat geheim en de tijd dezelfde code, elke 30 seconden een nieuwe.

| Sterk | Zwak |
| --- | --- |
| werkt offline, overal ondersteund | een code kan op een valse pagina ingevuld worden (phishing) |
| eenvoudig | wie het geheim kopieert, maakt dezelfde codes; klok moet juist staan |

Voor beheerders zijn **passkeys** of hardwaresleutels beter: die weerstaan phishing.

Bewaar **herstelcodes** veilig: ze zijn een weg langs MFA.

**Registreren is niet afdwingen.** Test dus of de tweede factor echt gevraagd wordt, en of je **zonder** toch niet binnenraakt.

### Test jezelf

<details>
<summary>Welke zijn twee verschillende factoren?</summary>

- [x] Wachtwoord en authenticator
- [ ] Twee wachtwoorden
- [ ] Pincode en wachtwoord

Andere categorie.

</details>

<details>
<summary>Wat verkleint MFA vooral?</summary>

- [x] De impact van een gestolen wachtwoord
- [ ] De netwerklatentie
- [ ] Het aantal DNS-vragen

Er is nog een factor nodig.

</details>

<details>
<summary>Waarop steunt TOTP?</summary>

- [ ] Alleen het IP
- [ ] Een sms
- [x] Een gedeeld geheim en de tijd

Beide rekenen hetzelfde uit.

</details>

<details>
<summary>Werkt een authenticator-app zonder netwerk?</summary>

- [x] Ja
- [ ] Alleen op wifi
- [ ] Nee

De code wordt lokaal berekend.

</details>

<details>
<summary>Wat verstoort TOTP?</summary>

- [ ] Een trage kabel
- [x] Een verkeerde klok
- [ ] Een VLAN

Het werkt met tijdvensters.

</details>

<details>
<summary>Is TOTP bestand tegen phishing?</summary>

- [ ] Alleen in een lab
- [ ] Ja, volledig
- [x] Niet volledig

De code kan op een valse pagina belanden.

</details>

<details>
<summary>Wat is beter voor beheerders?</summary>

- [x] Passkeys of hardwaresleutels
- [ ] Een kort wachtwoord
- [ ] Geen tweede factor

Phishingbestendig.

</details>

<details>
<summary>Is MFA aanbieden hetzelfde als afdwingen?</summary>

- [x] Nee
- [ ] Alleen met TOTP
- [ ] Ja

Het moet in de loginflow zitten.

</details>

<details>
<summary>Wat is de belangrijkste negatieve test?</summary>

- [x] Kan iemand zonder tweede factor toch binnen
- [ ] Is de pagina snel
- [ ] Staat DNS juist

Anders is het schijn.

</details>

<details>
<summary>Welke reservecodes omzeilen MFA en bewaar je dus veilig?</summary>

- [ ] De TOTP-codes van gisteren
- [ ] De client ID
- [x] Herstelcodes

Ze zijn een weg langs MFA.

</details>

## 6. Protocollen

| Protocol | Beantwoordt | Gebruik |
| --- | --- | --- |
| **LDAP** | wie bestaat er en in welke groep? | oudere apps, directory |
| **SAML 2.0** | meld deze browsergebruiker aan | enterprise en SaaS, XML |
| **OAuth 2.0** | mag deze app namens iemand een API gebruiken? | gedelegeerde toegang |
| **OIDC** | wie is deze aangemelde gebruiker? | moderne webapps |

- Een **LDAP-bind** controleert een wachtwoord, maar de app toont dan nog haar eigen loginpagina: geen echte SSO.
- **SAML** stuurt een ondertekende **assertion** naar de callback van de app. Fouten in certificaat of metadata breken alles.
- **OAuth 2.0 is op zich geen loginprotocol.** Het geeft een access token voor een API.
- **OIDC** bouwt op OAuth en voegt het **ID token** toe.

Bij OAuth is de **resource owner** meestal de gebruiker die toestemming geeft, en de **resource server** de API die je met het token aanspreekt.

### Test jezelf

<details>
<summary>Waarvoor dient LDAP?</summary>

- [ ] Routering
- [x] Gebruikers en groepen in een directory opvragen
- [ ] Browser-SSO met tokens

Een directoryprotocol.

</details>

<details>
<summary>Wat is een LDAP-bind?</summary>

- [ ] Een VPN-tunnel
- [x] Een aanmeldpoging tegen de directory
- [ ] Een redirect

Zo controleer je credentials.

</details>

<details>
<summary>Wat stuurt SAML?</summary>

- [ ] Een VLAN-tag
- [x] Een ondertekende assertion in XML
- [ ] Een JWT via UDP

Via de browser.

</details>

<details>
<summary>Waarvoor dient OAuth 2.0?</summary>

- [ ] DNS beveiligen
- [ ] Gebruikers aanmelden op zich
- [x] Beperkte toegang tot een API delegeren

Geen loginprotocol.

</details>

<details>
<summary>Wat voegt OIDC toe?</summary>

- [ ] Encryptie van kabels
- [ ] Een directory
- [x] Identiteit met een ID token

Bovenop OAuth 2.0.

</details>

<details>
<summary>Welk protocol kies je voor een moderne webapp-login?</summary>

- [x] OpenID Connect
- [ ] SNMP
- [ ] LDAP alleen

Het zegt wie je bent.

</details>

<details>
<summary>Welk protocol voor een SaaS die metadata-XML vraagt?</summary>

- [ ] LDAP
- [x] SAML
- [ ] OAuth alleen

Enterprise-SSO.

</details>

<details>
<summary>Wat is de resource server?</summary>

- [ ] De browser
- [ ] De gebruiker
- [x] De API die met een token aangesproken wordt

Een OAuth-rol.

</details>

<details>
<summary>Geeft een app met alleen LDAP echte SSO?</summary>

- [x] Meestal niet
- [ ] Alleen met TLS
- [ ] Altijd

Ze toont haar eigen login.

</details>

<details>
<summary>Wie is meestal de resource owner?</summary>

- [ ] De firewall
- [ ] De API
- [x] De gebruiker

Die geeft toestemming.

</details>

## 7. De OIDC authorization code flow

<StappenSpeler reeks="oidc-login" />

De browser ziet alleen een **korte, eenmalige code**. De tokens gaan rechtstreeks van server naar server.

| Controle van de app | Beschermt tegen |
| --- | --- |
| `state` | vervalste of verwisselde flows |
| issuer | tokens van een andere IdP |
| handtekening | zelfgemaakte tokens |
| audience | token voor een andere app |
| geldigheid | verlopen tokens |
| `nonce` | hergebruik uit een andere login |

### Redirect URI, client ID en secret

| Redirect URI | Oordeel |
| --- | --- |
| `https://portaal.vandaele.internal/callback` | goed: exact en HTTPS |
| `https://portaal.vandaele.internal/*` | te breed |
| adres van een ander domein | fout |

De **client ID** is niet geheim. Het **client secret** wel: niet in code, Git, screenshots of een app op het toestel van de gebruiker, en het moet vervangbaar zijn.

### Tokens

Een **ID token** is meestal een **JWT**:

```text
header.payload.signature
```

| Regel | Wat doet het? |
| --- | --- |
| `header` | welk type en welk algoritme |
| `payload` | de claims |
| `signature` | bewijst dat de IdP het maakte en dat niets gewijzigd is |

**Decoderen is niet valideren.** Iedereen kan zoiets maken; pas na controle mag je het vertrouwen.

| Claim | Betekenis |
| --- | --- |
| `iss` | wie het uitgaf |
| `sub` | vaste unieke sleutel van de gebruiker (beter dan e-mail) |
| `aud` | voor welke app |
| `exp`, `iat` | verval en uitgifte |
| `email`, `name`, `groups` | extra gegevens |

| Token | Voor wie |
| --- | --- |
| ID token | de app, om te weten wie je bent |
| access token | een API; behandel het als geheim |
| refresh token | nieuwe access tokens halen; extra beschermen |

**Scopes** vragen informatie: `openid` (verplicht), `profile`, `email`, `offline_access`. Vraag niet meer dan nodig.

### Test jezelf

<details>
<summary>Wat ziet de browser in de code flow?</summary>

- [x] Een korte eenmalige code
- [ ] Het client secret
- [ ] Het wachtwoord van de app

Tokens gaan server naar server.

</details>

<details>
<summary>Waar wordt de code ingewisseld?</summary>

- [x] Aan het token endpoint
- [ ] In de DNS
- [ ] In de cookiebalk

Door de app zelf.

</details>

<details>
<summary>Waartegen beschermt state?</summary>

- [x] Vervalste browserflows
- [ ] Te lange wachtwoorden
- [ ] Kabelbreuk

De waarde moet terugkomen.

</details>

<details>
<summary>Wat controleert aud?</summary>

- [ ] De leeftijd van de gebruiker
- [ ] De MTU
- [x] Of het token voor deze app is

Andere apps weigeren.

</details>

<details>
<summary>Is een JWT decoderen genoeg?</summary>

- [ ] Ja
- [ ] Alleen voor e-mail
- [x] Nee, ook valideren

Controleer de handtekening.

</details>

<details>
<summary>Welke claim herkent een gebruiker het best?</summary>

- [ ] email
- [ ] name
- [x] sub

Stabiel en uniek.

</details>

<details>
<summary>Welke redirect URI is goed?</summary>

- [ ] Met een wildcard
- [x] Exact en met HTTPS
- [ ] Een willekeurig domein

Een veiligheidsgrens.

</details>

<details>
<summary>Is de client ID geheim?</summary>

- [ ] Alleen in productie
- [ ] Ja
- [x] Nee

Het secret wel.

</details>

<details>
<summary>Waar hoort een client secret niet?</summary>

- [ ] Op de server
- [x] In browsercode of een mobiele app
- [ ] In een geheimenkluis

Gebruikers kunnen dat inspecteren.

</details>

<details>
<summary>Welke scope is verplicht voor OIDC?</summary>

- [x] openid
- [ ] offline_access
- [ ] profile

Ze activeert OIDC.

</details>

## 8. Authentik: application en provider

| | Application | Provider |
| --- | --- | --- |
| gaat over | welke app, en wie mag erin | met welk protocol en welke instellingen |
| bevat | naam, launch URL, **bindings** | client ID en secret, redirect URI's, scopes, sleutel |

| Probleem | Kijk bij |
| --- | --- |
| app onzichtbaar of toegang geweigerd | application en bindings |
| redirect URI geweigerd | provider |
| secret werkt niet of verkeerde claims | provider |

Voorbeeld van een toegangsmatrix:

| Gebruiker | Groep | Portaal |
| --- | --- | --- |
| Sam | `vdl-employees` | allow |
| Kim | `vdl-employees`, `vdl-it` | allow |
| externe Noa | `vdl-partners` | deny |
| Sam, uitgeschakeld | `vdl-employees` | deny |

Test **altijd** iemand die geweigerd moet worden: anders merk je niet dat iedereen binnen kan.

### Test jezelf

<details>
<summary>Wat beschrijft een Authentik application?</summary>

- [ ] De cryptografie van tokens
- [ ] De databank
- [x] Welke app en wie erin mag

Met bindings.

</details>

<details>
<summary>Wat beschrijft de provider?</summary>

- [x] Protocol en technische instellingen
- [ ] De kabels
- [ ] De gebruikers van de app

Redirect URI's en meer.

</details>

<details>
<summary>Redirect URI geweigerd: waar kijk je?</summary>

- [x] Provider
- [ ] Application
- [ ] Switch

Daar staat ze geregistreerd.

</details>

<details>
<summary>App niet zichtbaar in het portaal: waar kijk je?</summary>

- [ ] Provider scopes
- [ ] DNS van de IdP alleen
- [x] Application en bindings

Toegang en presentatie.

</details>

<details>
<summary>Verkeerde claims zichtbaar: waar kijk je?</summary>

- [x] Provider-scopes en mappings
- [ ] Het VLAN
- [ ] De bindings

Daar worden claims bepaald.

</details>

<details>
<summary>Waar staan de bindings?</summary>

- [x] Op de application
- [ ] In het token
- [ ] In de browser

Wie toegang krijgt.

</details>

<details>
<summary>Een partner zit niet in vdl-employees: verwacht?</summary>

- [ ] Een foutieve DNS
- [x] Deny op het portaal
- [ ] Allow

Alleen medewerkers.

</details>

<details>
<summary>Waarom ook een deny-test?</summary>

- [x] Anders merk je te brede toegang niet
- [ ] Voor de opmaak
- [ ] Het is sneller

Een succes toont een pad.

</details>

<details>
<summary>Wat ontbreekt bij een application zonder provider als de app via OIDC moet aanmelden?</summary>

- [x] De protocolinstellingen, zoals client ID en redirect URI
- [ ] De bindings
- [ ] De naam van de app

De provider beschrijft het protocol.

</details>

<details>
<summary>Wat test je met een uitgeschakelde gebruiker?</summary>

- [ ] Dat DNS werkt
- [ ] De snelheid
- [x] Dat aanmelden geweigerd wordt

Lifecycle aantonen.

</details>

## 9. Beheer, audit en testen

### Auditlogs

| Gebeurtenis | Toont |
| --- | --- |
| geslaagde en mislukte logins | wie, wanneer, brute force |
| MFA-controle | of de factor echt gevraagd werd |
| groeps- en configuratiewijzigingen | waarom toegang veranderde |
| policy deny | dat de grens werkt |

Kijk naar tijd, gebruiker, bronadres, app en resultaat. Zet nooit tokens of wachtwoorden in een verslag.

### Service accounts

Niet elke identiteit is een mens. Een back-up of pipeline krijgt een **eigen** account met eigenaar, beperkt doel, roteerbare sleutel en einddatum. Nooit een persoonlijk account voor automatisatie.

Interactieve MFA past meestal niet bij machine-to-machine; daarvoor bestaan andere flows.

### Plaatsing

```mermaid
flowchart TD
    A[Gebruikers] -->|HTTPS| B[Reverse proxy] --> C[Identity provider] --> D[Database en geheimen]
```

Denk aan stabiele DNS-naam (de issuer), TLS, back-up, redundantie, **juiste tijd** (tokens en TOTP), bewaking van de signing keys en een afgeschermde beheerinterface.

Een labo gebruikt soms HTTP op localhost. In productie zouden wachtwoorden en tokens zo leesbaar zijn.

### Test jezelf

<details>
<summary>Wat toont een policy deny in het log?</summary>

- [ ] Dat TLS faalt
- [x] Dat de grens afgedwongen wordt
- [ ] Dat het netwerk stuk is

Nuttig bewijs.

</details>

<details>
<summary>Voorkomt een auditlog een aanval?</summary>

- [ ] Alleen met MFA
- [ ] Ja
- [x] Nee, hij helpt detecteren en onderzoeken

Het is bewijs achteraf.

</details>

<details>
<summary>Wat zet je nooit in een verslag (les 9)?</summary>

- [ ] Tijdstippen
- [x] Volledige tokens en wachtwoorden
- [ ] Gebruikersrollen

Ze kunnen misbruikt worden.

</details>

<details>
<summary>Wat is een service account?</summary>

- [ ] Een tweede persoon
- [ ] Een gastnetwerk
- [x] Een identiteit voor een systeem

Met eigenaar en doel.

</details>

<details>
<summary>Waarom geen persoonlijk account voor automatisatie?</summary>

- [ ] Het is te traag
- [x] Het stopt als die persoon vertrekt
- [ ] DNS verbiedt het

En de rechten zijn te breed.

</details>

<details>
<summary>Past interactieve MFA bij machine-to-machine?</summary>

- [ ] Altijd
- [x] Meestal niet
- [ ] Alleen met TOTP

Er zijn andere flows.

</details>

<details>
<summary>Waarom is juiste tijd belangrijk?</summary>

- [ ] Voor de kabels
- [x] Tokens en TOTP hangen ervan af
- [ ] Voor de IP-adressen

Anders verlopen ze fout.

</details>

<details>
<summary>Wat back-up je bij een IdP?</summary>

- [ ] Alleen de pagina's
- [ ] Niets
- [x] Database en configuratie

Nodig voor herstel.

</details>

<details>
<summary>Wie mag aan de admininterface?</summary>

- [x] Alleen wie beheert, vanaf beperkte netwerken
- [ ] Iedereen
- [ ] Alle gasten

Niet breder dan nodig.

</details>

<details>
<summary>Waarom is HTTP op localhost niet voor productie?</summary>

- [ ] HTTP kent geen redirects
- [ ] Het werkt nooit
- [x] Credentials en tokens zouden leesbaar zijn

Een labkeuze.

</details>

## Begrippen en afkortingen

| Afkorting | Voluit | Betekenis |
| --- | --- | --- |
| IdP | Identity Provider | meldt gebruikers aan |
| SSO | Single Sign-On | een keer aanmelden |
| MFA | Multi-Factor Authentication | minstens twee soorten factoren |
| TOTP | Time-based One-Time Password | code op basis van tijd |
| LDAP | Lightweight Directory Access Protocol | directory bevragen |
| SAML | Security Assertion Markup Language | SSO met XML |
| OIDC | OpenID Connect | identiteit bovenop OAuth 2.0 |
| JWT | JSON Web Token | ondertekend token |
| RBAC | Role-Based Access Control | rechten via rollen |

## Kort overzicht

- Authenticatie is wie, autorisatie is wat.
- De IdP centraliseert, en wordt daardoor kritiek.
- IdP-sessie en app-sessie zijn verschillend.
- OAuth geeft API-toegang, OIDC zegt wie je bent.
- De browser krijgt een code, de app haalt de tokens.
- Application is wie en wat, provider is hoe.
- Bewijs toegang met een allow- **en** een deny-test.
