# Les 1: Je eerste app

Deze les legt hoofdstuk 1 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 1](../samenvattingen/Hoofdstuk%201%20-%20Eerste%20app%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen wat het verschil is tussen native, hybride en PWA, en wanneer je wat kiest;
- de vier lagen van Android benoemen;
- de onderdelen van een project aanwijzen en zeggen waarvoor ze dienen;
- uitleggen wat er gebeurt tussen je Kotlin-code en het toestel;
- de drie SDK-versies uit elkaar houden.

## De route door deze les

```mermaid
flowchart LR
    A["Waarom een<br/>platform kiezen<br/>1 en 2"]:::app --> B["Hoe Android<br/>in elkaar zit<br/>3"]:::let --> C["Je project<br/>4 en 5"]:::ok --> D["Van code tot<br/>toestel<br/>6 en 7"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Welk probleem moet je oplossen?

Stel: een sportclub wil een app waarmee leden trainingen kunnen inschrijven. De helft van de leden heeft een iPhone, de andere helft een Android-toestel. Die twee systemen spreken niet dezelfde taal: ze hebben andere programmeertalen, andere schermonderdelen en andere regels.

Je hebt dus drie mogelijkheden.

```mermaid
flowchart TB
    Q["Een app voor iOS en Android"]:::app --> N["Native<br/>twee aparte apps"]:::ok
    Q --> H["Hybride<br/>een web-app in een schil"]:::let
    Q --> P["PWA<br/>een website die zich als app gedraagt"]:::sleutel
    N --> N1["Kotlin voor Android<br/>Swift voor iOS"]:::ok
    H --> H1["HTML, CSS, JavaScript<br/>met Ionic of Cordova"]:::let
    P --> P1["gewone webtechniek,<br/>installeerbaar uit de browser"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Native

Een **native app** is geschreven in de taal van het platform. Ze praat rechtstreeks met het besturingssysteem.

- Voordeel: vlotste beelden en animaties, en nieuwe toestelfuncties zijn meteen bruikbaar.
- Nadeel: alles bouw en onderhoud je **twee keer**.

### Hybride

![Native tegenover hybride](./assets/native-hybride.svg)

Een **hybride app** is een web-app die in een **webview** draait: een browser zonder adresbalk, verpakt als app. Wil je code vanuit die webpagina de camera laten gebruiken, dan moet er een **plugin** tussen zitten die de vraag doorgeeft aan het native systeem.

Daar zit meteen de prijs: elke extra laag kost wat snelheid, en voor een toestelfunctie ben je afhankelijk van het bestaan van een plugin.

### PWA

Een **Progressive Web App** blijft een website, maar kan geinstalleerd worden, werkt offline dankzij caching, synchroniseert op de achtergrond en kan meldingen sturen.

### Rekenvoorbeeld: wat kost dubbel werk?

De app van de sportclub heeft 12 schermen. Reken 3 dagen per scherm.

| Aanpak | Berekening | Totaal |
| :-- | :-- | :-- |
| Native | 12 x 3 dagen x 2 platformen | 72 dagen |
| Hybride | 12 x 3 dagen + 6 dagen plugins en testen | 42 dagen |

De cijfers zijn een aanname, maar de verhouding toont waarom bedrijven vaak hybride kiezen als de app vooral formulieren en lijsten is. Een spel of een camera-app maak je beter native.

<details>
<summary>Een museum wil een app met augmented reality die vlot moet lopen. Wat kies je?</summary>

- [x] Native
- [ ] Een PWA
- [ ] Het maakt niet uit

Zware grafische verwerking en toestelfuncties vragen de snelste en meest rechtstreekse weg.

</details>

## 2. Waarom Android zo verspreid is

Android verscheen in 2008. Google maakte het **open**: fabrikanten mochten het gebruiken en aanpassen. Daardoor draait het vandaag op toestellen van tientallen merken, in alle prijsklassen.

Dat heeft een gevolg dat in heel deze cursus terugkomt: jouw app draait op **zeer verschillende toestellen**. Grote en kleine schermen, oude en nieuwe versies, weinig en veel geheugen.

```mermaid
mindmap
  root((Een app moet om kunnen met))
    Schermen
      klein en groot
      lage en hoge dichtheid
      draaien
    Versies
      oude API-levels
      nieuwe regels
    Beperkingen
      weinig geheugen
      batterij
      onderbrekingen
```

## 3. De architectuur van Android

Android is opgebouwd in **vier lagen**. Elke laag gebruikt de laag eronder.

```mermaid
flowchart TB
    subgraph L4["4. Applications"]
      A["jouw app, telefoon, browser"]:::app
    end
    subgraph L3["3. Application framework"]
      F["Activity Manager, Window Manager,<br/>ContentProviders, Notification Manager"]:::ok
    end
    subgraph L2["2. System libraries en runtime"]
      R["SQLite, OpenGL, WebKit<br/>ART"]:::let
    end
    subgraph L1["1. Linux kernel"]
      K1["drivers: scherm, camera, wifi<br/>geheugen, processen, rechten"]:::sleutel
    end
    L4 --> L3 --> L2 --> L1
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Laag | Wat ze doet | Waar je het merkt |
| :-- | :-- | :-- |
| Linux kernel | praat met de hardware, beheert processen en geheugen | elke app is een aparte gebruiker met eigen rechten |
| System libraries en ART | herbruikbare C/C++-bibliotheken en de runtime die je app uitvoert | SQLite uit hoofdstuk 7 |
| Application framework | de API's waar jij mee programmeert | `Activity`, `Intent`, meldingen |
| Applications | wat de gebruiker ziet | jouw app |

Je schrijft zelf code in de bovenste laag en spreekt het framework aan. De lagen eronder hoef je niet te programmeren, maar ze verklaren wel waarom sommige dingen niet mogen: je app kan niet zomaar bij de bestanden van een andere app, omdat de kernel dat tegenhoudt.

### De vier bouwstenen van een app

Een app is geen programma met een `main`-functie dat van boven naar onder loopt. Ze bestaat uit **componenten** die het systeem aanmaakt wanneer dat nodig is.

```mermaid
flowchart LR
    S["Android-systeem"]:::sleutel --> A["Activity<br/>een scherm<br/>hoofdstuk 3"]:::app
    S --> Se["Service<br/>werk zonder scherm<br/>hoofdstuk 10"]:::ok
    S --> B["BroadcastReceiver<br/>reageren op berichten<br/>hoofdstuk 6"]:::let
    S --> C["ContentProvider<br/>data delen<br/>hoofdstuk 8"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

<details>
<summary>In welke laag zitten de API's zoals Activity en Intent?</summary>

- [ ] Linux kernel
- [ ] System libraries
- [x] Application framework

Het framework is de laag waar je als ontwikkelaar mee werkt.

</details>

## 4. Wat zit er in een project?

Maak je in Android Studio een nieuw project (**Empty Views Activity**, met een naam en een minimum SDK), dan krijg je een boom van mappen. In de weergave **Android** zie je enkel wat ertoe doet.

```mermaid
flowchart TB
    P["project"]:::app --> APP["app"]:::app
    P --> G["build.gradle.kts<br/>en libs.versions.toml"]:::sleutel
    APP --> M["manifests<br/>AndroidManifest.xml"]:::fout
    APP --> J["kotlin+java<br/>MainActivity.kt"]:::ok
    APP --> R["res"]:::let
    R --> R1["layout<br/>de schermen"]:::let
    R --> R2["values<br/>strings, kleuren, thema"]:::let
    R --> R3["drawable en mipmap<br/>beelden en icoon"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Code en uiterlijk staan apart

Dat is de belangrijkste gewoonte in klassiek Android: **XML beschrijft hoe het eruitziet, Kotlin beschrijft wat er gebeurt**.

```xml
<!-- res/layout/activity_main.xml -->
<Button
    android:id="@+id/groetButton"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:text="@string/groet" />
```

```kotlin
// MainActivity.kt
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val knop = findViewById<Button>(R.id.groetButton)
        knop.setOnClickListener {
            Toast.makeText(this, "Dag!", Toast.LENGTH_SHORT).show()
        }
    }
}
```

Regel voor regel:

1. `AppCompatActivity` is de basisklasse voor een scherm. Ze komt uit AndroidX en zorgt dat het ook op oudere versies werkt.
2. `onCreate` roept het systeem aan wanneer het scherm gemaakt wordt.
3. `setContentView` laadt de layout. Daarvoor bestaan de views nog niet.
4. `R.id.groetButton` is een getal dat de build genereert uit je XML. Zo verwijs je vanuit code naar een view.
5. `setOnClickListener` geeft een blok code mee dat uitgevoerd wordt bij een tik.

```mermaid
sequenceDiagram
    participant S as Systeem
    participant A as MainActivity
    participant V as Views
    participant U as Gebruiker
    S->>A: onCreate
    A->>V: setContentView maakt de views
    A->>V: setOnClickListener
    U->>V: tikt op de knop
    V->>A: voert het blok uit
    A->>U: toont een Toast
```

### Waarom teksten in strings.xml?

Een tekst die je in de layout of code typt, kan je niet vertalen. Staat ze in `res/values/strings.xml`, dan maak je `res/values-fr/strings.xml` met dezelfde sleutels en kiest Android zelf de juiste taal.

```xml
<resources>
    <string name="app_name">Sportclub</string>
    <string name="groet">Zeg dag</string>
</resources>
```

> [!WARNING]
> **Valkuil:** `findViewById` voor `setContentView` geeft `null`, en je app crasht. De views bestaan pas als de layout geladen is.

<details>
<summary>Waarom crasht findViewById als je het voor setContentView zet?</summary>

- [ ] De id bestaat niet in R
- [x] De views zijn nog niet aangemaakt
- [ ] De knop staat niet in het manifest

setContentView bouwt de views op uit de XML.

</details>

## 5. Het manifest

`AndroidManifest.xml` is de identiteitskaart van je app. Het systeem leest het **voor** er een regel van je code draait. Zo weet het welk icoon het moet tonen, welk scherm eerst komt en wat de app wil mogen.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name">

        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

```mermaid
flowchart LR
    M["Manifest"]:::fout --> C["welke componenten<br/>bestaan er"]:::app
    M --> S["welke activity<br/>start eerst<br/>MAIN + LAUNCHER"]:::ok
    M --> P["welke permissies"]:::let
    M --> I["naam, icoon, thema"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

`MAIN` zegt "dit is een ingang van de app", `LAUNCHER` zegt "toon hiervoor een icoon". `exported="true"` betekent dat iets buiten je app (hier de launcher) dit scherm mag starten. Sinds Android 12 moet je dat uitdrukkelijk vermelden bij een component met een intent filter.

## 6. Van code tot toestel

![Van broncode naar APK](./assets/bouwen.svg)

**Gradle** is de bouwmachine. Ze doet ongeveer dit:

```mermaid
flowchart LR
    D["afhankelijkheden<br/>ophalen"]:::sleutel --> C["Kotlin en Java<br/>compileren"]:::app --> X["omzetten naar<br/>DEX"]:::let --> P["inpakken met<br/>res en manifest"]:::ok --> S["ondertekenen"]:::fout --> I["installeren op<br/>emulator of gsm"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

**Waarom niet meteen machinecode?** Toestellen hebben verschillende processoren. DEX-bytecode is voor allemaal gelijk; de **ART** (Android Runtime) op het toestel vertaalt ze naar de juiste machinecode. Voor Android 5 deed de Dalvik-machine dat tijdens het uitvoeren.

**Waarom ondertekenen?** Een update wordt enkel aanvaard als ze met dezelfde sleutel ondertekend is. Zo kan niemand anders jouw app vervangen.

### Emulator of echt toestel

De **emulator** is een nagebootste gsm op je laptop. Voor een echt toestel zet je ontwikkelaarsopties aan (7 keer tikken op het buildnummer) en daarna USB-foutopsporing.

## 7. De drie SDK-versies en AndroidX

Elke Android-versie heeft een nummer voor programmeurs: het **API-level**. Android 9 is API 28.

![De drie SDK-versies](./assets/sdk-versies.svg)

| Instelling | Vraag die ze beantwoordt |
| :-- | :-- |
| `minSdk` | Op welk oudste toestel mag de app geinstalleerd worden? |
| `targetSdk` | Voor welke versie heb ik de app getest en aangepast? |
| `compileSdk` | Welke API's mag ik in mijn code schrijven? |

Gebruik je iets dat nieuwer is dan `minSdk`, dan controleer je eerst:

```kotlin
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
    // enkel op Android 13 en hoger
    requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
}
```

**AndroidX** verkleint dat probleem. Het zijn bibliotheken die **in je app** meegaan in plaats van in het besturingssysteem. Zo krijgt ook een oud toestel de nieuwe `AppCompatActivity` of `RecyclerView`.

> [!NOTE]
> **Extra:** `targetSdk` is een belofte. Android gebruikt ze om oud gedrag te behouden voor apps die niet aangepast zijn. Verhoog je ze, dan gelden de strengere regels ook voor jou en moet je opnieuw testen.

<details>
<summary>Je app heeft minSdk 26 en gebruikt een API van level 33. Wat moet je doen?</summary>

- [ ] Niets
- [ ] compileSdk verlagen
- [x] Eerst de versie van het toestel controleren

Zonder controle crasht de app op oudere toestellen.

</details>

## 8. Logging: kijken wat je app doet

Een app heeft geen console. Berichten gaan naar **Logcat**, onderaan in Android Studio.

| Methode | Ernst | Gebruik |
| :-- | :-- | :-- |
| `Log.v` | verbose | alles, erg gedetailleerd |
| `Log.d` | debug | hulp tijdens het ontwikkelen |
| `Log.i` | info | gewone gebeurtenissen |
| `Log.w` | warning | iets klopt niet helemaal |
| `Log.e` | error | er ging iets mis |

```kotlin
private const val TAG = "MainActivity"

Log.d(TAG, "onCreate, score = $score")
Log.e(TAG, "Ophalen mislukt", fout)    // derde argument toont de stacktrace
```

Filter in Logcat op je **tag** of op het niveau. Bij een crash zoek je naar `FATAL EXCEPTION` en daaronder naar de eerste regel die naar **jouw** code wijst.

## Test jezelf

<details>
<summary>Wat is het belangrijkste nadeel van native ontwikkeling voor twee platformen?</summary>

- [x] Je bouwt en onderhoudt alles twee keer
- [ ] Trage animaties
- [ ] Geen toegang tot de camera

Native is juist het snelst.

</details>

<details>
<summary>Welk bestand leest het systeem voor je code draait?</summary>

- [ ] strings.xml
- [x] AndroidManifest.xml
- [ ] MainActivity.kt

Daar staan componenten, permissies en startpunt.

</details>

<details>
<summary>Wat voert de ART uit?</summary>

- [x] DEX-bytecode
- [ ] Kotlin-broncode
- [ ] XML-layouts als programma

ART vertaalt DEX naar machinecode.

</details>

<details>
<summary>Welke combinatie markeert de startactivity?</summary>

- [ ] DEFAULT en VIEW
- [ ] START en HOME
- [x] MAIN en LAUNCHER

MAIN is de ingang, LAUNCHER geeft het icoon.

</details>
