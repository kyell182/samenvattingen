# Les 9: Multimedia en notificaties

Deze les legt hoofdstuk 9 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 9](../samenvattingen/Hoofdstuk%209%20-%20Multimedia%20en%20notificaties%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- een notificatie met kanaal en klikactie maken;
- uitleggen wat een PendingIntent is;
- een foto nemen of uit het album kiezen;
- geluid en video afspelen.

## De route door deze les

```mermaid
flowchart LR
    A["Notificaties<br/>1 tot 3"]:::app --> B["Camera en album<br/>4 en 5"]:::ok --> C["Audio en video<br/>6"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Waarom notificaties?

Je app staat niet op het scherm, maar er is iets te melden: een bericht, een voltooide download. Een **notificatie** verschijnt als icoon in de statusbalk en als kaart in het meldingenpaneel.

```mermaid
flowchart LR
    A["App op de achtergrond"]:::app -->|notify| M["NotificationManager"]:::sleutel --> S["statusbalk en paneel"]:::ok --> U["gebruiker tikt"]:::let --> O["app opent op het juiste scherm"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 2. Kanaal, bouwen, tonen

Omdat apps misbruik maakten van meldingen, moet sinds Android 8 elke melding in een **kanaal** zitten. De gebruiker regelt per kanaal wat mag.

```mermaid
flowchart TB
    APP["Berichtenapp"]:::app --> C1["kanaal Berichten<br/>met geluid"]:::ok
    APP --> C2["kanaal Reclame<br/>stil, uitgeschakeld door gebruiker"]:::fout
    C1 --> N1["melding 1"]:::let
    C1 --> N2["melding 2"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Belang | Gedrag |
| :-- | :-- |
| `IMPORTANCE_HIGH` | geluid en pop-up |
| `IMPORTANCE_DEFAULT` | geluid |
| `IMPORTANCE_LOW` | stil |
| `IMPORTANCE_MIN` | enkel in het paneel |

Na het aanmaken kan je het belang niet meer vanuit code wijzigen; de gebruiker wel.

```kotlin
val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

// 1. kanaal
val kanaal = NotificationChannel("berichten", "Berichten", NotificationManager.IMPORTANCE_DEFAULT)
manager.createNotificationChannel(kanaal)

// 2. bouwen
val melding = NotificationCompat.Builder(this, "berichten")
    .setContentTitle("Nieuw bericht")
    .setContentText("An: ben je er morgen?")
    .setSmallIcon(R.drawable.ic_bericht)
    .build()

// 3. tonen, met een nummer
manager.notify(1, melding)
```

Hetzelfde nummer opnieuw gebruiken **vervangt** de melding. `manager.cancel(1)` haalt ze weg.

Vanaf Android 13 heb je ook de runtime-permissie `POST_NOTIFICATIONS` nodig.

### Meer dan een regel tekst

```kotlin
.setStyle(NotificationCompat.BigTextStyle().bigText(langeTekst))
.setStyle(NotificationCompat.BigPictureStyle().bigPicture(foto))
```

<details>
<summary>Een melding verschijnt niet op Android 13, zonder crash. Wat ontbreekt waarschijnlijk?</summary>

- [ ] Een Service
- [ ] Een ContentProvider
- [x] Het kanaal of de toestemming POST_NOTIFICATIONS

Zonder beide toont Android niets.

</details>

## 3. PendingIntent: de klikactie

Wanneer de gebruiker tikt, draait je app misschien niet meer. Je geeft het systeem daarom een intent die het **later zelf** mag uitvoeren.

![PendingIntent](./assets/pendingintent.svg)

```mermaid
sequenceDiagram
    participant A as Jouw app
    participant S as Systeem
    participant U as Gebruiker
    A->>S: melding met PendingIntent
    Note over A: app mag intussen gestopt zijn
    U->>S: tikt op de melding
    S->>A: voert de intent uit namens jouw app
```

```kotlin
val intent = Intent(this, BerichtActivity::class.java)
val pi = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE)

NotificationCompat.Builder(this, "berichten")
    .setContentIntent(pi)
    .setAutoCancel(true)        // melding verdwijnt na de tik
```

| Methode | Start |
| :-- | :-- |
| `getActivity` | een scherm |
| `getService` | een service |
| `getBroadcast` | een broadcast |

De parameters: context, een requestcode om PendingIntents te onderscheiden, de intent en vlaggen.

| Vlag | Betekenis |
| :-- | :-- |
| `FLAG_IMMUTABLE` | de ontvanger mag de intent niet aanpassen |
| `FLAG_MUTABLE` | wel aanpasbaar |
| `FLAG_ONE_SHOT` | maar een keer bruikbaar |
| `FLAG_UPDATE_CURRENT` | bestaande bijwerken met nieuwe extras |

Sinds Android 12 is `IMMUTABLE` of `MUTABLE` verplicht; het boek geeft `0` mee, wat vandaag crasht.

## 4. Een foto nemen

De camera is een **andere app**. Die mag niet in jouw privemap schrijven. Je geeft ze tijdelijk toegang tot precies een bestand met een **FileProvider**.

```mermaid
sequenceDiagram
    participant A as Jouw app
    participant F as FileProvider
    participant C as Camera-app
    A->>A: maak leeg bestand in cache
    A->>F: getUriForFile
    F-->>A: content://...
    A->>C: TakePicture(uri)
    C->>F: schrijft de foto via de uri
    C-->>A: gelukt
    A->>A: toon de foto
```

```xml
<provider
    android:name="androidx.core.content.FileProvider"
    android:authorities="${applicationId}.fileprovider"
    android:exported="false"
    android:grantUriPermissions="true">
    <meta-data
        android:name="android.support.FILE_PROVIDER_PATHS"
        android:resource="@xml/paden" />
</provider>
```

```xml
<!-- res/xml/paden.xml -->
<paths>
    <cache-path name="fotos" path="." />
</paths>
```

```kotlin
private lateinit var uri: Uri

private val neemFoto = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
    if (ok) binding.foto.setImageURI(uri)
}

