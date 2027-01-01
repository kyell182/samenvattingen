# Hoofdstuk 3: Activity en Intent

> **In gewone woorden:** Een activity is een scherm, een intent is een briefje aan Android met de vraag 'doe dit'. Het systeem leest het briefje en zet het juiste scherm bovenop de stapel.

## Activity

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

## Toast, menu, afsluiten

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

## Intent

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

## Data doorgeven

```kotlin
intent.putExtra("naam", "An")                       // heen
val naam = intent.getStringExtra("naam")            // String?
val n = intent.getIntExtra("leeftijd", 0)           // standaardwaarde
```

**Uitleg**

- **Inpakken:** `putExtra` bewaart een waarde onder een sleutel in de intent.
- **Uitpakken:** dezelfde sleutel gebruiken. Ontbreekt ze, dan krijg je `null` of de standaardwaarde (0).

### Resultaat terugkrijgen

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

## Back stack

LIFO-stapel van activities in een **task**. Starten = push, terug of `finish()` = pop.

## Lifecycle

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

## Draaien en bewaren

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

## Launch modes

| Mode | Gedrag |
|---|---|
| `standard` | altijd een nieuwe instantie |
| `singleTop` | hergebruik als ze bovenaan staat (`onNewIntent`) |
| `singleTask` | hergebruik in de task en verwijder wat erboven ligt |
| `singleInstance` | alleen in een eigen task |

## Standaardfuncties en companion object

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

## Typische fouten

- Activity niet in het manifest.
- Verschillende sleutel bij `putExtra` en `getExtra`.
- `DEFAULT` vergeten in de intent filter.
- Geen `super` in een lifecycle-methode.
