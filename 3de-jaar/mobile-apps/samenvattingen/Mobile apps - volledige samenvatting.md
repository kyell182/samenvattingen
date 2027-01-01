# Mobile apps: volledige samenvatting

## Hoofdstuk 1: Eerste app

> **In gewone woorden:** Een Android-app is geen programma dat van boven naar onder loopt, maar een doos met onderdelen. Het systeem haalt er een onderdeel uit wanneer het dat nodig heeft, en het manifest is de inhoudslijst op de doos.

### Android in het kort

- Besturingssysteem van Google, gebaseerd op de Linux kernel, eerste toestel in 2008.
- **Open source:** fabrikanten passen het aan, dus je app draait op heel verschillende schermen, versies en hardware.
- iOS is gesloten en draait enkel op Apple-toestellen (Swift); Android gebruikt Kotlin of Java.

### Architectuur: vier lagen

```mermaid
flowchart TB
    A["4. Applications<br/>telefoon, browser, jouw app"]:::app --> F["3. Application framework<br/>Activity Manager, Views, Notification Manager"]:::ok --> L["2. System libraries + runtime<br/>SQLite, OpenGL, WebKit, ART"]:::let --> K["1. Linux kernel<br/>drivers, geheugen, processen, rechten"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

- Je programmeert tegen laag 3.
- De kernel geeft elke app een eigen gebruiker: apps kunnen niet bij elkaars bestanden.

### De vier componenten

| Component | Doel | Hoofdstuk |
|---|---|---|
| Activity | een scherm | 3 |
| Service | werk zonder scherm | 10 |
| BroadcastReceiver | reageren op berichten | 6 |
| ContentProvider | data delen met andere apps | 8 |

Een app heeft geen `main`: het **systeem** maakt de componenten aan.

### Native, hybride, PWA

| | Native | Hybride | PWA |
|---|---|---|---|
| Techniek | Kotlin/Java of Swift | HTML, CSS, JS in een webview (Ionic, Cordova) | website met extra mogelijkheden |
| Snelheid | hoogste | lager | laagste |
| Toestelfuncties | alles | via plugins | beperkt |
| Code | per platform | een codebase | een codebase |
| Installatie | store | store | vanuit de browser |

- **Native** bij zware grafiek, spel, AR, intensief gebruik van hardware.
- **Hybride** bij vooral formulieren en lijsten voor beide platformen.
- **PWA:** installeerbaar, offline door caching, achtergrondsynchronisatie, meldingen.

### Een project

| Bestand of map | Inhoud |
|---|---|
| `manifests/AndroidManifest.xml` | componenten, permissies, intent filters, icoon, naam |
| `kotlin+java/MainActivity.kt` | de code |
| `res/layout/` | schermen in XML |
| `res/values/strings.xml` | teksten |
| `res/drawable/`, `res/mipmap/` | beelden, app-icoon |
| `build.gradle.kts`, `libs.versions.toml` | SDK-versies en afhankelijkheden |

**Scheiding:** XML zegt hoe het eruitziet, Kotlin zegt wat er gebeurt. `R.layout.x` en `R.id.y` zijn getallen die de build maakt om ernaar te verwijzen.

```kotlin
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        findViewById<Button>(R.id.knop).setOnClickListener {
            Toast.makeText(this, "Dag!", Toast.LENGTH_SHORT).show()
        }
    }
}
```

**Uitleg**

- **Het scherm laden:** `setContentView` maakt van `activity_main.xml` echte views. Pas daarna bestaan ze.
- **De knop zoeken:** `findViewById<Button>(R.id.knop)` geeft de view met id `knop`.
- **Reageren:** `setOnClickListener` bewaart het blok; het loopt pas wanneer iemand tikt.
- **Melden:** `Toast.makeText(...).show()` toont een korte boodschap. Zonder `show()` zie je niets.

Teksten in `strings.xml` kan je vertalen: `values-fr/strings.xml` met dezelfde sleutels.

### Manifest

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <application android:icon="@mipmap/ic_launcher" android:label="@string/app_name">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

**Uitleg**

- **Toestemming:** `uses-permission` zegt vooraf dat de app op het internet wil.
- **De app zelf:** `application` geeft icoon en naam, en bevat alle componenten.
- **Het startscherm:** de `intent-filter` met `MAIN` en `LAUNCHER` maakt `.MainActivity` de ingang met een icoon.

`MAIN` = ingang van de app, `LAUNCHER` = icoon in de launcher. `exported` = mag van buiten je app gestart worden.

### Van code tot toestel

```mermaid
flowchart LR
    K["Kotlin/Java"]:::app --> B["Java-bytecode"]:::app --> D["DEX-bytecode"]:::let --> A["APK<br/>+ res + manifest<br/>+ handtekening"]:::ok --> R["ART op toestel<br/>maakt machinecode"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

- **Gradle** voert dit uit.
- DEX is voor elke processor gelijk; de machinecode maakt ART op het toestel.
- **Ondertekenen:** enkel dezelfde sleutel kan de app updaten.
- **AAB** (app bundle) is wat je vandaag naar de store uploadt; de store maakt er APK's van.

### SDK-versies

| Instelling | Vraag |
|---|---|
| `minSdk` | op welk oudste toestel installeerbaar? |
| `targetSdk` | voor welke versie getest en aangepast? |
| `compileSdk` | welke API's mag ik schrijven? |

```kotlin
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) { /* Android 13+ */ }
```

**Uitleg**

- **Eerst vragen, dan gebruiken:** `SDK_INT` is de versie van dit toestel. De code binnen de `if` wordt op oudere toestellen overgeslagen, zodat de app daar niet crasht.

**AndroidX:** bibliotheken die met de app meegaan in plaats van met het OS. Nieuwe functies werken zo op oude toestellen.

### Logging

| Methode | Niveau |
|---|---|
| `Log.v` | verbose |
| `Log.d` | debug |
| `Log.i` | info |
| `Log.w` | warning |
| `Log.e` | error |

`Log.d("MainActivity", "score = $score")`, bekijken in **Logcat**. Bij een crash: zoek `FATAL EXCEPTION` en de eerste regel met jouw pakketnaam.

### Typische fouten

- `findViewById` voor `setContentView`: de view bestaat nog niet.
- `show()` vergeten bij een Toast.
- Activity niet in het manifest: crash bij het openen.

## Hoofdstuk 2: Kotlin

> **In gewone woorden:** Kotlin is Java met minder typwerk en met een vangnet: de compiler weigert code waarin iets leeg zou kunnen zijn zonder dat jij daar rekening mee houdt.

Draait op dezelfde bytecode als Java, is korter en veiliger (null safety). Java-bibliotheken blijven bruikbaar.

### Variabelen

```kotlin
val vast = 1                 // een keer toewijzen
var teller: Int = 0          // mag veranderen
const val MAX = 10           // constante, bekend bij het compileren
val tekst = "Dag $naam, ${naam.length} letters"
```

**Uitleg**

- **Vast of veranderlijk:** `val` krijg je maar een keer, `var` mag later anders. Kies `val` tenzij het echt moet veranderen.
- **Constante:** `const val` is al bekend voor de app draait.
- **Template:** `$naam` en `${...}` zetten een waarde midden in een tekst.

- **Type inference:** het type wordt afgeleid.
- `val` legt de verwijzing vast, niet de inhoud: aan een `val`-`mutableList` kan je toevoegen.
- Types: `Int`, `Long`, `Float`, `Double`, `Boolean`, `Char`, `String`. Omzetten: `"5".toInt()`, `"x".toIntOrNull()`.

### Functies

```kotlin
fun som(a: Int, b: Int = 0): Int = a + b     // expressiefunctie, standaardwaarde
som(3)
som(a = 1, b = 2)                            // benoemde argumenten
```

**Uitleg**

- **Korte vorm:** na `=` staat meteen de uitkomst, zonder accolades of `return`.
- **Standaardwaarde:** omdat `b` al 0 is, mag je `som(3)` schrijven.
- **Benoemd:** met `a = 1, b = 2` zie je bij de oproep wat elk getal betekent.

Geen resultaat = type `Unit`.

### Controlestructuren

```kotlin
val max = if (a > b) a else b                // if geeft een waarde
val oordeel = when {
    punten >= 16 -> "goed"
    punten >= 10 -> "geslaagd"
    else -> "niet geslaagd"
}
when (x) {
    1, 2 -> "laag"
    in 3..9 -> "midden"
    is Int -> "getal"
    else -> "?"
}
while (i < 10) i++
```

**Uitleg**

- **Uitkomst bewaren:** `if` en `when` geven een waarde terug, dus je kan ze meteen aan een `val` toewijzen.
- **Volgorde telt:** `when` stopt bij de eerste tak die klopt.
- **Type testen:** na `is Int` mag je `x` in die tak als getal gebruiken.

| Lus | Waarden |
|---|---|
| `for (i in 0..3)` | 0 1 2 3 |
| `for (i in 0 until 3)` | 0 1 2 |
| `for (i in 0..10 step 5)` | 0 5 10 |
| `for (i in 3 downTo 1)` | 3 2 1 |

### Klassen

```kotlin
open class Persoon(val naam: String, var leeftijd: Int) {
    init { require(leeftijd >= 0) }
    constructor(naam: String) : this(naam, 0)      // secundair, roept primair aan
    open fun rol() = "persoon"
}

class Student(naam: String, leeftijd: Int) : Persoon(naam, leeftijd) {
    override fun rol() = "student"
}
```

**Uitleg**

- **Ouder:** `open class Persoon` mag je uitbreiden; `init` controleert de leeftijd bij elk nieuw object.
- **Tweede weg:** de secundaire `constructor` roept de primaire aan met leeftijd 0.
- **Kind:** `Student` geeft zijn waarden door aan `Persoon` en vervangt `rol()` met `override`.

- Geen `new`.
- Klassen en methodes zijn standaard **final**: `open` om te erven of te overschrijven.
- `val`/`var` in de primaire constructor maakt er eigenschappen van.
- Zichtbaarheid: `public` (standaard), `private`, `protected`, `internal` (zelfde module).

```kotlin
interface Betaalt {
    fun betaal(bedrag: Int)
    fun bewijs() = "ok"              // standaarduitvoering
}
class Lid(naam: String) : Persoon(naam), Betaalt {
    override fun betaal(bedrag: Int) { }
}
```

**Uitleg**

- **Afspraak:** `Betaalt` zegt wat een klasse moet kunnen, niet hoe.
- **Invullen:** `Lid` erft de gegevens van `Persoon` en belooft met `override fun betaal` de afspraak na te komen.

Een klasse erft van **een** klasse, maar implementeert **meerdere** interfaces.

```mermaid
classDiagram
    class Persoon {
      <<open>>
      +rol() String
    }
    class Betaalt {
      <<interface>>
      +betaal(bedrag)
    }
    Persoon <|-- Lid
    Betaalt <|.. Lid
```

### Data class en object

```kotlin
data class Punt(val x: Int, val y: Int)
val (x, y) = Punt(1, 2)              // destructuring
val q = Punt(1, 2).copy(y = 5)

object Instellingen { var geluid = true }     // singleton
```

**Uitleg**

- **Gegevensklasse:** `Punt` krijgt vanzelf vergelijken, afdrukken en kopieren.
- **Uitpakken:** `val (x, y)` haalt beide velden er in een keer uit.
- **Kopie:** `copy(y = 5)` maakt een nieuw punt; het oude blijft zoals het was.
- **Een exemplaar:** van `object Instellingen` bestaat er precies een, voor de hele app.

Data class geeft `equals`, `hashCode`, `toString`, `copy`, `componentN`. `==` vergelijkt inhoud, `===` identiteit.

### Collecties

| | Volgorde | Dubbels | Aanpasbaar maken |
|---|---|---|---|
| `listOf` | ja | ja | `mutableListOf`, `ArrayList` |
| `setOf` | nee | nee | `mutableSetOf` |
| `mapOf("a" to 1)` | op sleutel | sleutels uniek | `mutableMapOf`, `HashMap` |

```kotlin
val scores = mutableMapOf("An" to 14)
scores["Bo"] = 9
for ((naam, punten) in scores) println("$naam $punten")
```

**Uitleg**

- **Toevoegen:** `scores["Bo"] = 9` maakt de sleutel aan of overschrijft haar.
- **Overlopen:** `(naam, punten)` pakt elk paar meteen uit.

### Lambda's

`{ parameters -> inhoud }`, de laatste regel is het resultaat.

```kotlin
namen.maxByOrNull({ n: String -> n.length })   // volledig
namen.maxByOrNull { it.length }                // korst: buiten haakjes, it
```

**Uitleg**

- **Zelfde vraag, korter:** beide regels zoeken de langste naam. Heeft een lambda een parameter, dan heet die vanzelf `it`, en als laatste argument mag ze buiten de haakjes.

| Functie | Doet |
|---|---|
| `filter` | houdt wat voldoet |
| `map` | vormt elk element om |
| `sum`, `count`, `maxByOrNull` | een uitkomst |
| `any`, `all` | minstens een, allemaal |
| `sortedBy`, `groupBy`, `first` | sorteren, groeperen, eerste |

```kotlin
listOf(8, 14, 17).filter { it >= 10 }.map { it * 5 }.sum()   // 155
knop.setOnClickListener { opslaan() }      // lambda voor een Java-interface met een methode
```

**Uitleg**

- **Van links naar rechts:** `filter` houdt 14 en 17 over, `map` maakt er 70 en 85 van, `sum` geeft 155.
- **Zonder haakjes:** de lambda achter `setOnClickListener` is wat er bij een tik gebeurt.

### Null safety

```mermaid
flowchart LR
    A["String<br/>nooit null"]:::ok
    B["String?<br/>misschien null"]:::let -->|"?.  ?:  let  if"| A
    B -->|"!!"| C["NPE als toch null"]:::fout
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Vorm | Betekenis |
|---|---|
| `s?.length` | null als `s` null is |
| `s?.length ?: 0` | anders 0 (elvis) |
| `s?.let { gebruik(it) }` | enkel als niet null |
| `if (s != null) s.length` | smart cast |
| `s!!.length` | dwingen, kan crashen |
| `lateinit var x: T` | later invullen (hoofdstuk 4) |

```kotlin
val stad = gebruiker?.adres?.stad ?: "onbekend"
```

**Uitleg**

- **Veilig doorlopen:** elk `?.` stopt zodra iets `null` is.
- **Terugvallen:** `?:` levert dan `"onbekend"`, zodat `stad` nooit leeg is.

### Typische fouten

- `val` willen wijzigen, of `listOf` willen aanvullen.
- `when`-takken in de verkeerde volgorde: de eerste die klopt wint.
- `until` en `..` verwarren.
- `open` vergeten bij overerving.

## Hoofdstuk 3: Activity en Intent

> **In gewone woorden:** Een activity is een scherm, een intent is een briefje aan Android met de vraag 'doe dit'. Het systeem leest het briefje en zet het juiste scherm bovenop de stapel.

### Activity

Een component met een scherm. Jij maakt ze nooit zelf aan, het systeem doet dat.

**Toevoegen:** klasse, layout, regel `<activity android:name=".B" />` in het manifest.

```kotlin
class B : AppCompatActivity() {
    private lateinit var binding: ActivityBBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityBBinding.inflate(layoutInflater)
        setContentView(binding.root)
    }
}
```

**Uitleg**

- **Later vullen:** `lateinit` omdat de binding pas in `onCreate` bestaat.
- **Opbouwen:** `inflate` maakt van de XML objecten.
- **Tonen:** `binding.root` is de buitenste view van het scherm.

**View binding:** `android { buildFeatures { viewBinding = true } }`. Geeft per view met id een eigenschap: korter en typeveiliger dan `findViewById`. (`kotlin-android-extensions` uit het boek is verouderd.)

### Toast, menu, afsluiten

```kotlin
Toast.makeText(this, "Opgeslagen", Toast.LENGTH_SHORT).show()