fun maakFoto() {
    val bestand = File(externalCacheDir ?: cacheDir, "foto.jpg")
    uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", bestand)
    neemFoto.launch(uri)
}
```

Grote foto's kunnen liggend staan; in de EXIF-gegevens staat hoe je ze moet draaien.

## 5. Een foto uit het album

```mermaid
flowchart LR
    K["knop"]:::app --> P["systeemkiezer"]:::sleutel --> U["content:// uri van<br/>de gekozen foto"]:::let --> I["ImageView"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
private val kies = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
    if (uri != null) binding.foto.setImageURI(uri)
}

kies.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
```

De gebruiker kiest zelf, en je krijgt enkel die ene foto. Daarom is er **geen permissie** nodig. Controleer op `null`: de gebruiker kan annuleren.

## 6. Audio en video

### MediaPlayer is een toestandsmachine

```mermaid
stateDiagram-v2
    [*] --> Idle : new
    Idle --> Initialized : setDataSource
    Initialized --> Prepared : prepare
    Prepared --> Started : start
    Started --> Paused : pause
    Paused --> Started : start
    Started --> Idle : reset
    Idle --> [*] : release
```

Een methode in de verkeerde toestand geeft een fout. `start` voor `prepare` werkt dus niet.

```kotlin
private val speler = MediaPlayer()

fun laad() {
    val bestand = assets.openFd("muziek.mp3")
    speler.setDataSource(bestand.fileDescriptor, bestand.startOffset, bestand.length)
    speler.prepare()
}

fun speel() { if (!speler.isPlaying) speler.start() }
fun pauze() { if (speler.isPlaying) speler.pause() }

override fun onDestroy() {
    super.onDestroy()
    speler.stop()
    speler.release()      // geeft het geheugen en de hardware vrij
}
```

Een bestand in `res/raw` gaat nog korter: `MediaPlayer.create(this, R.raw.ping).start()`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="mediaplayer" />

### Video

`VideoView` is een view die intern een MediaPlayer gebruikt.

```kotlin
val uri = Uri.parse("android.resource://$packageName/${R.raw.film}")
binding.video.setVideoURI(uri)
binding.video.start()
// pause(), resume(), suspend() om vrij te geven
```

Voor veeleisende toepassingen gebruik je vandaag **ExoPlayer** (Media3).

Secties 9.5 (infix) en 9.6 (Git) moet je niet kennen.

## Test jezelf

<details>
<summary>Wanneer wordt een PendingIntent uitgevoerd?</summary>

- [x] later, door een ander, namens jouw app
- [ ] meteen
- [ ] nooit

Bijvoorbeeld bij een tik op een melding.

</details>

<details>
<summary>Waarom gebruik je een FileProvider voor de camera?</summary>

- [ ] Om de foto te verkleinen
- [x] Zodat de camera-app veilig in een bestand van jouw app kan schrijven
- [ ] Om geen kanaal te moeten maken

Een file-pad delen mag niet.

</details>

<details>
<summary>Welke methode geeft een MediaPlayer definitief vrij?</summary>

- [x] release
- [ ] pause
- [ ] reset

Roep ze op als je klaar bent.

</details>
