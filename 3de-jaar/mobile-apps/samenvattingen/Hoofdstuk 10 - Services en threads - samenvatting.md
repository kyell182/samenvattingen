# Hoofdstuk 10: Services en threads

> **In gewone woorden:** De main thread is de ober die alle tafels bedient. Laat je hem zelf koken, dan wacht iedereen. Zwaar werk gaat naar de keuken (worker thread), en via de Handler komt het bord terug. Een service is werk dat doorgaat als het scherm al weg is.

## Service

Component voor werk **zonder scherm**, dat doorloopt als de gebruiker een andere app gebruikt (muziek, download). Ze leeft in het proces van de app en maakt **geen eigen thread**.

## Threads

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

## Handler-mechanisme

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

## AsyncTask (verouderd)

| Methode | Thread |
|---|---|
| `onPreExecute` | main |
| `doInBackground` | worker |
| `onProgressUpdate` | main (na `publishProgress`) |
| `onPostExecute` | main |

`AsyncTask<Params, Progress, Result>`, starten met `execute()`.

## Gestarte service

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

## Gebonden service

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

## Lifecycle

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

## Foreground service en IntentService

- **Foreground service:** `startForeground(id, melding)`, blijvende melding, wordt niet zomaar gestopt. Permissie `FOREGROUND_SERVICE` en op recente versies een `foregroundServiceType`.
- Achtergrondservices worden sinds Android 8 beperkt.
- **IntentService:** eigen worker thread, stopt vanzelf, `onHandleIntent` (verouderd; gebruik WorkManager).

Niet te kennen: 10.6.

## Typische fouten

- Zwaar werk rechtstreeks in `onStartCommand`.
- UI wijzigen vanuit een worker.
- Service niet in het manifest: er gebeurt niets.
- `stopSelf` vergeten.