override fun onCreateOptionsMenu(menu: Menu): Boolean {
    menuInflater.inflate(R.menu.main, menu)
    return true
}
override fun onOptionsItemSelected(item: MenuItem): Boolean {
    when (item.itemId) { R.id.toevoegen -> voegToe() }
    return true
}
finish()                       // sluit de activity
```

**Uitleg**

- **Melden:** de Toast verdwijnt vanzelf.
- **Menu tonen:** `inflate(R.menu.main, ...)` laadt de items; `true` betekent "toon het".
- **Kiezen:** `item.itemId` zegt op welk item getikt is.
- **Sluiten:** `finish()` doet hetzelfde als de terugknop.

### Intent

Een boodschap die een component start.

| | Expliciet | Impliciet |
|---|---|---|
| Je noemt | de klasse | een actie (en data, categorie) |
| Voorbeeld | `Intent(this, B::class.java)` | `Intent(Intent.ACTION_DIAL, Uri.parse("tel:050"))` |
| Wie kiest | jij | het systeem, via intent filters |
| Gebruik | binnen je app | andere apps |

```kotlin
startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.vives.be")))
```

**Uitleg**

- **Impliciet:** je zegt "bekijk dit adres" (`ACTION_VIEW`), niet welke app. Android zoekt er een, meestal de browser.

Eigen scherm vindbaar maken:

```xml
<activity android:name=".B" android:exported="true">
    <intent-filter>
        <action android:name="be.vives.demo.START" />
        <category android:name="android.intent.category.DEFAULT" />
    </intent-filter>
</activity>
```

**Uitleg**

- **Vindbaar maken:** de `action` is de naam waarmee anderen dit scherm vragen.
- **Verplicht erbij:** zonder `DEFAULT` vindt `startActivity` het niet.
- **Openzetten:** `exported="true"` laat andere apps het starten.

`DEFAULT` is verplicht voor impliciete intents. Geen passende app = `ActivityNotFoundException`.

### Data doorgeven

```kotlin
intent.putExtra("naam", "An")                       // heen
val naam = intent.getStringExtra("naam")            // String?
val n = intent.getIntExtra("leeftijd", 0)           // standaardwaarde
```

**Uitleg**

- **Inpakken:** `putExtra` bewaart een waarde onder een sleutel in de intent.
- **Uitpakken:** dezelfde sleutel gebruiken. Ontbreekt ze, dan krijg je `null` of de standaardwaarde (0).

#### Resultaat terugkrijgen

```mermaid
sequenceDiagram
    participant A
    participant B
    A->>B: launcher.launch(intent)
    B->>B: setResult(RESULT_OK, data)
    B->>B: finish()
    B-->>A: callback(resultCode, data)
```

```kotlin
private val vraag = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
    if (it.resultCode == RESULT_OK) toon(it.data?.getStringExtra("naam"))
}
vraag.launch(Intent(this, B::class.java))
// in B
setResult(RESULT_OK, Intent().putExtra("naam", invoer))
finish()
```

**Uitleg**

- **Vooraf aanmelden:** `vraag` zegt wat er moet gebeuren als er een antwoord komt.
- **Vertrekken:** `launch` opent B.
- **Antwoorden:** B steekt het resultaat in een intent met `setResult` en sluit met `finish()`.
- **Controleren:** enkel bij `RESULT_OK` is er iets om te gebruiken.

`startActivityForResult` is verouderd.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="intent-resultaat" />

### Back stack

LIFO-stapel van activities in een **task**. Starten = push, terug of `finish()` = pop.

### Lifecycle

```mermaid
flowchart TB
    S((start)) --> C[onCreate]:::app --> ST[onStart]:::app --> R[onResume]:::app --> RUN([Running]):::ok
    RUN -->|iets komt ervoor| P[onPause]:::let
    P -->|terug vooraan| R
    P -->|onzichtbaar| SP[onStop]:::let
    SP -->|terug| RS[onRestart]:::app --> ST
    SP -->|finish of draaien| D[onDestroy]:::fout
    SP -.->|proces gestopt, later terug| C
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Toestand | Zichtbaar | Focus |
|---|---|---|
| running | ja | ja |
| paused | deels | nee |
| stopped | nee | nee |
| destroyed | weg | |

| Levensduur | Van tot | Doe hier |
|---|---|---|
| volledig | `onCreate` tot `onDestroy` | layout, objecten |
| zichtbaar | `onStart` tot `onStop` | wat enkel nodig is als je het ziet |
| voorgrond | `onResume` tot `onPause` | camera, sensoren |

