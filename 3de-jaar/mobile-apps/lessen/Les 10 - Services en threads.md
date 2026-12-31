# Les 10: Services en threads

Deze les legt hoofdstuk 10 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 10](../samenvattingen/Hoofdstuk%2010%20-%20Services%20en%20threads%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen waarvoor een service dient en waarvoor niet;
- het werk van de main thread scheiden van worker threads;
- het berichtenmechanisme met Handler en Looper uitleggen;
- gestarte, gebonden en foreground services gebruiken;
- de lifecycle van een service bespreken.

## De route door deze les

```mermaid
flowchart LR
    A["Threads<br/>1 en 2"]:::app --> B["Terug naar de UI<br/>3 en 4"]:::ok --> C["Services<br/>5 tot 8"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Een probleem met twee kanten

Je muziek moet doorspelen als je naar een andere app gaat, en een download mag het scherm niet bevriezen. Dat zijn twee verschillende vragen.

```mermaid
flowchart TB
    Q{"Moet het werk doorgaan<br/>zonder scherm?"}
    Q -->|ja| S["Service of WorkManager"]:::ok
    Q -->|nee| T{"Duurt het langer<br/>dan een beeld?"}
    T -->|ja| W["thread of coroutine"]:::let
    T -->|nee| G["gewone code"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

- **Service:** mag het werk doorgaan zonder scherm?
- **Thread:** kan het werk naast de UI lopen?

> [!WARNING]
> Een service maakt **geen** eigen thread. Haar code draait op de main thread en in het proces van je app.

## 2. De main thread en threads maken

Android tekent het scherm en verwerkt elke tik op een thread: de **main thread** of **UI thread**.

Rekenvoorbeeld: bij 60 beelden per seconde is er 1000 / 60 = 16,7 ms per beeld. Duurt een klikactie 3 seconden, dan vallen 180 beelden weg en lijkt de app vast te zitten. Reageert ze 5 seconden niet, dan toont Android **ANR** (Application Not Responding).

```mermaid
gantt
    title Lang werk op de main thread of ernaast
    dateFormat X
    axisFormat %s s
    section Fout
    UI reageert        :0, 1
    download blokkeert :crit, 1, 4
    section Juist
    UI blijft reageren :0, 4
    download in worker :active, 1, 4
```

Drie manieren om een thread te starten:

```kotlin
class Download : Thread() {
    override fun run() { /* werk */ }
}
Download().start()

Thread(Runnable { /* werk */ }).start()

thread { /* werk */ }          // Kotlin, start meteen
```

`start()` maakt een nieuwe thread. `run()` rechtstreeks aanroepen doet het werk op de huidige thread.

## 3. De UI aanpassen vanuit een worker

Enkel de main thread mag aan de views. Anders krijg je `CalledFromWrongThreadException`, omdat de UI niet **thread-safe** is: twee threads die tegelijk tekenen geven chaos.

```mermaid
flowchart LR
    W["worker thread"]:::let -->|rechtstreeks| V["TextView"]:::fout
    W -->|bericht| M["main thread"]:::ok --> V2["TextView"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

![Handler, MessageQueue en Looper](./assets/handler.svg)

| Onderdeel | Rol | Aantal |
| :-- | :-- | :-- |
| `Message` | het pakketje: `what`, `arg1`, `arg2`, `obj` | per bericht |
| `Handler` | verstuurt en verwerkt | zoveel je wil |
| `MessageQueue` | wachtrij | een per thread |
| `Looper` | haalt berichten eruit in een eindeloze lus | een per thread |

```mermaid
sequenceDiagram
    participant W as Worker
    participant H as Handler van main
    participant Q as MessageQueue
    participant L as Looper
    W->>H: sendMessage(msg)
    H->>Q: in de wachtrij
    loop altijd
      L->>Q: volgende bericht
    end
    L->>H: handleMessage(msg), op de main thread
    H->>H: textView aanpassen
```

```kotlin
private val UPDATE_TEKST = 1

private val handler = object : Handler(Looper.getMainLooper()) {
    override fun handleMessage(msg: Message) {
        when (msg.what) {
            UPDATE_TEKST -> binding.tekst.text = "Klaar"
        }
    }
}

binding.knop.setOnClickListener {
    thread {
        Thread.sleep(2000)                 // zwaar werk
        val msg = Message()
        msg.what = UPDATE_TEKST
        handler.sendMessage(msg)
    }
}
```

Kortere vormen van hetzelfde: `runOnUiThread { }`, `handler.post { }` en `view.post { }`.

<details>
<summary>Wat zorgt dat handleMessage op de main thread draait?</summary>

- [ ] Het Message-object
- [x] De Handler hoort bij de Looper van de main thread
- [ ] thread { }

De Looper van die thread voert de berichten uit.

</details>

## 4. AsyncTask

Een verpakking rond hetzelfde mechanisme: je overschrijft methoden en Android kiest de thread.

```mermaid
flowchart LR
    A["onPreExecute<br/>main"]:::app --> B["doInBackground<br/>worker"]:::let --> D["onPostExecute<br/>main"]:::app
    B -->|publishProgress| C["onProgressUpdate<br/>main"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class DownloadTaak : AsyncTask<String, Int, Boolean>() {
    override fun onPreExecute() = toonBalk()
    override fun doInBackground(vararg url: String): Boolean {
        for (p in 0..100 step 10) publishProgress(p)
        return true
    }
    override fun onProgressUpdate(vararg p: Int?) = zetBalk(p[0] ?: 0)
    override fun onPostExecute(gelukt: Boolean) = verbergBalk()
}
DownloadTaak().execute("https://...")
```

De drie types zijn **Params, Progress, Result**. AsyncTask is sinds Android 11 **verouderd**; gebruik coroutines (hoofdstuk 11). Ken ze wel, ze staan in de cursus.

## 5. Een service starten en stoppen

```kotlin
class DownloadService : Service() {
    override fun onCreate() { super.onCreate() }
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        thread {
            download()
            stopSelf()
        }
        return super.onStartCommand(intent, flags, startId)
    }
    override fun onBind(intent: Intent): IBinder? = null
    override fun onDestroy() { super.onDestroy() }
}
```

```xml
<service android:name=".DownloadService" android:enabled="true" android:exported="false" />
```

```kotlin
startService(Intent(this, DownloadService::class.java))
stopService(Intent(this, DownloadService::class.java))
```

| Terugkeerwaarde van onStartCommand | Na stoppen door het systeem |
| :-- | :-- |
| `START_NOT_STICKY` | niet opnieuw starten |
| `START_STICKY` | opnieuw, zonder de intent |
| `START_REDELIVER_INTENT` | opnieuw, met de laatste intent |

## 6. Een gebonden service

Bij starten geef je een opdracht en hoor je niets meer. Wil de activity de service **aansturen** (voortgang opvragen), dan **bind** je.

```mermaid
sequenceDiagram
    participant A as Activity
    participant S as Systeem
    participant D as DownloadService
    A->>S: bindService(intent, verbinding)
    S->>D: onCreate, onBind
    D-->>S: IBinder
    S->>A: onServiceConnected(binder)
    A->>D: binder.startDownload()
    A->>D: binder.voortgang()
    A->>S: unbindService
    S->>D: onUnbind, onDestroy
```

```kotlin
// in de service
inner class DownloadBinder : Binder() {
    fun start() { }
    fun voortgang(): Int = 0
}
private val binder = DownloadBinder()
override fun onBind(intent: Intent): IBinder = binder

// in de activity
private val verbinding = object : ServiceConnection {
    override fun onServiceConnected(naam: ComponentName, service: IBinder) {
        (service as DownloadService.DownloadBinder).start()
    }
    override fun onServiceDisconnected(naam: ComponentName) {}
}

bindService(Intent(this, DownloadService::class.java), verbinding, Context.BIND_AUTO_CREATE)
unbindService(verbinding)
```

## 7. De lifecycle van een service

```mermaid
stateDiagram-v2
    [*] --> Gemaakt : onCreate
    Gemaakt --> Gestart : onStartCommand
    Gemaakt --> Gebonden : onBind
    Gestart --> Gestart : nog eens startService
    Gestart --> [*] : stopService of stopSelf, onDestroy
    Gebonden --> [*] : laatste unbind, onDestroy
```

- `onCreate` loopt een keer, `onStartCommand` bij **elke** start.
- Er is maar **een** instantie.
- Gestart **en** gebonden: pas weg na `stopService` **en** `unbindService`.

<details>
<summary>Je roept startService driemaal aan. Hoe vaak lopen onCreate en onStartCommand?</summary>

- [ ] 3 en 3
- [ ] 1 en 1
- [x] 1 en 3

De service bestaat al na de eerste keer.

</details>

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="service-lifecycle" />

## 8. Foreground service en IntentService

Achtergrondservices worden sinds Android 8 snel gestopt. Een **foreground service** toont een blijvende melding en mag doorwerken, omdat de gebruiker het ziet.

```mermaid
flowchart LR
    B["gewone service<br/>onzichtbaar"]:::fout -->|systeem stopt ze| X["weg"]:::fout
    F["foreground service<br/>met melding"]:::ok -->|blijft| Y["muziek, navigatie"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
override fun onCreate() {
    super.onCreate()
    val melding = NotificationCompat.Builder(this, "werk")
        .setContentTitle("Bezig met downloaden")
        .setSmallIcon(R.drawable.ic_download)
        .build()
    startForeground(1, melding)
}
```

Nodig: de permissie `FOREGROUND_SERVICE`, en op recente versies ook een `foregroundServiceType` met bijhorende permissie.

**IntentService** regelt zelf een worker thread en stopt vanzelf na het werk (`onHandleIntent`). Ze is verouderd; gebruik WorkManager of een service met coroutines.

Sectie 10.6 (gevorderde generics) moet je niet kennen.

## Test jezelf

<details>
<summary>Op welke thread draait de code van een service standaard?</summary>

- [x] de main thread
- [ ] een eigen thread
- [ ] in een ander proces

Zwaar werk zet je zelf in een thread.

</details>

<details>
<summary>Welke component haalt berichten uit de wachtrij?</summary>

- [ ] Handler
- [x] Looper
- [ ] Message

Een per thread.

</details>

<details>
<summary>Hoe stopt een service zichzelf?</summary>

- [x] stopSelf()
- [ ] finish()
- [ ] unbind()

finish hoort bij een activity.

</details>
