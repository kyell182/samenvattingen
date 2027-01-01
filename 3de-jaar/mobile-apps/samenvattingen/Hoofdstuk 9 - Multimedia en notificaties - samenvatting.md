# Hoofdstuk 9: Multimedia en notificaties

> **In gewone woorden:** Een notificatie is een briefje op het prikbord van de gsm. Een PendingIntent is de ondertekende volmacht die eraan hangt: wie erop tikt, mag namens jouw app het scherm openen.

## Notificaties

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

## PendingIntent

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

## Camera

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

## Album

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

## Audio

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

## Video

```kotlin
video.setVideoURI(Uri.parse("android.resource://$packageName/${R.raw.film}"))
video.start(); video.pause(); video.resume(); video.suspend()
```

**Uitleg**

- **Bron:** het `android.resource://`-adres wijst naar het filmpje in `res/raw`.
- **Bedienen:** met `start`, `pause`, `resume` en `suspend` om vrij te geven.

`VideoView` gebruikt intern een MediaPlayer. Uitgebreider: ExoPlayer (Media3).

Niet te kennen: 9.5 en 9.6.

## Typische fouten

- Geen kanaal of toestemming: melding verschijnt niet.
- Geen klein icoon: crash.
- Vlag vergeten bij PendingIntent: crash op Android 12+.
- `start()` voor `prepare()`.