**A start B:** A.onPause, B.onCreate, B.onStart, B.onResume, A.onStop.
**Terug:** B.onPause, A.onRestart, A.onStart, A.onResume, B.onStop, B.onDestroy.
Is B een dialoog, dan geen A.onStop.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="activity-lifecycle" />

### Draaien en bewaren

Bij een configuratiewijziging wordt de activity **vernietigd en opnieuw gemaakt**.

```kotlin
override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    outState.putInt("score", score)
}
// in onCreate
score = savedInstanceState?.getInt("score") ?: 0
```

**Uitleg**

- **Opbergen:** `onSaveInstanceState` stopt de score in een `Bundle` voor de activity verdwijnt.
- **Terughalen:** bij de eerste start is `savedInstanceState` null, vandaar `?.` en `?: 0`.

Alternatief: ViewModel (overleeft draaien, niet het stoppen van het proces).

### Launch modes

| Mode | Gedrag |
|---|---|
| `standard` | altijd een nieuwe instantie |
| `singleTop` | hergebruik als ze bovenaan staat (`onNewIntent`) |
| `singleTask` | hergebruik in de task en verwijder wat erboven ligt |
| `singleInstance` | alleen in een eigen task |

### Standaardfuncties en companion object

| | In het blok | Geeft terug |
|---|---|---|
| `with(obj) { }` | `this` | laatste regel |
| `obj.run { }` | `this` | laatste regel |
| `obj.apply { }` | `this` | het object |

```kotlin
class B : AppCompatActivity() {
    companion object {                       // "statisch" in Kotlin
        fun start(context: Context, naam: String) {
            context.startActivity(Intent(context, B::class.java).apply { putExtra("naam", naam) })
        }
    }
}
```

**Uitleg**

- **Bij de klasse:** wat in `companion object` staat, roep je aan als `B.start(this, "An")`.
- **Duidelijk contract:** de parameters tonen welke gegevens het scherm nodig heeft, en `apply` vult de intent en geeft hem terug.

### Typische fouten

- Activity niet in het manifest.
- Verschillende sleutel bij `putExtra` en `getExtra`.
- `DEFAULT` vergeten in de intent filter.
- Geen `super` in een lifecycle-methode.

## Hoofdstuk 4: UI

> **In gewone woorden:** Een scherm is een boom van rechthoeken: layouts bepalen waar iets komt, widgets zijn wat je ziet. Een lange lijst werkt als een draaimolen: een beperkt aantal rijen wordt telkens opnieuw gevuld.

### Views en ViewGroups

Alles op het scherm is een **View**. Een **ViewGroup** (layout) bevat views. Samen een boom.

```mermaid
flowchart TB
    R["LinearLayout"]:::app --> T["TextView"]:::ok
    R --> E["EditText"]:::ok
    R --> H["LinearLayout"]:::app --> B["Button"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
```

### Widgets

| Widget | Belangrijk |
|---|---|
| `TextView` | `text`, `textSize`, `textColor`, `gravity` |
| `Button` | `setOnClickListener` |
| `EditText` | `hint`, `inputType`, `text.toString()` |
| `ImageView` | `src`, `setImageResource` |
| `ProgressBar` | `visibility`, `progress` |
| `AlertDialog` | bevestiging |

```kotlin
AlertDialog.Builder(this)
    .setTitle("Verwijderen?")
    .setMessage("Zeker?")
    .setCancelable(false)
    .setPositiveButton("Ja") { _, _ -> verwijder() }
    .setNegativeButton("Nee", null)
    .show()
```

**Uitleg**

- **Vraag stellen:** titel en boodschap zeggen wat er gaat gebeuren.
- **Niet wegtikken:** `setCancelable(false)` dwingt een keuze.
- **Antwoorden:** de positieve knop voert `verwijder()` uit, de negatieve doet niets (`null`).

### Maten en zichtbaarheid

| Waarde | Betekenis |
|---|---|
| `match_parent` | zo groot als de ouder |
| `wrap_content` | zo groot als de inhoud |
| `dp` | schaalt met de schermdichtheid: `px = dp x dpi / 160` |
| `sp` | zoals dp, volgt ook de tekstgrootte van de gebruiker |

| `visibility` | Zichtbaar | Neemt plaats |
|---|---|---|
| `visible` | ja | ja |
| `invisible` | nee | ja |
| `gone` | nee | nee |

`gravity` = inhoud binnen de view; `layout_gravity` = de view binnen de ouder.

### Layouts

| Layout | Plaatsing | Kenmerk |
|---|---|---|
| `LinearLayout` | na elkaar | `orientation`, `layout_weight` |
| `RelativeLayout` | ten opzichte van ouder of views | `layout_below`, `layout_alignParentEnd` |
| `FrameLayout` | op elkaar, linksboven | container voor fragments |
| `ConstraintLayout` | met constraints | vlakke boom, flexibel |

```xml
<!-- gewichten 3 en 1: 3/4 en 1/4 van de vrije breedte -->
<EditText android:layout_width="0dp" android:layout_weight="3" ... />
<Button   android:layout_width="0dp" android:layout_weight="1" ... />

<!-- horizontaal centreren in ConstraintLayout -->
<Button app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintTop_toBottomOf="@id/titel" ... />
```

**Uitleg**

- **Verdelen:** met breedte `0dp` krijgt elk veld zijn deel volgens `layout_weight`.
- **Centreren:** start en end allebei aan `parent` trekken de knop even hard naar twee kanten.
- **Hangen:** `Top_toBottomOf="@id/titel"` zet de knop onder de titel.

Een ConstraintLayout-view heeft minstens een horizontale en een verticale constraint nodig.

### Hergebruik

- `<include layout="@layout/titelbalk" />` hergebruikt enkel het uiterlijk.
- **Eigen widget** (klasse die van een layout erft) hergebruikt uiterlijk **en** gedrag.
- **9-patch** (`.9.png`): duidt aan welke stroken uitrekken.

### ListView

```mermaid
flowchart LR
    D["Data"]:::ok --> A["Adapter"]:::let --> L["ListView"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

```kotlin
lijst.adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, namen)
lijst.setOnItemClickListener { _, _, positie, _ -> kies(namen[positie]) }
```

**Uitleg**

- **Koppelen:** de `ArrayAdapter` maakt van elke naam een rij met een standaardlayout.
- **Klikken:** de listener geeft de positie van de aangetikte rij.

Eigen rij: overschrijf `getView`. Hergebruik `convertView` en bewaar views in een **ViewHolder** (`view.tag`).

### RecyclerView

```kotlin
class Adapter(private val data: List<String>) : RecyclerView.Adapter<Adapter.VH>() {
    class VH(val binding: ItemBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        holder.binding.naam.text = data[position]
    }

    override fun getItemCount() = data.size
}

