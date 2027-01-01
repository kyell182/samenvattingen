# Hoofdstuk 6: Broadcasts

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

## Normaal of geordend

| | Normaal | Geordend |
|---|---|---|
| Sturen | `sendBroadcast` | `sendOrderedBroadcast(intent, null)` |
| Aflevering | asynchroon, tegelijk | een na een |
| Volgorde | onbepaald | `android:priority`, hoger eerst |
| Tegenhouden | nee | `abortBroadcast()` |

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="broadcast" />

## Receiver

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

## Dynamisch registreren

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

## Statisch registreren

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

## Zelf sturen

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

## Overal uitloggen (voorbeeld uit het boek)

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

## Higher-order functions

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

## Typische fouten

- Niet afmelden.
- Zwaar werk in `onReceive`.
- Statische receiver voor een impliciete broadcast die niet meer mag.
