# Les 9: Identity providers en Authentik

Les 8 wist welke applicatie een verzoek moest krijgen, maar niet **wie** het stuurde. Deze les is in eigen woorden geschreven bij de theorie van hoofdstuk 9 uit de [cursus Enterprise Networking van Mathieu Leroy](https://github.com/MathieuLeroy2/EnterpriseNetworking-Student/tree/main/Ch9). De workshops en opdrachten staan daar, niet hier. Voor snel herhalen is er de [samenvatting van hoofdstuk 9](../samenvattingen/Hoofdstuk%209%20-%20Identity%20providers%20en%20Authentik%20-%20samenvatting.md).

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

Een **account** is de registratie van een persoon in een systeem: een gebruikersnaam, een manier om te bewijzen dat jij het bent en eventueel rechten. Alles wat een systeem over wie je bent bijhoudt, noem je je **identiteit**.

Houdt elke applicatie eigen accounts bij (**lokale accounts**), dan moet iemand die bij Vandaele begint een account krijgen in het intranet, in de helpdesk, in de monitoring, enzovoort. Dat geeft problemen:

- elke app heeft eigen wachtwoordregels en bewaart zelf wachtwoorden;
- vertrekt iemand, dan moet elk account apart uitgeschakeld worden, en er wordt er al eens een vergeten;
- een **slapend account** is zo'n ongebruikt account dat nog werkt. Niemand kijkt ernaar, dus het vergroot het **aanvalsoppervlak** (het geheel van plekken waar een aanvaller kan proberen binnen te raken);
- gebruikt iemand overal hetzelfde wachtwoord, dan opent een lek in de zwakste app ook de andere;
- de aanmeldlogs staan op tien plaatsen.

Een **identity provider** (IdP) is een centrale dienst die gebruikers aanmeldt en aan applicaties meldt wie ze zijn. De applicaties controleren zelf geen wachtwoorden meer: ze vertrouwen het antwoord van de IdP. Authentik, verderop in deze les, is zo'n IdP.

![Een gebruiker meldt zich een keer aan bij de identity provider en opent daarna meerdere applicaties](assets/sso.svg)

| Voordeel | Concreet |
| --- | --- |
| een levenscyclus | in dienst, functiewijziging en vertrek op een plaats |
| een MFA-beleid | de tweede controle bij het aanmelden (zie deel 5) niet per app regelen |
| consistente groepen | elke app krijgt dezelfde informatie over wie bij welk team hoort |
| centrale logs | aanmeldingen samen |

Voorbeeld: Sam verhuist van support naar IT. Met lokale accounts pas je in elke applicatie rechten aan. Met een IdP haal je Sam uit de groep `vdl-support` en zet je hem in `vdl-it`; de gekoppelde applicaties krijgen de nieuwe groep te zien.

Vertrekt Sam, dan schakel je het account op die ene plaats uit: nieuwe centrale logins zijn daarna geblokkeerd. Sessies die al liepen, moet je apart nakijken (zie deel 3).

### Het nieuwe risico

Alles hangt nu aan **een** dienst. Valt de IdP uit, dan kan niemand zich nog aanmelden en liggen veel applicaties tegelijk plat. Is ze verkeerd ingesteld, dan geldt de fout overal. Het is **kritieke infrastructuur**: die verdient back-ups, bewaking en goed beheer.

### Bron van waarheid

Leg vast welk systeem gelijk heeft over wie bestaat en in welke groep zit: de **bron van waarheid**. Dat kan de IdP zelf zijn of een systeem daarachter, zoals de personeelsdatabank. Zonder die afspraak wijzigt iemand een groep op de ene plaats en wordt ze later vanuit de andere weer overschreven.

De IdP vervangt de logica van de applicatie niet. De helpdesk moet nog altijd zelf weten wat een ticket is en wie het mag sluiten.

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

Twee woorden die op elkaar lijken en vaak verward worden:

| | Vraag | Voorbeeld |
| --- | --- | --- |
| **authenticatie** | wie ben je? | wachtwoord, passkey, certificaat |
| **autorisatie** | wat mag je? | alleen IT ziet het monitoringdashboard |

**Authenticatie** is het controleren van een bewering. Sam zegt "ik ben Sam", en het systeem vraagt bewijs: een wachtwoord, een code, een **passkey** (een sleutel op je toestel die je ontgrendelt met vinger of pincode, in plaats van een wachtwoord) of een **certificaat** (een digitaal identiteitsbewijs).

**Autorisatie** is de beslissing wat die bewezen identiteit mag. Daarvoor moet je eerst weten wie het is, dus authenticatie komt altijd eerst.

```mermaid
flowchart TD
    A[Sam zegt: ik ben Sam] --> B{Authenticatie: klopt dat?}
    B -->|nee| X[Niet aangemeld]
    B -->|ja| C{Autorisatie: mag Sam dit?}
    C -->|nee| Y[Aangemeld, toch geweigerd]
    C -->|ja| Z[Toegang]
```

*Authenticated is niet hetzelfde als authorized.* Sam kan zich perfect aanmelden en toch het monitoringdashboard niet mogen openen. "Hij kan inloggen, dus hij mag erin" is de klassieke denkfout.

### Wie vertrouwt op wie?

De applicatie die de aanmelding aan de IdP overlaat, krijgt een naam die afhangt van het protocol (de afgesproken "taal", zie deel 6):

| Protocol | De applicatie heet |
| --- | --- |
| SAML | **service provider** |
| OIDC | **client** of **relying party** ("de partij die vertrouwt") |

De applicatie krijgt normaal **niet** je wachtwoord. Dat tik je alleen in op de pagina van de IdP. De applicatie ontvangt een **ondertekend resultaat**: een bericht met een digitale handtekening van de IdP, zoals "dit is Sam, om 9.02 uur aangemeld". Ze mag dat niet blind geloven, maar moet controleren of de handtekening klopt, of het van de juiste IdP komt, voor haar bedoeld is en niet verlopen is.

Een vergelijking: aan de balie van een bedrijf toon je je identiteitskaart (authenticatie) en krijg je een badge. De deur van de serverruimte kijkt of jouw badge daar binnen mag (autorisatie). De deur heeft je identiteitskaart nooit gezien, maar controleert wel of de badge echt is.

### Waar wordt wat beslist?

De IdP levert **identiteit en context** (naam, groepen, hoe je aanmeldde) en kan beslissen of je een applicatie überhaupt mag openen. Wat je **binnen** de applicatie mag, weet alleen de applicatie zelf: wie een factuur mag bekijken, wie ze mag wijzigen.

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

**SSO** (Single Sign-On, eenmalig aanmelden) betekent dat je je een keer bij de IdP aanmeldt en daarna meerdere applicaties opent zonder opnieuw je wachtwoord te geven.

Dat werkt met **sessies**. Het web onthoudt van zichzelf niet wie je bent: elk verzoek staat los. Na het aanmelden geeft een server daarom een **sessiecookie**, een klein geheim kaartje dat je browser bewaart en bij elk volgend verzoek meestuurt. Zolang dat geldig is, loopt je **sessie**.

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

De helpdesk stuurt Sam ook naar de IdP. Die herkent aan de cookie dat Sam al aangemeld is, en stuurt hem meteen terug met een nieuw bewijs voor de helpdesk. Voor Sam lijkt het alsof er niets gebeurde.

Er zijn minstens **twee soorten sessies**, elk met hun eigen cookie en vervaltijd:

| Sessie | Bij wie |
| --- | --- |
| IdP-sessie | identity provider |
| applicatiesessie | elke app apart |

Daarom doet uitloggen niet altijd wat je denkt:

| Actie | Gevolg |
| --- | --- |
| uitloggen uit een app | de IdP-sessie kan blijven; opnieuw openen lukt dan zonder wachtwoord |
| uitloggen uit de IdP | apps kunnen hun eigen sessie houden |
| account uitschakelen | geen nieuwe logins; bestaande sessies nakijken |
| sessies intrekken | ze worden ongeldig, opnieuw aanmelden verplicht |

### Het risico en de maatregelen

Steelt iemand je IdP-sessiecookie, dan hoeft hij je wachtwoord niet meer: hij opent alle gekoppelde applicaties. Daartegen:

| Maatregel | Wat het beperkt |
| --- | --- |
| korte sessieduur | een gestolen sessie is maar korte tijd bruikbaar |
| veilige cookies | instellingen waardoor scripts ze niet kunnen lezen en ze alleen over HTTPS gaan |
| **TLS** (de versleuteling van HTTPS) | cookies en wachtwoorden zijn onderweg niet leesbaar |
| MFA | een gestolen wachtwoord alleen volstaat niet om een sessie te krijgen |
| intrekken en loggen | ingrijpen bij verlies, vertrek of verdacht gedrag |

### Wanneer is SSO geslaagd?

Niet als Sam kan inloggen, maar als ook iemand die **niet** mag, geweigerd wordt. Test dus positief en negatief.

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

Toegang per persoon instellen wordt bij honderd medewerkers en tien applicaties onhoudbaar. Daarom werk je met groepen.

| Begrip | Betekenis |
| --- | --- |
| **gebruiker** | een identiteit met attributen (naam, e-mail) en een status (actief of niet) |
| **groep** | gebruikers met iets gemeenschappelijks, zoals `vdl-it` |
| **rol** | een bundel rechten |
| **policy** | een voorwaarde, bijvoorbeeld "alleen met MFA" |
| **binding** | koppelt een gebruiker, groep of policy aan iets, bijvoorbeeld een applicatie |

Een groep op zich geeft geen toegang. Pas met een binding, "de applicatie Portaal is gebonden aan de groep `vdl-employees`", geldt de regel. Kies namen die zeggen waarom de groep bestaat: `vdl-finance` is duidelijk, `groep1` niet.

**Least privilege**: iemand krijgt alleen toegang als er een zakelijke reden voor is, niet omdat zijn account toevallig bestaat.

Drie dingen die op elkaar lijken:

| Type | Geldt voor |
| --- | --- |
| IdP-groep | toegang tot apps, en informatie die aan apps doorgegeven wordt |
| Authentik-rol | beheerrechten **in Authentik zelf** |
| applicatierol | rechten binnen de doelapp, zoals `ticket-agent` |

Controleer wat er gebeurt **zonder** binding. In Authentik mag standaard elke aangemelde gebruiker een applicatie openen die geen enkele binding heeft. Dat is veel breder dan je zou denken.

### Joiner, mover, leaver

Een account heeft een **levenscyclus** (identity lifecycle), meestal in drie momenten.

```mermaid
flowchart TD
    A[Joiner: account, groepen, MFA, einddatum] --> B[Mover: oude rechten weg, nieuwe erbij] --> C[Leaver: uitschakelen, sessies en tokens intrekken]
```

- **Joiner** (nieuwe medewerker): account aanmaken, alleen de groepen die bij de functie horen, MFA registreren. Een tijdelijk of extern account krijgt een **eigenaar** (wie volgt het op) en een **einddatum**.
- **Mover** (andere functie): de verraderlijke fase. Nieuwe rechten worden snel toegevoegd omdat iemand ze nodig heeft; de oude blijven hangen omdat niemand erover klaagt. Na enkele jobs heeft zo iemand toegang tot veel te veel.
- **Leaver** (vertrek): alleen het wachtwoord wijzigen is niet genoeg.

Waarom niet? Na het aanmelden bestaan er nog andere dingen die los van het wachtwoord werken:

| Blijft anders werken | Wat het is |
| --- | --- |
| actieve sessies | een browser die al aangemeld is |
| **tokens** | digitale toegangsbewijzen die aan een app uitgegeven zijn |
| app-wachtwoorden | aparte wachtwoorden voor programma's die geen loginpagina kunnen tonen |
| eigenaarschap | applicaties of geheimen die niemand anders beheert |

Schakel dus het account uit, trek sessies en tokens in, en draag het eigenaarschap over.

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

Een wachtwoord kan geraden, hergebruikt, gelekt of via een valse pagina ontfutseld worden. **MFA** (multi-factorauthenticatie) vraagt daarom minstens twee bewijzen uit **verschillende categorieën**:

| Factor | Voorbeeld |
| --- | --- |
| iets wat je weet | wachtwoord, pincode |
| iets wat je hebt | authenticator-app, hardwaresleutel |
| iets wat je bent | vingerafdruk |

Twee wachtwoorden, of een wachtwoord en een pincode, zijn **geen** MFA: het is twee keer iets wat je weet. Wie het ene kan stelen, kan meestal ook het andere stelen. Met MFA is een gestolen wachtwoord op zichzelf niet meer genoeg.

### TOTP

**TOTP** (Time-based One-Time Password) is de zescijferige code uit een authenticator-app. Bij het registreren toont de IdP een QR-code met een **geheim**. App en server bewaren allebei dat geheim. Elk rekent vervolgens uit het geheim **en de huidige tijd** dezelfde code uit, elke 30 seconden een nieuwe. Er wordt niets verstuurd, dus de app werkt ook zonder netwerk.

> [!NOTE]
> **Extra** (niet uit de cursus)
> De tijd wordt geteld als het aantal blokken van 30 seconden sinds 1 januari 1970. Staat die teller op 1 000 000 010 seconden, dan is het blok `floor(1000000010 / 30) = 33333333` en blijft de code nog 10 seconden geldig. Die blokteller gaat samen met het geheim door een hashfunctie (HMAC) en daaruit komen de zes cijfers.

Loopt de klok van de server of het toestel te ver verkeerd, dan rekenen ze met een ander blok en wordt een juiste code geweigerd.

| Sterk | Zwak |
| --- | --- |
| werkt offline, overal ondersteund | een code kan op een valse pagina ingevuld worden |
| eenvoudig | wie het geheim kopieert, maakt dezelfde codes; klok moet juist staan |

**Phishing** is je naar een nagemaakte loginpagina lokken. Tik je daar wachtwoord en TOTP-code in, dan kan de aanvaller ze meteen op de echte pagina gebruiken. TOTP beschermt daar dus niet volledig tegen. **Passkeys** en **hardwaresleutels** (een USB- of NFC-stick) wel: ze werken alleen op de echte website, omdat de browser controleert voor welk adres de sleutel gemaakt is. Voor beheerders zijn ze daarom beter.

### Herstelcodes

Verlies je je telefoon, dan zijn er **herstelcodes**: een lijstje eenmalige codes dat je bij het registreren krijgt. Ze vervangen de tweede factor, dus het is een weg **langs** MFA. Bewaar ze veilig en apart van je wachtwoord.

### Registreren is niet afdwingen

Dat iemand een authenticator **kan** toevoegen, of zelfs toegevoegd heeft, betekent niet dat de code bij het aanmelden gevraagd wordt. Het moet in de loginstappen zitten als verplichte controle. Test dus of de tweede factor echt gevraagd wordt, en vooral of je **zonder** toch niet binnenraakt. Die negatieve test is de belangrijkste.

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

Een **protocol** is een afspraak over welke berichten twee systemen uitwisselen. Er zijn er vier die je moet kunnen plaatsen.

| Protocol | Beantwoordt | Gebruik |
| --- | --- | --- |
| **LDAP** | wie bestaat er en in welke groep? | oudere apps, directory |
| **SAML 2.0** | meld deze browsergebruiker aan | enterprise en SaaS, XML |
| **OAuth 2.0** | mag deze app namens iemand een API gebruiken? | gedelegeerde toegang |
| **OIDC** | wie is deze aangemelde gebruiker? | moderne webapps |

### LDAP

**LDAP** (Lightweight Directory Access Protocol) bevraagt een **directory**: een soort telefoonboek met gebruikers en groepen, zoals Active Directory. Een **LDAP-bind** is een aanmeldpoging bij die directory: de app stuurt naam en wachtwoord en hoort of ze kloppen. Maar de app toont daarvoor haar **eigen** loginpagina en krijgt je wachtwoord in handen. Met alleen LDAP heb je dus meestal geen echte SSO: wel hetzelfde wachtwoord overal, maar je tikt het telkens opnieuw.

### SAML

**SAML** (Security Assertion Markup Language) is SSO voor de browser met berichten in **XML** (een tekstformaat met tags). De IdP stuurt via de browser een ondertekende **assertion** ("verklaring": dit is Sam, met deze groepen) naar de **callback** van de app, het adres waarop ze het antwoord verwacht. Beide kanten wisselen vooraf **metadata** uit: een XML-bestand met adressen en certificaten. Klopt een certificaat of adres daarin niet, dan mislukt elke aanmelding. Vraagt een **SaaS**-dienst (software die je als onlinedienst gebruikt) om metadata-XML, dan kies je SAML.

### OAuth 2.0

Een **API** (Application Programming Interface) is een ingang waarlangs programma's met elkaar praten. Stel dat een planningsapp je agenda wil lezen. Je wil haar niet je wachtwoord geven. Met **OAuth 2.0** geef je toestemming, en de app krijgt een **access token**: een beperkt toegangsbewijs voor die ene API.

| Rol | Wie |
| --- | --- |
| **resource owner** | meestal de gebruiker, die toestemming geeft |
| **client** | de app die toegang vraagt |
| **authorization server** | wie de tokens uitgeeft (de IdP) |
| **resource server** | de API die je met het token aanspreekt |

OAuth 2.0 is op zich **geen loginprotocol**: het access token zegt "de drager mag dit", niet "de drager is Sam".

### OIDC

**OIDC** (OpenID Connect) bouwt bovenop OAuth 2.0 en voegt het **ID token** toe: een ondertekend bericht voor de app dat zegt wie zich aanmeldde. Voor de login van een moderne webapp kies je OIDC.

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

De gebruikelijke manier van aanmelden met OIDC heet de **authorization code flow**. Een **flow** is de volgorde van stappen. Doorloop ze hieronder.

<StappenSpeler reeks="oidc-login" />

Het idee: de browser van de gebruiker ziet alleen een **korte, eenmalige code**, een soort afhaalbonnetje. De app ruilt die code zelf in, rechtstreeks van server naar server, aan het **token endpoint** van de IdP (het adres dat tokens uitdeelt). Daarbij toont ze haar client secret. De tokens komen zo niet in de adresbalk of de browsergeschiedenis terecht.

### Client ID, secret en redirect URI

Een app moet vooraf bij de IdP geregistreerd zijn. Ze krijgt een **client ID** (haar naam, niet geheim) en een **client secret** (haar wachtwoord, wel geheim). Het secret hoort niet in code in Git, in screenshots, in browsercode of in een mobiele app, want gebruikers kunnen die inspecteren. Het moet ook vervangbaar zijn.

De **redirect URI** is het adres waar de IdP de browser met de code naartoe stuurt. De IdP aanvaardt alleen geregistreerde adressen, anders zou een aanvaller de code naar zich toe kunnen laten sturen.

| Redirect URI | Oordeel |
| --- | --- |
| `https://portaal.vandaele.internal/callback` | goed: exact en HTTPS |
| `https://portaal.vandaele.internal/*` | te breed: elke pagina op die site kan de code ontvangen |
| adres van een ander domein | fout |

### Tokens

Een **ID token** is meestal een **JWT** (JSON Web Token): drie stukken tekst met punten ertussen. **JSON** is een eenvoudig formaat met `naam: waarde`-paren.

```text
header.payload.signature
```

| Regel | Wat doet het? |
| --- | --- |
| `header` | welk type en welk ondertekeningsalgoritme |
| `payload` | de **claims**: beweringen over de gebruiker en het token |
| `signature` | bewijst dat de IdP het maakte en dat niets gewijzigd is |

Header en payload zijn alleen gecodeerd, niet versleuteld: iedereen kan ze lezen, en iedereen kan zelf zoiets maken. **Decoderen is niet valideren.** Pas na controle mag je het vertrouwen.

| Claim | Betekenis |
| --- | --- |
| `iss` (issuer) | wie het uitgaf |
| `sub` (subject) | vaste unieke sleutel van de gebruiker; beter dan e-mail, want een adres kan veranderen |
| `aud` (audience) | voor welke app het bedoeld is |
| `exp`, `iat` | wanneer het vervalt en wanneer het uitgegeven is |
| `email`, `name`, `groups` | extra gegevens |

| Controle van de app | Beschermt tegen |
| --- | --- |
| `state` terug gelijk aan wat ze meegaf | vervalste of verwisselde browserflows |
| issuer | tokens van een andere IdP |
| handtekening | zelfgemaakte of gewijzigde tokens |
| audience | een token dat voor een andere app bedoeld was |
| geldigheid | verlopen tokens |
| `nonce` | hergebruik van een token uit een andere login |

`state` en `nonce` zijn willekeurige waarden die de app bij de start bedenkt en onthoudt. `state` komt terug bij de redirect, `nonce` zit in het ID token.

| Token | Voor wie |
| --- | --- |
| ID token | de app, om te weten wie je bent |
| access token | een API; behandel het als geheim, want wie het heeft, kan het gebruiken |
| refresh token | om nieuwe access tokens te halen zonder opnieuw aan te melden; extra beschermen |

Met **scopes** zegt de app welke informatie of rechten ze vraagt: `openid` (verplicht, activeert OIDC), `profile`, `email`, `offline_access` (vraagt een refresh token). Vraag niet meer dan nodig.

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

**Authentik** is de identity provider uit de cursus. Om een applicatie te koppelen, maak je er twee objecten aan, die elk een andere vraag beantwoorden.

| | Application | Provider |
| --- | --- | --- |
| gaat over | welke app, en wie mag erin | met welk protocol en welke instellingen |
| bevat | naam, launch URL, **bindings** | client ID en secret, redirect URI's, scopes, ondertekeningssleutel |

De **application** is de app zoals gebruikers en beheerders haar zien. De **launch URL** is het adres dat opent als je in het portaal van Authentik (het overzicht met je apps) op de tegel klikt. De **provider** is de technische kant: hoe praat Authentik met die app. Voor OIDC staan daar de client ID, het secret, de toegelaten redirect URI's, de scopes en de sleutel waarmee tokens ondertekend worden. De application verwijst naar haar provider.

```mermaid
flowchart LR
    G[Groep vdl-employees] -->|binding| A[Application: wie en wat] -->|gebruikt| P[Provider: hoe] --- APP[De applicatie]
```

Heb je wel een application maar geen provider, dan is er een tegel en eventueel een toegangsregel, maar de app kan niet via OIDC aanmelden: er is geen client ID, geen redirect URI, niets om mee te praten.

Een **mapping** bij de provider bepaalt welke gegevens van de gebruiker als welke claim meegegeven worden.

### Waar zoek je bij een probleem?

| Probleem | Kijk bij | Waarom |
| --- | --- | --- |
| app onzichtbaar in het portaal of toegang geweigerd | application en bindings | daar staat wie erin mag |
| redirect URI geweigerd | provider | daar is ze geregistreerd |
| secret werkt niet | provider | daar hoort het secret |
| verkeerde of ontbrekende claims | provider, scopes en mappings | daar wordt de tokeninhoud bepaald |

### Een toegangsmatrix

Schrijf vooraf op wie wel en niet binnen mag; dat is meteen je testplan.

| Gebruiker | Groep | Portaal |
| --- | --- | --- |
| Sam | `vdl-employees` | allow |
| Kim | `vdl-employees`, `vdl-it` | allow |
| externe Noa | `vdl-partners` | deny |
| Sam, uitgeschakeld | `vdl-employees` | deny |

Noa is geen lid van `vdl-employees` en het portaal is alleen aan die groep gebonden: **deny**. Een uitgeschakelde Sam zit nog in de juiste groep, maar kan zich niet meer aanmelden.

Test **altijd** iemand die geweigerd moet worden. Een geslaagde login van Sam toont alleen dat het pad werkt. Als je de binding vergeten bent, slaagt Sam ook, en merk je niet dat iedereen binnen kan.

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

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="authentik-toegang" />

## 9. Beheer, audit en testen

### Auditlogs

Een **auditlog** is een logboek van wie wat deed en wanneer. Het **voorkomt** niets, maar je kan er misbruik mee opmerken en achteraf uitzoeken wat er gebeurde.

| Gebeurtenis | Toont |
| --- | --- |
| geslaagde en mislukte logins | wie, wanneer; veel mislukkingen wijzen op **brute force** (wachtwoorden raden) |
| MFA-controle | of de factor echt gevraagd werd |
| groeps- en configuratiewijzigingen | waarom toegang veranderde |
| policy deny | dat de grens ook echt afgedwongen wordt |

Kijk naar tijd, gebruiker, bronadres, app en resultaat. Zet nooit volledige tokens of wachtwoorden in een verslag of screenshot: wie het leest, kan ze gebruiken.

### Service accounts

Niet elke identiteit is een mens. Een back-up die 's nachts draait, of een **pipeline** (een reeks geautomatiseerde stappen, bijvoorbeeld om software uit te rollen), moet ook kunnen aanmelden. Daarvoor dient een **service account**: een identiteit voor een systeem. Het krijgt een eigen eigenaar, een beperkt doel, een **roteerbare** sleutel (die je kan vervangen) en liefst een einddatum.

Gebruik nooit een persoonlijk account voor automatisatie. Vertrekt die persoon en wordt zijn account uitgeschakeld, dan stopt de back-up. Bovendien heeft een mens meestal veel meer rechten dan de taak nodig heeft.

Een script kan geen code van een telefoon overtikken. Interactieve MFA past dus meestal niet bij **machine-to-machine**-verkeer (systeem praat met systeem); daarvoor bestaan andere flows met een geheim of certificaat.

### Plaatsing

```mermaid
flowchart TD
    A[Gebruikers] -->|HTTPS| B[Reverse proxy] --> C[Identity provider] --> D[Database en geheimen]
```

De IdP staat typisch achter een reverse proxy. Denk aan:

| Aandachtspunt | Waarom |
| --- | --- |
| stabiele DNS-naam | die naam zit in de issuer van elk token |
| TLS | wachtwoorden en tokens mogen niet leesbaar zijn |
| back-up van database en configuratie | daarin zitten gebruikers, groepen en koppelingen; zonder herstel kan niemand aanmelden |
| redundantie | een uitval raakt alle apps |
| juiste tijd (met **NTP**, tijdsynchronisatie) | tokens vervallen op een tijdstip en TOTP rekent met de tijd |
| bewaking van de signing keys | wie de ondertekeningssleutel heeft, kan zelf geldige tokens maken |
| afgeschermde beheerinterface | alleen wie beheert, vanaf beperkte netwerken |

Een labo gebruikt soms HTTP op **localhost** (je eigen toestel), omdat het verkeer de computer niet verlaat. In productie gaan wachtwoorden en tokens over een echt netwerk en zouden ze zonder TLS leesbaar zijn.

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
| API | Application Programming Interface | ingang waarlangs programma's praten |
| XML, JSON | Extensible Markup Language, JavaScript Object Notation | tekstformaten voor gegevens |
| SaaS | Software as a Service | software als onlinedienst |
| TLS | Transport Layer Security | versleuteling van onder meer HTTPS |
| NTP | Network Time Protocol | klokken gelijkzetten |

## Kort overzicht

- Authenticatie is wie, autorisatie is wat.
- De IdP centraliseert, en wordt daardoor kritiek.
- IdP-sessie en app-sessie zijn verschillend.
- OAuth geeft API-toegang, OIDC zegt wie je bent.
- De browser krijgt een code, de app haalt de tokens.
- Application is wie en wat, provider is hoe.
- Bewijs toegang met een allow- **en** een deny-test.
