# Les 3: Activity en Intent

Deze les legt hoofdstuk 3 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 3](../samenvattingen/Hoofdstuk%203%20-%20Activity%20en%20Intent%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen wat een activity is en er zelf een toevoegen;
- expliciete en impliciete intents gebruiken, met data heen en terug;
- de back stack en de lifecycle verklaren, ook bij draaien;
- de vier launch modes uit elkaar houden;
- `with`, `run`, `apply` en `companion object` toepassen.

## De route door deze les

```mermaid
flowchart LR
    A["Een scherm maken<br/>1 en 2"]:::app --> B["Schermen verbinden<br/>3 en 4"]:::ok --> C["Leven en dood<br/>van een scherm<br/>5 tot 7"]:::let --> D["Goede gewoontes<br/>8"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Wat is een activity?

Een **activity** is een component die een scherm toont en met de gebruiker omgaat. Een app met een lijst en een detailscherm heeft er bijvoorbeeld twee.

Bijzonder: **jij maakt nooit zelf** een activity aan met `MainActivity()`. Je vraagt het aan het systeem, en dat beslist wanneer ze ontstaat en verdwijnt.

```mermaid
flowchart LR
    J["Jouw code"]:::app -->|"startActivity(intent)"| S["Android-systeem"]:::sleutel -->|maakt aan en roept onCreate| A["Activity"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Zelf een activity toevoegen: drie stappen

```mermaid
flowchart LR
    K["1. klasse<br/>SecondActivity.kt"]:::app --> L["2. layout<br/>activity_second.xml"]:::let --> M["3. regel in het<br/>manifest"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class SecondActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_second)
    }
}
```

```xml
<activity android:name=".SecondActivity" />
```

> [!WARNING]
> **Valkuil:** stap 3 vergeten geeft een crash met `ActivityNotFoundException` op het moment dat je het scherm opent. Android Studio doet het voor je via New > Activity.

## 2. View binding, Toast en menu

### Waarom view binding?

`findViewById` moet je per view herhalen, en typ je een verkeerde id van een ander scherm, dan compileert het toch en crasht het pas bij het uitvoeren.

**View binding** genereert per layout een klasse met een eigenschap voor elke view met een id.

```mermaid
flowchart LR
    X["activity_main.xml<br/>android:id groet_button"]:::let -->|build| G["ActivityMainBinding<br/>.groetButton"]:::sleutel --> C["MainActivity"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
// app/build.gradle.kts
android { buildFeatures { viewBinding = true } }
```

```kotlin
private lateinit var binding: ActivityMainBinding

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    binding = ActivityMainBinding.inflate(layoutInflater)   // XML wordt objecten
    setContentView(binding.root)                            // de buitenste view
    binding.groetButton.setOnClickListener { groet() }
}
```

Het boek gebruikt de plugin `kotlin-android-extensions`. Die is verouderd; view binding is de vervanger.

### Toast

Een korte melding die vanzelf verdwijnt:

```kotlin
Toast.makeText(this, "Opgeslagen", Toast.LENGTH_SHORT).show()
```

`show()` vergeten is de klassieke fout: er gebeurt dan niets.

### Menu

```xml
<!-- res/menu/main.xml -->
<menu xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:id="@+id/toevoegen" android:title="Toevoegen" />
    <item android:id="@+id/verwijderen" android:title="Verwijderen" />
</menu>
```

```kotlin
override fun onCreateOptionsMenu(menu: Menu): Boolean {
    menuInflater.inflate(R.menu.main, menu)
    return true                     // true = toon het menu
}

override fun onOptionsItemSelected(item: MenuItem): Boolean {
    when (item.itemId) {
        R.id.toevoegen -> voegToe()
        R.id.verwijderen -> verwijder()
    }
    return true
}
```

Een activity sluiten doe je met `finish()`; dat heeft hetzelfde effect als de terugknop.

## 3. Intents: schermen verbinden

Een **intent** is een boodschap: "ik wil dat dit gebeurt". Ze bevat een doel (een klasse of een actie) en eventueel gegevens.

![Expliciete en impliciete intent](./assets/intents.svg)

### Expliciet: je kiest zelf

```kotlin
val intent = Intent(this, SecondActivity::class.java)
startActivity(intent)
```

`this` is de context (wie vraagt het), `SecondActivity::class.java` het doel.

### Impliciet: het systeem kiest

```kotlin
startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.vives.be")))
startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:050123456")))
```

Het systeem vergelijkt de intent met de **intent filters** van alle geinstalleerde apps.

```mermaid
flowchart TB
    I["Intent<br/>action VIEW, data https://..."]:::app --> M{"Wie heeft een filter<br/>met deze action,<br/>category en data?"}
    M -->|een app| A["die start meteen"]:::ok
    M -->|meerdere| K["de gebruiker kiest"]:::let
    M -->|geen| F["ActivityNotFoundException"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Zo maak je je eigen scherm vindbaar:

```xml
<activity android:name=".SecondActivity" android:exported="true">
    <intent-filter>
        <action android:name="be.vives.demo.ACTION_START" />
        <category android:name="android.intent.category.DEFAULT" />
    </intent-filter>
</activity>
```

`category DEFAULT` is nodig: `startActivity` voegt die categorie zelf toe aan elke impliciete intent, en zonder ze in de filter is er geen match.

```kotlin
startActivity(Intent("be.vives.demo.ACTION_START"))
```

<details>
<summary>Wat ontbreekt als `startActivity(Intent("mijn.ACTIE"))` crasht terwijl de filter die action heeft?</summary>

- [ ] Een Bundle
- [ ] Een Toast
- [x] category DEFAULT in de filter

startActivity voegt DEFAULT automatisch toe.

</details>

## 4. Gegevens doorgeven en terugkrijgen

### Heen

```kotlin
// in A
val intent = Intent(this, B::class.java)
intent.putExtra("naam", "An")
intent.putExtra("leeftijd", 20)
startActivity(intent)

// in B
val naam = intent.getStringExtra("naam")           // String?
val leeftijd = intent.getIntExtra("leeftijd", 0)   // 0 als de sleutel ontbreekt
```

Extras zijn **sleutel en waarde**. Typ je de sleutel anders, dan krijg je stil `null`. Zet sleutels daarom in een constante.

### Terug

Wil A een antwoord van B, dan start A het scherm "voor een resultaat".

```mermaid
sequenceDiagram
    participant A as Activity A
    participant S as Systeem
    participant B as Activity B
    A->>A: registerForActivityResult
    A->>S: launcher.launch(intent)
    S->>B: onCreate
    B->>B: gebruiker vult iets in
    B->>S: setResult en finish
    S->>A: de callback met resultCode en data
```

```kotlin
// in A: als eigenschap van de klasse
private val vraagNaam = registerForActivityResult(
    ActivityResultContracts.StartActivityForResult()
) { resultaat ->
    if (resultaat.resultCode == RESULT_OK) {
        binding.naamText.text = resultaat.data?.getStringExtra("naam")
    }
}

binding.kiesButton.setOnClickListener {
    vraagNaam.launch(Intent(this, B::class.java))
}

// in B
setResult(RESULT_OK, Intent().putExtra("naam", invoer))
finish()
```

Drukt de gebruiker in B op terug zonder te bevestigen, dan is `resultCode` `RESULT_CANCELED`. Controleer dus altijd.

> [!NOTE]
> **Extra:** het oude `startActivityForResult` met `onActivityResult` en een `requestCode` is verouderd. Met een launcher per vraag heb je die codes niet meer nodig.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="intent-resultaat" />

## 5. De back stack

Activities van een **task** liggen op een stapel. **LIFO**: last in, first out.

![Back stack](./assets/backstack.svg)

```mermaid
sequenceDiagram
    participant G as Gebruiker
    participant S as Back stack
    G->>S: opent app (push A)
    G->>S: tikt op item (push B)
    G->>S: tikt op bewerken (push C)
    G->>S: terug (pop C)
    Note over S: B is zichtbaar
    G->>S: terug (pop B)
    Note over S: A is zichtbaar
```

## 6. De lifecycle

Een gsm heeft weinig geheugen en de gebruiker wordt voortdurend onderbroken: een oproep, een andere app, het scherm dat draait. Het systeem meldt elke overgang met een **callback**.

![Lifecycle van een activity](./assets/activity-lifecycle.svg)

### De vier toestanden

```mermaid
stateDiagram-v2
    [*] --> Running
    Running --> Paused : deels bedekt
    Paused --> Running : weer vooraan
    Paused --> Stopped : onzichtbaar
    Stopped --> Running : terug
    Stopped --> Destroyed : afgesloten of opgeruimd
    Destroyed --> [*]
```

### Drie levensduren

| Van | Tot | Naam | Wat je er doet |
| :-- | :-- | :-- | :-- |
| `onCreate` | `onDestroy` | volledige | layout, objecten die altijd nodig zijn |
| `onStart` | `onStop` | zichtbare | wat enkel zin heeft als het scherm te zien is |
| `onResume` | `onPause` | voorgrond | camera, sensoren, animaties |

De regel: **wat je in een callback start, stop je in zijn tegenhanger**.

### Voorbeeld: A opent B en keert terug

```mermaid
sequenceDiagram
    participant A
    participant B
    Note over A: actief
    A->>A: onPause
    B->>B: onCreate, onStart, onResume
    A->>A: onStop
    Note over B: gebruiker drukt terug
    B->>B: onPause
    A->>A: onRestart, onStart, onResume
    B->>B: onStop, onDestroy
```

Merk op dat `A.onPause` **eerst** klaar moet zijn voor B verschijnt. Daarom mag daar geen lang werk staan. Is B een dialoog, dan blijft A zichtbaar en komt er geen `onStop`.

<details>
<summary>A toont een dialoog-activity en die wordt gesloten. Welke callbacks krijgt A?</summary>

- [ ] onStop en onRestart
- [x] onPause en onResume
- [ ] onDestroy en onCreate

A bleef deels zichtbaar.

</details>

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="activity-lifecycle" />

## 7. Draaien en opruimen: gegevens bewaren

Bij een **configuratiewijziging** (draaien, taal) vernietigt Android de activity en maakt een nieuwe, om de passende resources te laden.

```mermaid
flowchart LR
    O["oude activity<br/>score = 7"]:::fout -->|onSaveInstanceState| B["Bundle<br/>score 7"]:::sleutel -->|onCreate| N["nieuwe activity<br/>score = 7"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
private var score = 0

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    score = savedInstanceState?.getInt("score") ?: 0   // null bij de eerste start
}

override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    outState.putInt("score", score)
}
```

Hetzelfde gebeurt als het systeem een gestopte activity opruimt om geheugen vrij te maken: bij terugkeren volgt **`onCreate`**, niet `onRestart`.

| Waar bewaren | Overleeft draaien | Overleeft opruimen door het systeem | Overleeft afsluiten |
| :-- | :-- | :-- | :-- |
| gewone variabele | nee | nee | nee |
| `ViewModel` (hoofdstuk 13) | ja | nee | nee |
| `Bundle` | ja | ja | nee |
| opslag (hoofdstuk 7) | ja | ja | ja |

Een `EditText` met een id onthoudt zijn tekst zelf. Je eigen variabelen niet.

## 8. Launch modes

In het manifest kies je met `android:launchMode` wat er gebeurt als je een activity start die al bestaat.

```mermaid
flowchart TB
    subgraph S1["standard: A start A"]
      s2["A (nieuw)"]:::app --- s1["A"]:::app
    end
    subgraph S2["singleTop: A bovenaan"]
      t1["A (hergebruikt, onNewIntent)"]:::ok
    end
    subgraph S3["singleTask: A,B,C start A"]
      u1["A (B en C verwijderd)"]:::let
    end
    subgraph S4["singleInstance"]
      v1["task 1: A, C"]:::sleutel
      v2["task 2: B alleen"]:::fout
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Mode | Gebruik |
| :-- | :-- |
| `standard` | de meeste schermen |
| `singleTop` | een zoek- of meldingsscherm dat niet dubbel mag |
| `singleTask` | het hoofdscherm van een app |
| `singleInstance` | een scherm dat andere apps delen, zoals bij een oproep |

## 9. Goede gewoontes

### Standaardfuncties

```kotlin
val tekst = with(StringBuilder()) {   // with(object)
    append("a"); append("b")
    toString()                        // laatste regel is het resultaat
}

val lengte = naam.run { trim().length }

val intent = Intent(this, B::class.java).apply {   // geeft het object zelf terug
    putExtra("naam", "An")
    putExtra("leeftijd", 20)
}
```

### companion object: het scherm zegt wat het nodig heeft

Kotlin heeft geen `static`. Wat bij de klasse hoort in plaats van bij een object, zet je in een `companion object`.

```kotlin
class B : AppCompatActivity() {
    companion object {
        fun start(context: Context, naam: String, leeftijd: Int) {
            context.startActivity(Intent(context, B::class.java).apply {
                putExtra("naam", naam)
                putExtra("leeftijd", leeftijd)
            })
        }
    }
}

B.start(this, "An", 20)
```

Een collega ziet aan de parameters meteen welke gegevens het scherm verwacht.

## Test jezelf

<details>
<summary>Welke intent noemt de klasse die moet starten?</summary>

- [ ] impliciet
- [ ] PendingIntent
- [x] expliciet

Impliciet noemt enkel een actie.

</details>

<details>
<summary>Wat geeft `getIntExtra("x", 5)` als x niet meegestuurd is?</summary>

- [x] 5
- [ ] 0
- [ ] null

Het tweede argument is de standaardwaarde.

</details>

<details>
<summary>Waar bewaar je een teller die een draai moet overleven?</summary>

- [ ] in een gewone var
- [x] in de Bundle of een ViewModel
- [ ] in het manifest

De activity wordt opnieuw gemaakt.

</details>

<details>
<summary>Wat geeft apply terug?</summary>

- [x] het object zelf
- [ ] de laatste regel
- [ ] Unit

Handig om een object meteen in te stellen.

</details>
