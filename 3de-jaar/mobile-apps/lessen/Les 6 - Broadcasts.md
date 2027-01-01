# Les 6: Broadcasts

Deze les legt hoofdstuk 6 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 6](../samenvattingen/Hoofdstuk%206%20-%20Broadcasts%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- het broadcast-mechanisme uitleggen;
- normale en geordende broadcasts onderscheiden;
- een receiver dynamisch en statisch registreren en de beperkingen kennen;
- zelf een broadcast sturen en "overal uitloggen" bouwen;
- higher-order functions en inline gebruiken.

## De route door deze les

```mermaid
flowchart LR
    A["Het idee<br/>1 en 2"]:::app --> B["Ontvangen<br/>3 en 4"]:::ok --> C["Versturen<br/>5 en 6"]:::let --> D["Higher-order<br/>functions<br/>7"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Welk probleem lost een broadcast op?

Veel apps willen weten dat het netwerk wegviel, dat de batterij bijna leeg is of dat het toestel opgestart is. Als elke app dat om de seconde zou vragen, was de batterij snel leeg.

Android draait het om: wie iets meldt, **zendt**; wie het wil weten, **abonneert** zich.

```mermaid
flowchart LR
    S["Zender<br/>systeem of app"]:::app -->|"Intent met action"| M["Broadcast-systeem"]:::sleutel
    M --> R1["receiver van app 1<br/>abonnee"]:::ok
    M --> R2["receiver van app 2<br/>abonnee"]:::ok
    M -.-> R3["app 3<br/>niet geabonneerd"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Dat patroon heet **publish/subscribe**. De zender weet niet wie luistert.

| Systeembroadcast | Betekenis |
| :-- | :-- |
| `ACTION_TIME_TICK` | een minuut voorbij |
| `ACTION_BATTERY_LOW` | batterij bijna leeg |
| `ACTION_AIRPLANE_MODE_CHANGED` | vliegtuigstand aan of uit |
| `ACTION_BOOT_COMPLETED` | toestel is opgestart |

## 2. Normaal of geordend

![Normale en geordende broadcast](./assets/broadcast.svg)

```mermaid
sequenceDiagram
    participant Z as Zender
    participant H as Receiver prioriteit 100
    participant L as Receiver prioriteit 50
    Note over Z,L: Geordende broadcast
    Z->>H: ontvangt eerst
    alt laat door
      H->>L: daarna
    else abortBroadcast
      Note over L: krijgt niets
    end
```

| | Normaal | Geordend |
| :-- | :-- | :-- |
| Methode | `sendBroadcast` | `sendOrderedBroadcast` |
| Verloop | asynchroon, "tegelijk" | synchroon, een na een |
| Volgorde | onbepaald | volgens `android:priority` |
| Tegenhouden | niet mogelijk | `abortBroadcast()` |
| Sterkte | snel | controle |

<details>
<summary>Een sms-filter wil ongewenste berichten tegenhouden voor anderen ze zien. Welk type is nodig?</summary>

- [ ] normaal
- [ ] maakt niet uit
- [x] geordend

Enkel een geordende broadcast kan onderbroken worden.

</details>

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="broadcast" />

## 3. Ontvangen: dynamisch registreren

Een receiver is een klasse met een methode `onReceive`.

```kotlin
class TijdReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Toast.makeText(context, "Een minuut verder", Toast.LENGTH_SHORT).show()
    }
}
```

**Dynamisch** betekent: in code aanmelden, en weer afmelden.

```kotlin
private val receiver = TijdReceiver()

override fun onStart() {
    super.onStart()
    val filter = IntentFilter(Intent.ACTION_TIME_TICK)
    registerReceiver(receiver, filter)
}

override fun onStop() {
    super.onStop()
    unregisterReceiver(receiver)
}
```

```mermaid
flowchart LR
    A["onStart<br/>registerReceiver"]:::ok --> B["onReceive<br/>zolang zichtbaar"]:::app --> C["onStop<br/>unregisterReceiver"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Vergeet je af te melden, dan houdt het systeem je activity vast: een geheugenlek.

## 4. Ontvangen: statisch registreren

**Statisch** betekent: in het manifest. De receiver werkt dan ook als de app niet draait.

```xml
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

<receiver android:name=".BootReceiver" android:exported="false">
    <intent-filter>
        <action android:name="android.intent.action.BOOT_COMPLETED" />
    </intent-filter>
</receiver>
```

### Waarom is dit beperkt?

Vroeger startte bij elke gebeurtenis elke app met een statische receiver. Tientallen apps werden zo tegelijk wakker, ook kwaadaardige.

```mermaid
flowchart TB
    Q{"Sinds Android 8:<br/>is de broadcast impliciet?<br/>aan iedereen gericht"} -->|nee, aan jouw app| J["statisch mag"]:::ok
    Q -->|ja| U{"Staat ze op de<br/>uitzonderingslijst?<br/>bv. BOOT_COMPLETED"}
    U -->|ja| J
    U -->|nee| D["enkel dynamisch"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| | Dynamisch | Statisch |
| :-- | :-- | :-- |
| Waar | in code | in het manifest |
| Actief | zolang geregistreerd | ook zonder draaiende app |
| Impliciete broadcasts | allemaal | enkel uitzonderingen |

### Regels voor onReceive

`onReceive` draait op de **main thread** en de receiver leeft maar even. Geen lang werk, geen eigen threads: die kunnen sterven zodra de methode klaar is. Moet er veel gebeuren, start dan een service of plan het met WorkManager.

> [!NOTE]
> **Extra:** sinds Android 14 geef je bij dynamisch registreren van een eigen broadcast mee of andere apps ze mogen sturen: `ContextCompat.registerReceiver(this, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)`.

<details>
<summary>Wat mag niet in onReceive?</summary>

- [ ] Een Toast tonen
- [x] Een download van 30 seconden
- [ ] De intent lezen

Ze draait op de main thread en moet kort zijn.

</details>

## 5. Zelf een broadcast sturen

```kotlin
const val ACTIE_NIEUW = "be.vives.demo.NIEUW_BERICHT"

val intent = Intent(ACTIE_NIEUW)
intent.setPackage(packageName)          // enkel naar mijn eigen app
intent.putExtra("tekst", "Hallo")
sendBroadcast(intent)                   // of sendOrderedBroadcast(intent, null)
```

```xml
<receiver android:name=".BerichtReceiver" android:exported="false">
    <intent-filter android:priority="100">
        <action android:name="be.vives.demo.NIEUW_BERICHT" />
    </intent-filter>
</receiver>
```

`setPackage` maakt de broadcast gericht. Daardoor bereikt ze ook een statische receiver, en kunnen andere apps niet meeluisteren.

## 6. Voorbeeld uit het boek: overal uitloggen

De server meldt dat iemand elders inlogde. Waar de gebruiker ook zit, er moet een dialoog komen en daarna het loginscherm.

```mermaid
flowchart TB
    B["broadcast FORCE_OFFLINE"]:::app --> R["receiver in BaseActivity<br/>enkel de zichtbare activity"]:::ok
    R --> D["AlertDialog<br/>niet wegklikbaar"]:::let
    D --> F["alle activities finish()"]:::fout
    F --> L["start LoginActivity"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```mermaid
classDiagram
    class BaseActivity {
      <<open>>
      +onResume() registreert
      +onPause() meldt af
    }
    BaseActivity <|-- MainActivity
    BaseActivity <|-- ProfielActivity
    BaseActivity --> ActivityLijst : houdt alle schermen bij
```

```kotlin
open class BaseActivity : AppCompatActivity() {
    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) = toonUitlogDialoog()
    }

    override fun onResume() {
        super.onResume()
        ContextCompat.registerReceiver(this, receiver,
            IntentFilter("be.vives.demo.FORCE_OFFLINE"), ContextCompat.RECEIVER_NOT_EXPORTED)
    }

    override fun onPause() {
        super.onPause()
        unregisterReceiver(receiver)
    }
}
```

Door de registratie in `onResume` en `onPause` reageert altijd precies **een** scherm: het voorste. Alle andere schermen erven van `BaseActivity`, dus de code staat maar een keer.

## 7. Kotlin: higher-order functions

Een **higher-order function** krijgt een functie als parameter of geeft er een terug. Het type van een functie schrijf je als `(parametertypes) -> resultaattype`.

```mermaid
flowchart LR
    A["100, 80"]:::app --> H["bereken(a, b, bewerking)"]:::sleutel
    P["plus"]:::ok --> H
    M["min"]:::let --> H
    H --> R["180 of 20"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
fun bereken(a: Int, b: Int, bewerking: (Int, Int) -> Int): Int = bewerking(a, b)

fun plus(a: Int, b: Int) = a + b

bereken(100, 80, ::plus)              // functiereferentie
bereken(100, 80) { x, y -> x - y }    // lambda
```

Het voordeel: het vaste deel schrijf je een keer, het variabele deel geef je mee. Zo werken `filter`, `map` en `apply` ook.

```kotlin
// een eigen versie van apply
fun StringBuilder.bouw(blok: StringBuilder.() -> Unit): StringBuilder {
    blok()
    return this
}
StringBuilder().bouw { append("a"); append("b") }
```

`StringBuilder.() -> Unit` betekent: binnen het blok is de StringBuilder `this`.

### inline

Elke lambda wordt bij het uitvoeren een object. In een lus van duizenden aanroepen kost dat geheugen. Met `inline` plakt de compiler de code op de plaats van de oproep.

```mermaid
flowchart LR
    subgraph G["gewone functie"]
      a["oproep"]:::app --> b["lambda wordt een object"]:::fout --> c["sprong naar de functie"]:::fout
    end
    subgraph I["inline functie"]
      d["oproep"]:::app --> e["code staat er rechtstreeks"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
inline fun meet(blok: () -> Unit) {
    val start = System.currentTimeMillis()
    blok()
    Log.d("meet", "${System.currentTimeMillis() - start} ms")
}
```

Secties 6.5.3 (noinline, crossinline) en 6.6 (Git) moet je niet kennen.

## Test jezelf

<details>
<summary>Welke methode moet een BroadcastReceiver implementeren?</summary>

- [ ] onStart
- [ ] onBind
- [x] onReceive

Daar komt de intent binnen.

</details>

<details>
<summary>Welk type functie is `(String) -> Int`?</summary>

- [x] Neemt een String, geeft een Int
- [ ] Neemt een Int, geeft een String
- [ ] Geeft niets terug

Links de parameters, rechts het resultaat.

</details>

<details>
<summary>Waarom meld je een dynamische receiver af?</summary>

- [ ] Anders compileert de app niet
- [x] Om geheugenlekken en onnodig werk te vermijden
- [ ] Om de broadcast tegen te houden

Registreren en afmelden horen samen.

</details>