lijst.layoutManager = LinearLayoutManager(this)
lijst.adapter = Adapter(namen)
```

**Uitleg**

- **Houder:** `VH` onthoudt de views van een rij, zodat je ze niet telkens opnieuw zoekt.
- **Maken:** `onCreateViewHolder` bouwt een lege rij uit `ItemBinding`.
- **Vullen:** `onBindViewHolder` zet de tekst van item `position` erin, ook bij hergebruik.
- **Tellen:** `getItemCount` zegt hoe lang de lijst is.
- **Aansluiten:** zonder `layoutManager` weet de lijst niet waar de rijen komen.

| Methode | Wanneer |
|---|---|
| `getItemCount` | hoeveel items |
| `onCreateViewHolder` | een nieuwe rij nodig (weinig keer) |
| `onBindViewHolder` | rij vullen (telkens bij scrollen) |

| LayoutManager | Schikking |
|---|---|
| `LinearLayoutManager` | lijst, ook horizontaal |
| `GridLayoutManager` | raster |
| `StaggeredGridLayoutManager` | waterval |

- Klikken: listener zelf zetten; positie via `holder.bindingAdapterPosition`.
- Na wijzigen: `notifyItemInserted`, `notifyItemRemoved`, `notifyItemChanged`, `notifyDataSetChanged`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="recyclerview" />

#### ListView tegenover RecyclerView

| | ListView | RecyclerView |
|---|---|---|
| ViewHolder | optioneel | verplicht |
| Richting | verticaal | verticaal, horizontaal, raster |
| Item-animaties | zelf | ingebouwd |
| Klikken | `setOnItemClickListener` | zelf |

### lateinit

`private lateinit var adapter: Adapter`: vul later in, zonder nullable type. Te vroeg lezen = `UninitializedPropertyAccessException`. Controle: `::adapter.isInitialized`. Niet bij `val` of basistypes.

### Typische fouten

- `layoutManager` vergeten: lege lijst.
- In `onBindViewHolder` maar een van beide toestanden zetten.
- `notify` vergeten na wijzigen.
- Vaste px-maten.

## Hoofdstuk 5: Fragment

> **In gewone woorden:** Een fragment is een stuk scherm dat je als een legoblok op verschillende plaatsen kan zetten. Het leeft altijd in een activity, en zijn beeld kan verdwijnen terwijl het blok zelf blijft bestaan.

Een herbruikbaar stuk UI met eigen layout, logica en lifecycle, **altijd binnen een activity**. Vooral om op tablets meer naast elkaar te tonen.

```mermaid
flowchart LR
    subgraph T["Telefoon"]
      a["lijst"]:::app -->|tik| b["detail"]:::ok
    end
    subgraph P["Tablet"]
      c["lijst"]:::app --- d["detail"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
```

### Een fragment

```kotlin
class DetailFragment : Fragment() {
    private var _binding: FragmentDetailBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentDetailBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, state: Bundle?) { /* listeners */ }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
```

**Uitleg**

- **Twee variabelen:** `_binding` mag leeg zijn, `binding` is de handige niet-lege toegang.
- **Beeld maken:** `onCreateView` geeft de view terug; `false` omdat het systeem ze zelf in de container hangt.
- **Gedrag:** in `onViewCreated` bestaan de views en zet je listeners.
- **Opruimen:** `onDestroyView` laat het beeld los.

### Toevoegen

**Statisch** (ligt vast):

```xml
<androidx.fragment.app.FragmentContainerView
    android:id="@+id/links"
    android:name="be.vives.demo.LijstFragment"
    android:layout_width="match_parent"
    android:layout_height="match_parent" />
```

**Uitleg**

- **Vaste plaats:** `android:name` zegt welk fragment in deze container komt. Android maakt het zelf aan.

**Dynamisch** (kan wisselen):

```kotlin
supportFragmentManager.beginTransaction()
    .replace(R.id.container, DetailFragment())
    .addToBackStack(null)
    .commit()
```

**Uitleg**

- **Beginnen:** `beginTransaction` verzamelt wijzigingen.
- **Wisselen:** `replace` zet `DetailFragment` in `R.id.container`.
- **Onthouden:** `addToBackStack` zorgt dat de terugknop dit ongedaan maakt.
- **Uitvoeren:** zonder `commit()` gebeurt er niets.

| Bewerking | Effect |
|---|---|
| `add` | erbij |
| `replace` | huidige weg, nieuwe erin |
| `remove` | weg |
| `addToBackStack` | terugknop draait de transactie om |

### Lifecycle

| Activity | Fragment (extra in vet) |
|---|---|
| `onCreate` | **`onAttach`**, `onCreate`, **`onCreateView`**, **`onViewCreated`** |
| `onStart` | `onStart` |
| `onResume` | `onResume` |
| `onPause` | `onPause` |
| `onStop` | `onStop` |
| `onDestroy` | **`onDestroyView`**, `onDestroy`, **`onDetach`** |

```mermaid
stateDiagram-v2
    [*] --> Gekoppeld : onAttach, onCreate
    Gekoppeld --> MetView : onCreateView
    MetView --> Actief : onStart, onResume
    Actief --> MetView : onPause, onStop
    MetView --> Gekoppeld : onDestroyView
    Gekoppeld --> [*] : onDestroy, onDetach
```

- Met `addToBackStack`: de **view** verdwijnt, het **object** blijft. Daarom `_binding = null`.
- `onActivityCreated` is verouderd; gebruik `onViewCreated`.
- Toestanden: running, paused, stopped, destroyed, zoals bij een activity en afhankelijk van die activity.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="fragment-lifecycle" />

### Communicatie

| Van | Naar | Hoe |
|---|---|---|
| activity | fragment | `supportFragmentManager.findFragmentById(R.id.x) as DetailFragment` |
| fragment | activity | `requireActivity()` of een interface |
| fragment | fragment | gedeeld ViewModel: `by activityViewModels()` |

```kotlin
val f = DetailFragment().apply { arguments = bundleOf("id" to 3) }   // gegevens meegeven
val id = arguments?.getInt("id")
viewModel.gekozen.observe(viewLifecycleOwner) { toon(it) }
```

**Uitleg**

- **Meegeven:** `arguments` is een Bundle die Android bewaart als het het fragment opnieuw maakt.
- **Meeluisteren:** `observe(viewLifecycleOwner)` stopt vanzelf als het beeld weg is.

Geen constructorparameters: het systeem maakt fragments opnieuw met een lege constructor.

### Layouts per scherm

| Map | Wanneer |
|---|---|
| `layout/` | standaard |
| `layout-sw600dp/` | kortste zijde minstens 600 dp (tablet) |
| `layout-land/` | liggend |
| `values-night/`, `values-fr/` | donker, Frans |

Zelfde bestandsnaam in elke map; Android kiest. In code: `findViewById<View>(R.id.detail) != null` zegt of je in de tabletlayout zit.

### Extension functions

```kotlin
fun String.aantalLetters(): Int = count { it.isLetter() }
"Mobile 2026".aantalLetters()     // 6
```

**Uitleg**

- **Erbij plakken:** `String.` voor de naam betekent dat elke tekst deze functie krijgt.
- **Tellen:** `count { it.isLetter() }` telt alleen de letters, dus cijfers en spaties niet.

Voegt een functie toe aan een bestaande klasse zonder ze te wijzigen. `this` is het object; geen toegang tot private leden.

### Operator overloading

```kotlin
class Geld(val waarde: Int) {
    operator fun plus(ander: Geld) = Geld(waarde + ander.waarde)
    operator fun plus(bedrag: Int) = Geld(waarde + bedrag)
}
operator fun String.times(n: Int) = repeat(n)
```

**Uitleg**

- **Plus zelf kiezen:** `operator fun plus` laat `Geld(5) + Geld(10)` werken.
- **Twee varianten:** een voor geld en een voor een gewoon getal; Kotlin kiest op het type.
- **Herhalen:** `"ha" * 3` geeft `hahaha`.

| Operator | Functie |
|---|---|
| `+ - * / %` | `plus`, `minus`, `times`, `div`, `rem` |
| `++ --` | `inc`, `dec` |
| `== > <` | `equals`, `compareTo` |
| `a[i]`, `a in b` | `get`, `contains` |

### Typische fouten

- `addToBackStack` vergeten: terugknop sluit de app.
- `commit()` vergeten.
- `inflate(..., container, true)` in `onCreateView`: crash.

## Hoofdstuk 6: Broadcasts

> **In gewone woorden:** Een broadcast is de omroepinstallatie van het toestel: er wordt iets afgeroepen, en alleen wie meeluistert reageert. De zender weet niet wie dat is.

Android stuurt berichten (intents) over gebeurtenissen; apps abonneren zich met een **BroadcastReceiver** (publish/subscribe).

```mermaid
flowchart LR
    Z["Zender"]:::app --> S["Broadcast-systeem"]:::sleutel
    S --> R1["receiver 1"]:::ok
    S --> R2["receiver 2"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Systeembroadcasts: `ACTION_TIME_TICK`, `ACTION_BATTERY_LOW`, `ACTION_AIRPLANE_MODE_CHANGED`, `ACTION_BOOT_COMPLETED`.

### Normaal of geordend

| | Normaal | Geordend |
|---|---|---|
| Sturen | `sendBroadcast` | `sendOrderedBroadcast(intent, null)` |
| Aflevering | asynchroon, tegelijk | een na een |
| Volgorde | onbepaald | `android:priority`, hoger eerst |
| Tegenhouden | nee | `abortBroadcast()` |

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="broadcast" />

### Receiver

```kotlin
class MijnReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Toast.makeText(context, intent.action, Toast.LENGTH_SHORT).show()
    }
}
```

**Uitleg**

- **Reageren:** `onReceive` loopt als er een passend bericht binnenkomt.
- **Wat was het:** `intent.action` zegt welke gebeurtenis het is.

`onReceive` draait op de **main thread** en moet kort zijn: geen lang werk, geen threads.

### Dynamisch registreren

```kotlin
private val receiver = MijnReceiver()

override fun onStart() {
    super.onStart()
    registerReceiver(receiver, IntentFilter(Intent.ACTION_TIME_TICK))
}
override fun onStop() {
    super.onStop()
    unregisterReceiver(receiver)      // anders geheugenlek
}
```

**Uitleg**

- **Aanmelden:** in `onStart` met een `IntentFilter` die zegt wat je wil horen.
- **Afmelden:** in `onStop`, het spiegelbeeld van aanmelden.

### Statisch registreren

```xml
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<receiver android:name=".BootReceiver" android:exported="false">
    <intent-filter>
        <action android:name="android.intent.action.BOOT_COMPLETED" />
    </intent-filter>
</receiver>
```

**Uitleg**

- **Toestemming:** zonder deze permissie krijg je het opstartsignaal niet.
- **Inschrijven:** het manifest koppelt `BootReceiver` aan `BOOT_COMPLETED`, ook als je app niet draait.

| | Dynamisch | Statisch |
|---|---|---|
| Waar | code | manifest |
| App moet draaien | ja | nee |
| Impliciete broadcasts | alle | sinds Android 8 enkel uitzonderingen |

Waarom beperkt: anders worden bij elke gebeurtenis alle apps wakker (batterij, misbruik).

### Zelf sturen

```kotlin
val intent = Intent("be.vives.demo.NIEUW").apply {
    setPackage(packageName)          // gericht: enkel mijn app
    putExtra("tekst", "Hallo")
}
sendBroadcast(intent)
```

**Uitleg**

- **Eigen bericht:** de action is een zelfgekozen, unieke naam.
- **Gericht:** `setPackage` zorgt dat alleen jouw app het ontvangt.
- **Versturen:** `putExtra` geeft gegevens mee, `sendBroadcast` verzendt.

Vanaf Android 14 bij dynamisch registreren van eigen broadcasts: `ContextCompat.registerReceiver(..., ContextCompat.RECEIVER_NOT_EXPORTED)`.

### Overal uitloggen (voorbeeld uit het boek)

```mermaid
flowchart LR
    B["FORCE_OFFLINE"]:::app --> R["receiver in BaseActivity"]:::ok --> D["dialoog, niet wegklikbaar"]:::let --> F["alle activities sluiten"]:::fout --> L["LoginActivity"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

- `BaseActivity` registreert in `onResume`, meldt af in `onPause`: enkel het zichtbare scherm reageert.
- Alle activities erven van `BaseActivity`.

### Higher-order functions

Een functie die een functie als parameter krijgt of teruggeeft. Functietype: `(Int, Int) -> Int`.

```kotlin
fun bereken(a: Int, b: Int, op: (Int, Int) -> Int) = op(a, b)
fun plus(a: Int, b: Int) = a + b

bereken(100, 80, ::plus)             // referentie
bereken(100, 80) { x, y -> x - y }   // lambda
```

**Uitleg**

- **Functie als parameter:** `op: (Int, Int) -> Int` is "iets dat twee getallen neemt en er een geeft".
- **Bestaande functie:** `::plus` geeft ze door zonder ze uit te voeren.
- **Ter plekke:** de lambda doet hetzelfde voor aftrekken.

Functietype met ontvanger: `StringBuilder.() -> Unit` (binnen de lambda is `this` de StringBuilder), zo werkt `apply`.

```kotlin
inline fun meet(blok: () -> Unit) { blok() }
```

**Uitleg**

- **Inplakken:** door `inline` komt de inhoud van `blok` rechtstreeks op de plaats van de oproep te staan, zonder extra object in het geheugen.

`inline` kopieert de code naar de oproepplaats: geen extra lambda-object.

Niet te kennen: 6.5.3 en 6.6.

### Typische fouten

- Niet afmelden.
- Zwaar werk in `onReceive`.
- Statische receiver voor een impliciete broadcast die niet meer mag.

## Hoofdstuk 7: Data persistentie

> **In gewone woorden:** Alles in een variabele is weg als de app stopt. Bewaren kan op drie manieren: een kladblad (bestand), een lijstje met etiketten (SharedPreferences) of een archiefkast met tabellen (SQLite).

Werkgeheugen is tijdelijk; **persistentie** bewaart data op het toestel. Alles in de privemap `/data/data/<pakket>/` verdwijnt bij het verwijderen van de app.

| | Bestand | SharedPreferences | SQLite |
|---|---|---|---|
| Voor | tekst, bytes | losse instellingen | veel gestructureerde records |
| Vorm | vrij | sleutel en waarde (XML) | tabellen |
| Map | `files/` | `shared_prefs/` | `databases/` |
| Zoeken | zelf | op sleutel | SQL |

```mermaid
flowchart TB
    Q{"Wat bewaar je?"} -->|instellingen| P["SharedPreferences"]:::let
    Q -->|vrije tekst| F["Bestand"]:::app
    Q -->|records, zoeken| D["SQLite of Room"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

### Bestanden

```kotlin
openFileOutput("notitie", Context.MODE_PRIVATE).bufferedWriter().use { it.write(tekst) }
val tekst = openFileInput("notitie").bufferedReader().use { it.readText() }
```

**Uitleg**

- **Schrijven:** `openFileOutput` opent een bestand in de privemap; `MODE_PRIVATE` overschrijft.
- **Lezen:** `readText` geeft alles als een tekst.
- **Sluiten:** `use` doet dat automatisch, ook bij een fout.

| Modus | Bestaand bestand |
|---|---|
| `MODE_PRIVATE` | overschrijven |
| `MODE_APPEND` | achteraan toevoegen |

- `use` sluit de stream, ook bij een fout.
- Lezen van een niet-bestaand bestand: `FileNotFoundException`.

### SharedPreferences

```kotlin
val prefs = getSharedPreferences("instellingen", Context.MODE_PRIVATE)
prefs.edit().putString("naam", "An").putInt("score", 7).apply()
val naam = prefs.getString("naam", "")
val score = prefs.getInt("score", 0)
prefs.edit().remove("naam").apply()
prefs.edit().clear().apply()
```

**Uitleg**

- **Openen:** `"instellingen"` is de naam van het XML-bestand.
- **Wijzigen:** altijd via `edit()`, en afsluiten met `apply()`.
- **Lezen:** het tweede argument is wat je krijgt als de sleutel niet bestaat.
- **Wissen:** `remove` een sleutel, `clear` alles.

| `apply()` | `commit()` |
|---|---|
| op de achtergrond | meteen, blokkeert |
| geen resultaat | `Boolean` |

- `getPreferences(mode)`: bestand met de naam van de activity.
- Niet versleuteld: geen wachtwoorden. Moderne opvolger: DataStore.

### SQLite

```kotlin
class Helper(context: Context) : SQLiteOpenHelper(context, "boeken.db", null, 2) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("create table boek (id integer primary key autoincrement, titel text, prijs real)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oud: Int, nieuw: Int) {
        if (oud <= 1) db.execSQL("alter table boek add column auteur text")
    }
}
```

**Uitleg**

- **Versie:** het getal `2` is de versie van je tabellen.
- **Eerste keer:** `onCreate` maakt de tabel.
- **Bijwerken:** `onUpgrade` voegt de kolom `auteur` toe bij wie nog versie 1 had.

```mermaid
flowchart LR
    O["writableDatabase"]:::app --> Q{"bestaat?"}
    Q -->|nee| C["onCreate"]:::ok
    Q -->|"ja, hogere versie"| U["onUpgrade"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

Types: `integer`, `real`, `text`, `blob`.

#### CRUD

```kotlin
val db = helper.writableDatabase
val v = ContentValues().apply { put("titel", "Kotlin"); put("prijs", 39.5) }

db.insert("boek", null, v)
db.update("boek", v, "id = ?", arrayOf("1"))
db.delete("boek", "prijs > ?", arrayOf("100"))

db.query("boek", null, "prijs < ?", arrayOf("20"), null, null, "titel").use { c ->
    while (c.moveToNext()) {
        val titel = c.getString(c.getColumnIndexOrThrow("titel"))
    }
}
db.rawQuery("select * from boek where titel = ?", arrayOf("Kotlin"))
db.execSQL("delete from boek")
```

**Uitleg**

- **Invullen:** `ContentValues` koppelt kolomnaam aan waarde.
- **Voorwaarde:** elke `?` wordt vervangen door een waarde uit `arrayOf`, veilig tegen injectie.
- **Doorlopen:** de cursor start voor de eerste rij; `moveToNext` schuift telkens op.

`query(tabel, kolommen, selection, selectionArgs, groupBy, having, orderBy)`.

**Vraagtekens** met `selectionArgs` voorkomen SQL-injectie.

#### Transactie

Alles of niets.

```kotlin
db.beginTransaction()
try {
    db.delete("boek", null, null)
    db.insert("boek", null, v)
    db.setTransactionSuccessful()
} finally {
    db.endTransaction()
}
```

**Uitleg**

- **Alles of niets:** pas na `setTransactionSuccessful` blijven de wijzigingen. Crasht het ervoor, dan draait `endTransaction` alles terug.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="sqlite-transactie" />

### Higher-order toegepast

```kotlin
fun SharedPreferences.bewerk(blok: SharedPreferences.Editor.() -> Unit) {
    edit().apply(blok).apply()
}
prefs.bewerk { putString("naam", "An") }
```

**Uitleg**

- **Herhaling wegwerken:** `bewerk` doet `edit` en `apply` voor jou; jij geeft enkel de wijzigingen als blok.

KTX levert `prefs.edit { }` en `contentValuesOf("titel" to "Kotlin")`.

### Typische fouten

- `apply()` vergeten: niets bewaard.
- Tabel wijzigen zonder het versienummer te verhogen.
- Cursor niet sluiten.
- `setTransactionSuccessful` vergeten: alles teruggedraaid.

## Hoofdstuk 8: ContentProvider en permissies

> **In gewone woorden:** Elke app woont in een eigen afgesloten kamer. Een ContentProvider is het loket in de muur: de eigenaar beslist wat er door mag, en voor gevoelige zaken moet de gebruiker toestemming geven.

Elke app zit in een **sandbox**. Data delen kan via een **ContentProvider**, die zelf bepaalt wat beschikbaar is.

```mermaid
flowchart LR
    A["Jouw app<br/>ContentResolver"]:::app -->|content URI| P["ContentProvider"]:::sleutel --> D["data van andere app"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Permissies

```xml
<uses-permission android:name="android.permission.READ_CONTACTS" />
```

**Uitleg**

- **Aankondigen:** elke permissie die je gebruikt staat in het manifest, ook de gevaarlijke.

| | Install-time (normal) | Runtime (dangerous) |
|---|---|---|
| Risico | klein | privacy of kosten |
| Toekenning | bij installatie | dialoog tijdens gebruik (sinds Android 6) |
| Voorbeelden | `INTERNET`, `VIBRATE`, `ACCESS_NETWORK_STATE` | `CAMERA`, `CALL_PHONE`, `READ_CONTACTS`, `ACCESS_FINE_LOCATION`, `RECORD_AUDIO`, `READ_SMS` |
| Intrekbaar | nee | ja, in de instellingen |

#### Runtime vragen

```mermaid
flowchart TB
    K["actie"]:::app --> C{"checkSelfPermission"}
    C -->|toegestaan| D["uitvoeren"]:::ok
    C -->|niet| V["dialoog"]:::let
    V -->|ja| D
    V -->|nee| U["uitleggen"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

```kotlin
private val vraag = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
    if (ok) bel() else toon("Geen toestemming")
}

if (ContextCompat.checkSelfPermission(this, Manifest.permission.CALL_PHONE)
    == PackageManager.PERMISSION_GRANTED) bel()
else vraag.launch(Manifest.permission.CALL_PHONE)

fun bel() = startActivity(Intent(Intent.ACTION_CALL, Uri.parse("tel:050123456")))
```

**Uitleg**

- **Antwoord verwerken:** `vraag` zegt wat er gebeurt na de dialoog; `ok` is true of false.
- **Eerst kijken:** `checkSelfPermission` vraagt of je het al mag.
- **Vragen of doen:** mag het, dan `bel()`, anders `launch`.

Oude manier uit het boek: `requestPermissions` en `onRequestPermissionsResult` met requestCode.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="runtime-permissie" />

### Content URI

`content://be.vives.demo.provider/boek/3`

| Deel | Betekenis |
|---|---|
| `content://` | schema |
| authority | welke provider (uniek) |
| `boek` | tabel |
| `3` | rij |

Wildcards: `#` getal, `*` tekst.

### ContentResolver

```kotlin
val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
contentResolver.query(uri, null, null, null, null)?.use { c ->
    val i = c.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
    while (c.moveToNext()) namen.add(c.getString(i))
}
```

**Uitleg**

- **Loket kiezen:** de `uri` wijst de telefoonnummers aan.
- **Kolom zoeken:** `getColumnIndexOrThrow` geeft het nummer van de naamkolom.
- **Lezen:** rij per rij; `use` sluit de cursor.

| Methode | Parameters |
|---|---|
| `query` | uri, projection, selection, selectionArgs, sortOrder |
| `insert` | uri, values |
| `update` | uri, values, selection, args |
| `delete` | uri, selection, args |

### Eigen provider

```kotlin
class BoekProvider : ContentProvider() {
    private val matcher = UriMatcher(UriMatcher.NO_MATCH).apply {
        addURI("be.vives.demo.provider", "boek", 0)
        addURI("be.vives.demo.provider", "boek/#", 1)
    }
    override fun onCreate(): Boolean = true
    override fun query(...): Cursor? = when (matcher.match(uri)) { 0 -> ...; 1 -> ...; else -> null }
    override fun insert(...): Uri?
    override fun update(...): Int
    override fun delete(...): Int
    override fun getType(uri: Uri): String?
}
```

**Uitleg**

- **Herkennen:** de `UriMatcher` zet "boek" om in 0 en "boek/3" in 1.
- **Antwoorden:** `when` kiest de juiste query; onbekende adressen krijgen `null`.
- **Verplicht:** een provider overschrijft ook `insert`, `update`, `delete` en `getType`. De regels met `...` zijn verkort.

```xml
<provider android:name=".BoekProvider"
          android:authorities="be.vives.demo.provider"
          android:enabled="true"
          android:exported="true" />
```

**Uitleg**

- **Adres:** `authorities` is de unieke naam in de content URI.
- **Openzetten:** `exported="true"` laat andere apps erbij.

`getType`: `vnd.android.cursor.dir/...` (lijst) of `vnd.android.cursor.item/...` (een rij).

### Generics

```kotlin
class Doos<T>(val inhoud: T)
fun <T> laatste(l: List<T>): T = l[l.size - 1]
fun <T : Number> dubbel(x: T) = x.toDouble() * 2    // bovengrens
```

**Uitleg**

- **Vul zelf in:** `T` wordt pas gekozen bij gebruik: `Doos(3)` is een doos met een getal.
- **Begrenzen:** `<T : Number>` laat enkel getallen toe.

Een klasse of functie voor veel types, met controle door de compiler.

Niet te kennen: 8.5.2 en 8.5.3.

### Typische fouten

- Permissie niet in het manifest: stil geweigerd.
- Niet controleren voor elk gebruik.
- `query` kan `null` teruggeven.

## Hoofdstuk 9: Multimedia en notificaties

> **In gewone woorden:** Een notificatie is een briefje op het prikbord van de gsm. Een PendingIntent is de ondertekende volmacht die eraan hangt: wie erop tikt, mag namens jouw app het scherm openen.

### Notificaties

Melding buiten je app: in de statusbalk en het meldingenpaneel. Sinds Android 8 verplicht in een **kanaal**; de gebruiker beheert elk kanaal apart.

```mermaid
flowchart LR
    K["1. kanaal"]:::sleutel --> B["2. Builder"]:::app --> N["3. notify(id)"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
manager.createNotificationChannel(
    NotificationChannel("kanaal", "Berichten", NotificationManager.IMPORTANCE_DEFAULT))

val melding = NotificationCompat.Builder(this, "kanaal")
    .setContentTitle("Titel")
    .setContentText("Tekst")
    .setSmallIcon(R.drawable.ic_bericht)      // verplicht
    .setContentIntent(pi)
    .setAutoCancel(true)
    .build()

manager.notify(1, melding)
manager.cancel(1)
```

**Uitleg**

- **Kanaal:** eerst een categorie aanmaken met een id (`"kanaal"`), naam en belang.
- **Inhoud:** de Builder verwijst naar datzelfde id; het klein icoon is verplicht.
- **Klik:** `setContentIntent` zegt wat er bij een tik gebeurt, `setAutoCancel` ruimt op.
- **Tonen:** het nummer 1 dient om de melding later te vervangen of met `cancel` te wissen.

| Belang | Gedrag |
|---|---|
| `IMPORTANCE_HIGH` | geluid en pop-up |
| `IMPORTANCE_DEFAULT` | geluid |
| `IMPORTANCE_LOW` | stil |
| `IMPORTANCE_MIN` | enkel in paneel |

- Zelfde id = melding vervangen.
- Android 13+: runtime-permissie `POST_NOTIFICATIONS`.
- Uitgebreid: `setStyle(BigTextStyle().bigText(...))` of `BigPictureStyle().bigPicture(...)`.

### PendingIntent

Een intent die **later, door iemand anders, namens jouw app** uitgevoerd wordt.

```mermaid
sequenceDiagram
    participant A as App
    participant S as Systeem
    A->>S: melding + PendingIntent
    Note over A: app mag gestopt zijn
    S->>A: bij tik: voer intent uit
```

```kotlin
val pi = PendingIntent.getActivity(this, 0, Intent(this, B::class.java), PendingIntent.FLAG_IMMUTABLE)
```

**Uitleg**

- **Volmacht maken:** `getActivity` verpakt een intent die een scherm opent.
- **Vergrendelen:** `FLAG_IMMUTABLE` belet dat de ontvanger hem aanpast.

| Methode | Start |
|---|---|
| `getActivity` | scherm |
| `getService` | service |
| `getBroadcast` | broadcast |

Sinds Android 12 verplicht `FLAG_IMMUTABLE` of `FLAG_MUTABLE`. Ook: `FLAG_ONE_SHOT`, `FLAG_UPDATE_CURRENT`.

### Camera

De camera-app schrijft in een bestand van jouw app via een **FileProvider** (tijdelijke toegang via een `content://`-URI).

```xml
<provider android:name="androidx.core.content.FileProvider"
          android:authorities="${applicationId}.fileprovider"
          android:exported="false"
          android:grantUriPermissions="true">
    <meta-data android:name="android.support.FILE_PROVIDER_PATHS"
               android:resource="@xml/paden" />
</provider>
<!-- res/xml/paden.xml: <paths><cache-path name="fotos" path="." /></paths> -->
```

**Uitleg**

- **Deur op een kier:** de FileProvider geeft een andere app tijdelijk toegang tot een bestand.
- **Welke map:** `paden.xml` beperkt dat tot de cachemap.

```kotlin
private val foto = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
    if (ok) image.setImageURI(uri)
}
val bestand = File(externalCacheDir ?: cacheDir, "foto.jpg")
uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", bestand)
foto.launch(uri)
```

**Uitleg**

- **Voorbereiden:** maak een `File` en zet ze om in een `content://`-adres.
- **Starten:** `launch(uri)` opent de camera, die daar schrijft.
- **Tonen:** enkel als `ok` true is.

### Album

```kotlin
private val kies = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
    uri?.let { image.setImageURI(it) }
}
kies.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
```

**Uitleg**

- **Kiezen:** het systeem toont de fotokiezer en geeft alleen de gekozen foto terug.
- **Annuleren:** dan is `uri` null, vandaar `?.let`.

Geen permissie nodig: de gebruiker kiest zelf.

### Audio

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Initialized : setDataSource
    Initialized --> Prepared : prepare
    Prepared --> Started : start
    Started --> Paused : pause
    Paused --> Started : start
    Started --> Idle : reset
    Idle --> [*] : release
```

```kotlin
val speler = MediaPlayer()
val fd = assets.openFd("muziek.mp3")
speler.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length)
speler.prepare()
if (!speler.isPlaying) speler.start()
speler.pause()
speler.release()                       // in onDestroy
MediaPlayer.create(this, R.raw.ping).start()      // uit res/raw
```

**Uitleg**

- **Klaarzetten:** `setDataSource` wijst het bestand aan, `prepare` laadt het.
- **Bedienen:** `start` en `pause`.
- **Vrijgeven:** `release` geeft geheugen en hardware terug.
- **Kort:** `MediaPlayer.create` doet klaarzetten in een stap.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="mediaplayer" />

### Video

```kotlin
video.setVideoURI(Uri.parse("android.resource://$packageName/${R.raw.film}"))
video.start(); video.pause(); video.resume(); video.suspend()
```

**Uitleg**

- **Bron:** het `android.resource://`-adres wijst naar het filmpje in `res/raw`.
- **Bedienen:** met `start`, `pause`, `resume` en `suspend` om vrij te geven.

`VideoView` gebruikt intern een MediaPlayer. Uitgebreider: ExoPlayer (Media3).

Niet te kennen: 9.5 en 9.6.

### Typische fouten

- Geen kanaal of toestemming: melding verschijnt niet.
- Geen klein icoon: crash.
- Vlag vergeten bij PendingIntent: crash op Android 12+.
- `start()` voor `prepare()`.

## Hoofdstuk 10: Services en threads

> **In gewone woorden:** De main thread is de ober die alle tafels bedient. Laat je hem zelf koken, dan wacht iedereen. Zwaar werk gaat naar de keuken (worker thread), en via de Handler komt het bord terug. Een service is werk dat doorgaat als het scherm al weg is.

### Service

Component voor werk **zonder scherm**, dat doorloopt als de gebruiker een andere app gebruikt (muziek, download). Ze leeft in het proces van de app en maakt **geen eigen thread**.

### Threads

De **main (UI) thread** tekent en verwerkt invoer. Lang werk blokkeert haar: na ongeveer 5 s **ANR**.

```kotlin
class T : Thread() { override fun run() { } }
T().start()
Thread(Runnable { }).start()
thread { }                     // Kotlin
```

**Uitleg**

- **Drie schrijfwijzen:** een eigen klasse, een `Runnable`, of de korte `thread { }` van Kotlin.
- **Starten:** `start()` maakt de nieuwe thread; de korte vorm start meteen.

`start()` maakt een nieuwe thread; `run()` niet.

**Enkel de main thread mag de UI wijzigen** (anders `CalledFromWrongThreadException`).

### Handler-mechanisme

| Onderdeel | Rol |
|---|---|
| `Message` | pakketje: `what`, `arg1`, `arg2`, `obj` |
| `Handler` | `sendMessage` en `handleMessage` |
| `MessageQueue` | wachtrij, een per thread |
| `Looper` | haalt berichten uit de wachtrij, een per thread |

```mermaid
flowchart LR
    W["worker"]:::let -->|sendMessage| Q["MessageQueue"]:::sleutel --> L["Looper"]:::app --> H["handleMessage<br/>op main thread"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val handler = object : Handler(Looper.getMainLooper()) {
    override fun handleMessage(msg: Message) {
        if (msg.what == 1) tekst.text = "Klaar"
    }
}
thread { handler.sendMessage(Message().apply { what = 1 }) }
```

**Uitleg**

- **Ontvanger:** de `handler` hoort bij de main looper, dus `handleMessage` mag aan de views.
- **Sorteren:** `what` zegt welk soort bericht het is.
- **Verzenden:** de worker doet `sendMessage` in plaats van zelf de tekst te zetten.

Korter: `runOnUiThread { }`, `handler.post { }`, `view.post { }`.

### AsyncTask (verouderd)

| Methode | Thread |
|---|---|
| `onPreExecute` | main |
| `doInBackground` | worker |
| `onProgressUpdate` | main (na `publishProgress`) |
| `onPostExecute` | main |

`AsyncTask<Params, Progress, Result>`, starten met `execute()`.

### Gestarte service

```kotlin
class MijnService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        thread { werk(); stopSelf() }
        return START_NOT_STICKY
    }
    override fun onBind(intent: Intent): IBinder? = null
}
```

**Uitleg**

- **Werk verplaatsen:** `onStartCommand` draait op de main thread, dus het echte werk gaat in `thread { }`.
- **Opruimen:** `stopSelf()` stopt de service als het klaar is.
- **Niet bindbaar:** `onBind` geeft `null`.

```xml
<service android:name=".MijnService" android:enabled="true" android:exported="false" />
```

**Uitleg**

- **Aanmelden:** zonder deze regel start er niets.
- **Intern:** `exported="false"` houdt andere apps buiten.

```kotlin
startService(Intent(this, MijnService::class.java))
stopService(Intent(this, MijnService::class.java))
```

**Uitleg**

- **Aanzetten en uitzetten:** allebei met een expliciete intent.

| Terugkeerwaarde | Na stoppen door het systeem |
|---|---|
| `START_NOT_STICKY` | niet herstarten |
| `START_STICKY` | herstarten zonder intent |
| `START_REDELIVER_INTENT` | herstarten met laatste intent |

### Gebonden service

```kotlin
inner class MijnBinder : Binder() { fun voortgang() = 0 }
private val binder = MijnBinder()
override fun onBind(intent: Intent): IBinder = binder

// activity
val verbinding = object : ServiceConnection {
    override fun onServiceConnected(n: ComponentName, s: IBinder) { (s as MijnService.MijnBinder).voortgang() }
    override fun onServiceDisconnected(n: ComponentName) {}
}
bindService(intent, verbinding, Context.BIND_AUTO_CREATE)
unbindService(verbinding)
```

**Uitleg**

- **Aanspreekpunt:** `MijnBinder` bevat de methodes die de activity mag gebruiken.
- **Verbinden:** `onServiceConnected` geeft je die binder.
- **Loslaten:** `unbindService` als het scherm de service niet meer nodig heeft.

### Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Gemaakt : onCreate
    Gemaakt --> Gestart : onStartCommand
    Gemaakt --> Gebonden : onBind
    Gestart --> [*] : stopService of stopSelf
    Gebonden --> [*] : laatste unbind
```

- `onCreate` een keer, `onStartCommand` bij elke start, een instantie.
- Gestart en gebonden: stopt pas na `stopService` **en** `unbindService`.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="service-lifecycle" />

### Foreground service en IntentService

- **Foreground service:** `startForeground(id, melding)`, blijvende melding, wordt niet zomaar gestopt. Permissie `FOREGROUND_SERVICE` en op recente versies een `foregroundServiceType`.
- Achtergrondservices worden sinds Android 8 beperkt.
- **IntentService:** eigen worker thread, stopt vanzelf, `onHandleIntent` (verouderd; gebruik WorkManager).

Niet te kennen: 10.6.

### Typische fouten

- Zwaar werk rechtstreeks in `onStartCommand`.
- UI wijzigen vanuit een worker.
- Service niet in het manifest: er gebeurt niets.
- `stopSelf` vergeten.

## Hoofdstuk 11: Netwerk en coroutines

> **In gewone woorden:** Een server vragen om gegevens is zoals iets bestellen: je wacht niet aan de deur tot het geleverd is. Een coroutine legt de taak even weg terwijl ze wacht, zodat de thread intussen iets anders doet.

Altijd nodig: `<uses-permission android:name="android.permission.INTERNET" />`. Netwerk **nooit op de main thread** (`NetworkOnMainThreadException`). Gewoon `http://` is standaard geblokkeerd.

### HTTP

| Methode | Doel | | Status | Betekenis |
|---|---|---|---|---|
| GET | ophalen | | 2xx | gelukt |
| POST | aanmaken | | 4xx | fout van de app |
| PUT | vervangen | | 5xx | fout van de server |
| DELETE | wissen | | | |

### WebView

```kotlin
web.settings.javaScriptEnabled = true
web.webViewClient = WebViewClient()      // anders opent de browser
web.loadUrl("https://www.vives.be")
```

**Uitleg**

- **Script toelaten:** veel pagina's werken niet zonder JavaScript.
- **Binnen blijven:** `webViewClient` opent links in je eigen app.

### HttpURLConnection en OkHttp

```kotlin
thread {
    val c = URL(adres).openConnection() as HttpURLConnection
    try {
        c.connectTimeout = 8000
        val tekst = c.inputStream.bufferedReader().use { it.readText() }
        runOnUiThread { toon(tekst) }
    } finally { c.disconnect() }
}

// OkHttp
val antwoord = OkHttpClient().newCall(Request.Builder().url(adres).build()).execute()
val tekst = antwoord.body?.string()
```

**Uitleg**

- **Van de main thread af:** alles staat in `thread { }`.
- **Niet eeuwig wachten:** `connectTimeout`.
- **Lezen en tonen:** de tekst inlezen en via `runOnUiThread` op het scherm zetten.
- **OkHttp:** hetzelfde verzoek in twee regels; `execute` moet ook buiten de main thread.

**Callback:** een interface met `onFinish` en `onError`, omdat het resultaat later komt.

### Parsen

| Formaat | Manier | Kenmerk |
|---|---|---|
| XML | Pull parser | jij vraagt met `next()` de volgende gebeurtenis |
| XML | SAX | jij overschrijft `startElement`, `characters`, `endElement` in `DefaultHandler` |
| JSON | `JSONObject`, `JSONArray` | veld per veld |
| JSON | GSON | rechtstreeks naar data classes |

```kotlin
val lijst = JSONArray(tekst)
val naam = lijst.getJSONObject(0).getString("naam")

data class App(val id: Int, @SerializedName("app_name") val naam: String)
val apps: List<App> = Gson().fromJson(tekst, object : TypeToken<List<App>>() {}.type)
```

**Uitleg**

- **Veld per veld:** neem het eerste object uit de array en daaruit `naam`.
- **In een keer:** GSON vult de data class; `@SerializedName` koppelt een afwijkende sleutel.

### Retrofit

```mermaid
flowchart LR
    I["interface"]:::app --> R["Retrofit"]:::sleutel --> S["server"]:::ok --> G["GSON converter"]:::let --> O["objecten"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
interface Api {
    @GET("apps.json") fun alle(): Call<List<App>>
    @GET("{p}/apps.json") fun pagina(@Path("p") p: Int): Call<List<App>>
    @GET("zoek") fun zoek(@Query("q") q: String): Call<List<App>>
    @POST("apps") fun nieuw(@Body app: App): Call<App>
}

val api = Retrofit.Builder()
    .baseUrl("https://voorbeeld.be/")          // eindigt op /
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(Api::class.java)

api.alle().enqueue(object : Callback<List<App>> {
    override fun onResponse(call: Call<List<App>>, r: Response<List<App>>) {
        if (r.isSuccessful) toon(r.body())     // op de main thread
    }
    override fun onFailure(call: Call<List<App>>, t: Throwable) { }
})
```

**Uitleg**

- **Beschrijven:** de interface zegt welk adres en welke parameters; `@Path` komt in het pad, `@Query` achter `?`.
- **Bouwen:** basisadres en converter, een keer voor de hele app.
- **Uitvoeren:** `enqueue` werkt op de achtergrond; controleer `isSuccessful`.

Een 404 komt in `onResponse`; `onFailure` is voor verbinding en onleesbare data.

### Coroutines

Lichte taken die kunnen **suspenderen** zonder hun thread te blokkeren.

| | Thread | Coroutine |
|---|---|---|
| Beheer | besturingssysteem | Kotlin |
| Kost | veel geheugen | heel weinig, duizenden kan |
| Wachten | thread blokkeert | suspendeert, thread doet ander werk |
| Stoppen | lastig | via `Job` of scope |

| Bouwer | Blokkeert | Geeft |
|---|---|---|
| `runBlocking` | ja | waarde |
| `launch` | nee | `Job` |
| `async` | nee | `Deferred`, `await()` |
| `withContext` | nee | waarde, op andere dispatcher |

| Dispatcher | Voor |
|---|---|
| `Main` | UI |
| `IO` | netwerk, bestanden, database |
| `Default` | rekenwerk |

| Scope | Stopt wanneer |
|---|---|
| `lifecycleScope` | activity of fragment weg |
| `viewModelScope` | ViewModel weg |
| `GlobalScope` | nooit: vermijden |

```kotlin
lifecycleScope.launch {
    try {
        val a = async { api.haal(1) }
        val b = async { api.haal(2) }
        toon(a.await() + b.await())        // tegelijk
    } catch (e: IOException) { fout() }
}

suspend fun lees() = withContext(Dispatchers.IO) { bestand.readText() }
```

**Uitleg**

- **Starten:** `launch` in `lifecycleScope`, dat stopt als het scherm weg is.
- **Tegelijk:** twee keer `async`, daarna beide met `await` ophalen.
- **Fouten:** gewoon `try` en `catch`.
- **Wisselen:** `withContext(Dispatchers.IO)` leest het bestand buiten de main thread.

`delay()` suspendeert; `Thread.sleep()` blokkeert. Retrofit: `@GET suspend fun alle(): List<App>`.

Niet te kennen: 11.7.3.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="coroutine-netwerk" />

**Volg de code.** Op de site loop je hieronder van functie naar functie door een vereenvoudigd voorbeeld.

<SpelerSimulatie naam="android-netwerk" />

### Typische fouten

- INTERNET vergeten.
- `baseUrl` zonder `/`.
- `suspend` functie buiten een coroutine aanroepen.

## Hoofdstuk 12: Material Design

> **In gewone woorden:** Material Design is een doos met kant-en-klare onderdelen die er en werken zoals gebruikers van Android gewend zijn.

Snel behandeld in de les, geen theorievragen. Weet vooral **waar je het vindt** voor het programmeren.

**Material Design** zijn de ontwerprichtlijnen van Google (2014): diepte en schaduw, betekenisvolle kleur en beweging. Bibliotheek: `com.google.android.material:material`, met een Material-thema.

| Component | Doel |
|---|---|
| `Toolbar` | flexibele vervanger van de ActionBar |
| `DrawerLayout` + `NavigationView` | schuifmenu |
| `FloatingActionButton` | zwevende hoofdactie |
| `Snackbar` | korte melding onderaan, met actie |
| `CoordinatorLayout` | laat onderdelen op elkaar reageren |
| `MaterialCardView` | kaart |
| `AppBarLayout`, `CollapsingToolbarLayout` | meescrollende en inklappende kop |
| `SwipeRefreshLayout` | omlaag trekken om te vernieuwen |

```xml
<com.google.android.material.appbar.MaterialToolbar
    android:id="@+id/toolbar"
    android:layout_width="match_parent"
    android:layout_height="?attr/actionBarSize" />
```

**Uitleg**

- **Eigen balk:** de `MaterialToolbar` krijgt de standaardhoogte van een actiebalk.

```kotlin
setSupportActionBar(binding.toolbar)                 // thema zonder ActionBar
binding.drawer.openDrawer(GravityCompat.START)

Snackbar.make(view, "Verwijderd", Snackbar.LENGTH_SHORT)
    .setAction("Ongedaan") { herstel() }
    .show()

binding.swipe.setOnRefreshListener {
    ververs()
    binding.swipe.isRefreshing = false
}
```

**Uitleg**

- **Instellen:** `setSupportActionBar` maakt van de toolbar de titelbalk.
- **Melden met herstel:** `setAction` zet een knop in de Snackbar.
- **Vernieuwen:** zet `isRefreshing` op false als het klaar is, anders blijft het wieltje draaien.

Niet te kennen: 12.8 en 12.9.

## Hoofdstuk 13: Jetpack

> **In gewone woorden:** Jetpack verdeelt het werk: het scherm toont, het ViewModel denkt, en het Model bewaart. Zoals in een restaurant: zaal, keuken en voorraad.

Bibliotheken en richtlijnen van Google (in AndroidX) voor herhaald werk en een goede architectuur.

### MVVM

```mermaid
flowchart LR
    V["View<br/>activity, fragment, composable"]:::app -->|acties| VM["ViewModel<br/>toestand en logica"]:::sleutel -->|vraagt data| M["Model<br/>repository, database, netwerk"]:::ok
    VM -.->|observeren| V
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Het ViewModel kent de View niet. Voordeel: testbaar, kleinere klassen, data overleeft draaien.

### ViewModel

```kotlin
class TellerVM(start: Int = 0) : ViewModel() { var teller = start }
private val vm: TellerVM by viewModels()
```

**Uitleg**

- **Bewaarplaats:** wat in `TellerVM` staat, overleeft het draaien.
- **Opvragen:** `by viewModels()` geeft telkens hetzelfde object terug.

- Overleeft configuratiewijzigingen; weg als de activity definitief weg is (`onCleared`).
- Nooit zelf met de constructor maken; geen Activity of View in bewaren.
- Parameters: `ViewModelProvider.Factory`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="viewmodel" />

### Lifecycles

```kotlin
class Volger : DefaultLifecycleObserver {
    override fun onStart(owner: LifecycleOwner) { }
    override fun onStop(owner: LifecycleOwner) { }
}
lifecycle.addObserver(Volger())
lifecycle.currentState            // INITIALIZED, CREATED, STARTED, RESUMED, DESTROYED
```

**Uitleg**

- **Meekijken:** de `Volger` reageert zelf op start en stop; de activity hoeft enkel `addObserver` te doen.

### LiveData

Waarneembare data die enkel **actieve** observers verwittigt.

```kotlin
private val _teller = MutableLiveData(0)
val teller: LiveData<Int> get() = _teller
_teller.value = 1                 // main thread
_teller.postValue(1)              // elke thread

vm.teller.observe(this) { tekst.text = "$it" }
val naam = user.map { it.naam }                    // waarde omvormen
val gebruiker = id.switchMap { repo.haal(it) }     // van bron wisselen
```

**Uitleg**

- **Twee gezichten:** `_teller` kan het ViewModel wijzigen, `teller` is naar buiten alleen lezen.
- **Zetten:** `value` op de main thread, `postValue` van elders.
- **Kijken:** `observe` werkt het scherm bij zolang het actief is.
- **Omvormen:** `map` verandert de waarde, `switchMap` wisselt van bron.

### Room

ORM bovenop SQLite; queries worden bij het compileren gecontroleerd.

```mermaid
flowchart LR
    E["@Entity<br/>tabel"]:::ok --- D["@Dao<br/>queries"]:::let --- B["@Database<br/>toegang"]:::sleutel
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
@Entity data class User(var naam: String) { @PrimaryKey(autoGenerate = true) var id = 0L }

@Dao interface UserDao {
    @Insert fun voegToe(u: User): Long
    @Update fun wijzig(u: User)
    @Delete fun wis(u: User)
    @Query("select * from User where naam = :n") fun zoek(n: String): List<User>
}

@Database(entities = [User::class], version = 1)
abstract class Db : RoomDatabase() { abstract fun userDao(): UserDao }

val db = Room.databaseBuilder(applicationContext, Db::class.java, "app_db").build()
```

**Uitleg**

- **Tabel:** `@Entity` maakt van `User` een tabel met een automatisch nummer.
- **Bewerkingen:** in de `@Dao` schrijf je wat je wil; Room maakt de code.
- **Toegang:** `databaseBuilder` opent de database.

- Niet op de main thread; `suspend` kan.
- Nieuwe versie: `Migration(1, 2)` en `.addMigrations(...)`.
- Gradle: plugin `ksp` (boek: `kapt`).

### WorkManager

Uitgesteld werk dat **zeker** uitgevoerd wordt, ook na herstart. Niet op een exact tijdstip.

```kotlin
class Sync(c: Context, p: WorkerParameters) : Worker(c, p) {
    override fun doWork(): Result = Result.success()      // of failure(), retry()
}
val verzoek = OneTimeWorkRequest.Builder(Sync::class.java)
    .setInitialDelay(5, TimeUnit.MINUTES)
    .addTag("sync").build()
WorkManager.getInstance(context).enqueue(verzoek)
```

**Uitleg**

- **Taak:** `doWork` bevat het werk en meldt of het lukte.
- **Planning:** de request zegt na hoeveel tijd, met een `tag` om ze terug te vinden.
- **Indienen:** `enqueue` geeft ze aan het systeem.

- `PeriodicWorkRequest`: minimaal 15 minuten.
- Voorwaarden met `Constraints` (wifi, laden); ketens met `beginWith(a).then(b)`.

### Compose

UI in Kotlin, **declaratief**: je beschrijft het scherm bij een toestand; bij verandering volgt **recompositie**.

```kotlin
setContent { Teller() }

@Composable
fun Teller() {
    var n by rememberSaveable { mutableStateOf(0) }
    Column { Text("$n"); Button(onClick = { n++ }) { Text("Plus") } }
}
```

**Uitleg**

- **Onthouden:** `rememberSaveable` houdt `n` bij.
- **Beschrijven:** `Column` zet tekst en knop onder elkaar.
- **Bijwerken:** `n++` verandert de toestand, en Compose tekent de tekst opnieuw.

| XML | Compose |
|---|---|
| `LinearLayout` verticaal / horizontaal | `Column` / `Row` |
| `FrameLayout` | `Box` |
| `RecyclerView` | `LazyColumn` |

`remember` bewaart over recomposities, `rememberSaveable` ook bij draaien.

### DSL

Eigen minitaal met een lambda met ontvanger, zoals in Gradle-bestanden.

```kotlin
class Deps { val lijst = mutableListOf<String>(); fun implementation(s: String) { lijst.add(s) } }
fun dependencies(blok: Deps.() -> Unit) = Deps().apply(blok)
dependencies { implementation("x") }
```

**Uitleg**

- **Ontvanger:** door `Deps.() -> Unit` is `this` binnen de accolades een `Deps`, zodat je `implementation` rechtstreeks kan aanroepen.

## Hoofdstuk 14: Meer vaardigheden

> **In gewone woorden:** Dit zijn handige extra's: geen theorie, wel dingen die je tijdens het programmeren kan nodig hebben.

Snel behandeld in de les, geen theorievragen. Handig om te weten waar het staat.

### Context overal

```kotlin
class App : Application() {
    companion object { lateinit var context: Context }
    override fun onCreate() { super.onCreate(); context = applicationContext }
}
```

**Uitleg**

- **Een keer opslaan:** de `Application` start voor alle schermen en bewaart haar context.
- **Overal gebruiken:** via `App.context`.

Manifest: `<application android:name=".App" ...>`. Gebruik enkel de **application context** zo, nooit een activity (geheugenlek).

### Objecten meegeven met een Intent

| | Serializable | Parcelable |
|---|---|---|
| Werking | Java-serialisatie | velden in een Parcel |
| Snelheid | trager | sneller |
| Code | niets extra | met `@Parcelize` ook kort |

```kotlin
@Parcelize data class Persoon(val naam: String) : Parcelable   // plugin kotlin-parcelize
intent.putExtra("p", persoon)
val p = intent.getParcelableExtra("p", Persoon::class.java)     // Android 13+
```

**Uitleg**

- **Inpakbaar maken:** `@Parcelize` schrijft de code om het object te verpakken.
- **Versturen en ontvangen:** met dezelfde sleutel `"p"`.

### Eigen logklasse

Een `object LogUtil` met een niveau, zodat je alle logs in een keer uitzet voor de release.

### Debuggen

- Breakpoint in de marge, app starten met **Debug**.
- **Attach debugger** aan een draaiende app.
- Stap over, stap in, variabelen bekijken.

### Donker thema

```xml
<style name="Theme.App" parent="Theme.MaterialComponents.DayNight" />
```

**Uitleg**

- **Automatisch donker:** een `DayNight`-thema volgt de instelling van het toestel.

Kleuren voor donker in `values-night/`. In code: `AppCompatDelegate.setDefaultNightMode(...)`.

### Java en Kotlin omzetten

Android Studio: **Code > Convert Java File to Kotlin File**. Omgekeerd: Kotlin-bytecode tonen en decompileren.
