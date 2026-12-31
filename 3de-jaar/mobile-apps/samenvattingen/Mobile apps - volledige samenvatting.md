# Mobile apps: volledige samenvatting

## Hoofdstuk 1: Eerste app

### Android

- Besturingssysteem van Google op basis van Linux, eerste versie 2008, open source.
- **Vier lagen** (onder naar boven): Linux kernel, system libraries en runtime (ART), application framework, applications.
- **Vier componenten:** Activity (scherm), Service (achtergrond), BroadcastReceiver (berichten), ContentProvider (data delen).

### Native, hybride, PWA

| Soort | Kern |
|---|---|
| Native | taal van het platform (Kotlin/Java, Swift); snel; twee keer bouwen |
| Hybride | web-app in een webview met native schil en plugins; een codebase; trager |
| PWA | website die zich als app gedraagt: installeerbaar, offline, meldingen |

### Project

| Bestand | Inhoud |
|---|---|
| `AndroidManifest.xml` | componenten, permissies, intent filters, icoon en naam |
| `MainActivity.kt` | erft van `AppCompatActivity`; `setContentView` laadt de layout |
| `res/layout/*.xml` | de schermen |
| `res/values/strings.xml` | teksten (vertaalbaar) |
| `build.gradle.kts` | SDK-versies en afhankelijkheden |

- `minSdk`: oudste ondersteunde versie. `targetSdk`: versie waarvoor getest. `compileSdk`: versie waartegen gecompileerd.
- **AndroidX:** bibliotheken los van het OS, backward compatible.

### Bouwen

Kotlin/Java, dan Java-bytecode, dan **DEX-bytecode**, in de **APK**. ART voert uit en maakt machinecode.

### Logging

`Log.v`, `Log.d`, `Log.i`, `Log.w`, `Log.e` (oplopende ernst), bekijken in **LogCat**: `Log.d("MainActivity", "gestart")`.

## Hoofdstuk 2: Kotlin

### Basis

```kotlin
val vast = 1              // niet opnieuw toewijzen
var teller: Int = 0       // wel
fun som(a: Int, b: Int = 0): Int = a + b
"Dag $naam, ${naam.length} letters"
```

### Controlestructuren

```kotlin
val max = if (a > b) a else b
val oordeel = when {
    punten >= 16 -> "goed"
    punten >= 10 -> "geslaagd"
    else -> "niet geslaagd"
}
for (i in 0 until 10 step 2) { }   // 0..10 telt 10 mee, until niet
for (i in 10 downTo 1) { }
```

### OOP

```kotlin
open class Persoon(val naam: String)
class Student(naam: String, val nr: Int) : Persoon(naam)
interface Studeert { fun studeer() }
data class Gsm(val merk: String, val prijs: Int)
object Register { val lijst = mutableListOf<String>() }   // singleton
```

- Klassen en functies zijn standaard **final**; erven kan pas met `open`.
- Primaire constructor in de kop, `init` voor initialisatie, secundaire met `constructor(...) : this(...)`.
- Data class: `equals`, `hashCode`, `toString`, `copy` automatisch.

### Collecties en lambda's

```kotlin
val l = listOf("appel", "kiwi")          // alleen lezen
val m = mutableListOf("a")
val s = setOf(1, 2)
val map = mapOf("a" to 1)
l.filter { it.length > 4 }.map { it.uppercase() }
l.maxByOrNull { it.length }
l.any { it.startsWith("a") }             // ook all, count, sortedBy
```

### Null safety

| Syntax | Betekenis |
|---|---|
| `String?` | mag null zijn |
| `a?.b` | enkel als `a` niet null |
| `a ?: b` | `b` als `a` null is |
| `a!!` | "zeker niet null", anders NullPointerException |
| `a?.let { }` | blok enkel als niet null |

## Hoofdstuk 3: Activity en Intent

### Activity

Een scherm waarmee de gebruiker werkt. Erft van `AppCompatActivity`, staat in het manifest; de startactivity heeft `MAIN` en `LAUNCHER`.

View binding: `buildFeatures { viewBinding = true }`, dan `binding = ActivityMainBinding.inflate(layoutInflater)` en `setContentView(binding.root)`.

### Intent

| | Expliciet | Impliciet |
|---|---|---|
| Je noemt | de klasse | een actie (en data, categorie) |
| Voorbeeld | `Intent(this, B::class.java)` | `Intent(Intent.ACTION_VIEW, Uri.parse("https://vives.be"))` |
| Wie kiest | jij | het systeem, via intent filters |

Data heen: `putExtra` en `getStringExtra`. Terug: `registerForActivityResult`, in B `setResult` en `finish`.

### Back stack en toestanden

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

- Back stack: LIFO-stapel van activities in een task.
- Running (bovenaan), paused (deels zichtbaar), stopped (onzichtbaar), destroyed.
- `onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`, plus `onRestart`.
- Draaien: vernietigen en opnieuw maken. Bewaren met `onSaveInstanceState(Bundle)` of ViewModel.

### Launch modes

`standard` (altijd nieuw), `singleTop` (hergebruik als bovenaan), `singleTask` (hergebruik en wis erboven), `singleInstance` (eigen task).

### Standaardfuncties en companion object

`with(obj) { }` en `obj.run { }` geven de laatste regel terug; `obj.apply { }` geeft het object terug.

```kotlin
class B : AppCompatActivity() {
    companion object {                       // "statisch" in Kotlin
        fun start(context: Context, naam: String) {
            context.startActivity(Intent(context, B::class.java).putExtra("naam", naam))
        }
    }
}
```

## Hoofdstuk 4: UI

### Widgets

`TextView`, `Button`, `EditText` (`hint`, `inputType`), `ImageView`, `ProgressBar`, `AlertDialog`.

- Grootte: `wrap_content`, `match_parent`, of in `dp` (tekst in `sp`).
- `visibility`: `visible`, `invisible` (neemt plaats in), `gone` (niet).
- `gravity` = inhoud uitlijnen; `layout_gravity` = de view in zijn ouder.

### Layouts

| Layout | Werking |
|---|---|
| Frame | op elkaar |
| Linear | na elkaar, `orientation`, `layout_weight` |
| Relative | t.o.v. ouder of andere view |
| Constraint | met constraints, platte hierarchie |

Herbruiken: `<include layout="@layout/titel"/>` of een eigen widget (klasse die van een layout erft en ze zelf inflate).

### Lijsten

- **Adapter:** brug tussen data en view.
- **ListView:** `ArrayAdapter`, `getView`, hergebruik met `convertView` en ViewHolder (zelf).
- **RecyclerView:** `onCreateViewHolder`, `onBindViewHolder`, `getItemCount`; `LinearLayoutManager`, `GridLayoutManager`, `StaggeredGridLayoutManager`; klik-listener zelf in de adapter.

### lateinit

`private lateinit var adapter: FruitAdapter` wordt later gezet. Te vroeg gebruiken: `UninitializedPropertyAccessException`. Test met `::adapter.isInitialized`.

Niet te kennen: 4.8.2 (sealed class).

## Hoofdstuk 5: Fragment

### Wat

Herbruikbaar UI-blok met eigen layout en lifecycle binnen een activity. Nuttig voor tablets.

- Statisch: `FragmentContainerView` met `android:name`.
- Dynamisch: `supportFragmentManager.beginTransaction().replace(R.id.container, X()).addToBackStack(null).commit()`.

### Lifecycle

```mermaid
flowchart TB
    A[onAttach]:::let --> B[onCreate]:::app --> C[onCreateView]:::let --> D[onViewCreated]:::let --> E[onStart, onResume]:::ok
    E --> F[onPause, onStop]:::app --> G[onDestroyView]:::let --> H[onDestroy]:::fout --> I[onDetach]:::let
    G -.->|terug uit de back stack| C
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

`onAttach`, `onCreate`, `onCreateView`, `onViewCreated`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroyView`, `onDestroy`, `onDetach`.

`onActivityCreated` is deprecated: gebruik `onViewCreated`.

### Layout per schermgrootte

`res/layout/` en `res/layout-sw600dp/` (kleinste breedte vanaf 600 dp).

### Extension en operator

```kotlin
fun String.aantalLetters() = count { it.isLetter() }

data class Geld(val euro: Int) {
    operator fun plus(ander: Geld) = Geld(euro + ander.euro)
}
```

| Operator | Functie |
|---|---|
| `a + b` | `plus` |
| `a - b` | `minus` |
| `a * b` | `times` |
| `a[i]` | `get` |
| `a in b` | `b.contains(a)` |

## Hoofdstuk 6: Broadcasts

### Broadcasts

Berichten (Intent met actie) van systeem of apps; ontvangen met `BroadcastReceiver.onReceive`.

| | Normaal | Geordend |
|---|---|---|
| Verzending | `sendBroadcast` | `sendOrderedBroadcast` |
| Aflevering | tegelijk, asynchroon | na elkaar volgens prioriteit |
| Tegenhouden | nee | `abortBroadcast()` |

| | Dynamisch | Statisch |
|---|---|---|
| Registreren | `registerReceiver` in code | `<receiver>` in manifest |
| Actief | zolang de app draait | ook zonder draaiende app |
| Beperking | zelf `unregisterReceiver` | geen impliciete broadcasts sinds Android 8 (uitz. `BOOT_COMPLETED`) |

`onReceive` draait op de main thread: kort houden, geen threads starten.

Eigen broadcast: `sendBroadcast(Intent("com.example.MIJN_ACTIE").setPackage(packageName))`.

### Force logout (best practice)

Alle activities bijhouden in een lijst, een `BaseActivity` registreert in `onResume` een receiver en meldt ze af in `onPause`; bij de broadcast: dialoog, alles `finish()`, loginscherm starten.

### Higher-order functions

```kotlin
fun bereken(a: Int, b: Int, op: (Int, Int) -> Int) = op(a, b)
bereken(1, 2, ::plus)
bereken(1, 2) { x, y -> x + y }
```

`inline`: code van de lambda wordt op de plaats van aanroep ingevoegd.

Niet te kennen: 6.5.3 (noinline, crossinline) en 6.6 (Git).

## Hoofdstuk 7: Data persistentie

### Drie manieren

```mermaid
flowchart TB
    Q{Wat wil je bewaren?}
    Q -->|een paar losse waarden| P[SharedPreferences]:::let
    Q -->|een stuk tekst of bytes| F[Bestand]:::app
    Q -->|veel records, zoeken en sorteren| D[SQLite of Room]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Manier | Voor | Kern |
|---|---|---|
| Bestand | tekst, bytes | `openFileOutput`, `openFileInput` |
| SharedPreferences | instellingen (sleutel en waarde) | `getSharedPreferences` |
| SQLite | gestructureerde data | `SQLiteOpenHelper` |

### Bestand

```kotlin
openFileOutput("notitie", Context.MODE_PRIVATE).bufferedWriter().use { it.write(tekst) }
val tekst = openFileInput("notitie").bufferedReader().use { it.readText() }
```

`MODE_APPEND` voegt toe in plaats van overschrijven. `use` sluit de stream.

### SharedPreferences

```kotlin
val prefs = getSharedPreferences("instellingen", Context.MODE_PRIVATE)
prefs.edit().putString("naam", "Jan").apply()
val naam = prefs.getString("naam", "")
```

### SQLite

- `onCreate` (nieuw), `onUpgrade` (hoger versienummer).
- `insert`, `update`, `delete`, `query` met `ContentValues`; resultaat via `Cursor` (sluiten!).
- Gebruik `?` en `arrayOf(...)` tegen SQL-injectie.
- Transactie: `beginTransaction`, `setTransactionSuccessful`, `endTransaction`.

## Hoofdstuk 8: ContentProvider en permissies

### Permissies

```mermaid
flowchart TB
    A[Functie nodig]:::app --> C{Al toegestaan?}
    C -->|ja| U[Gebruik de functie]:::ok
    C -->|nee| V[Vraag de permissie]:::let
    V --> W{Gebruiker staat toe?}
    W -->|ja| U
    W -->|nee| X[Uitleggen en zonder verder werken]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Normal | Dangerous (runtime) |
|---|---|
| automatisch bij installatie | gebruiker geeft toestemming tijdens gebruik |
| `INTERNET` | camera, contacten, locatie, microfoon |

Altijd in het manifest. Runtime sinds Android 6: `checkSelfPermission`, dan `registerForActivityResult(RequestPermission())`.

### Data delen

```
App B  ->  ContentResolver  ->  content://authority/tabel/id  ->  ContentProvider (app A)  ->  data
```

```kotlin
contentResolver.query(uri, kolommen, selectie, argumenten, sortering)?.use { c ->
    while (c.moveToNext()) { val naam = c.getString(0) }
}
```

Eigen provider: erf van `ContentProvider`, implementeer `onCreate`, `query`, `insert`, `update`, `delete`, `getType`; `UriMatcher` onderscheidt URI's; registreer met `<provider android:authorities="..." android:exported="true">`.

### Kotlin

Generics: `class Doos<T>(val inhoud: T)`, `fun <T> eerste(l: List<T>): T = l[0]`.

Niet te kennen: 8.5.2 en 8.5.3 (delegatie, lazy).

## Hoofdstuk 9: Multimedia en notificaties

### Notificaties

1. Kanaal (vanaf Android 8): `NotificationChannel(id, naam, belang)`.
2. Bouwen: `NotificationCompat.Builder(this, id)` met `setContentTitle`, `setContentText`, `setSmallIcon`.
3. Tonen: `manager.notify(nummer, notificatie)`.
4. Klikactie: `setContentIntent(pendingIntent)`, `setAutoCancel(true)`.

Vanaf Android 13 runtime permissie `POST_NOTIFICATIONS`.

**PendingIntent:** Intent die later, door een ander, namens jouw app uitgevoerd wordt. `getActivity`, `getService`, `getBroadcast`.

### Camera en album

- Foto: bestand maken, `FileProvider.getUriForFile`, `ActivityResultContracts.TakePicture()`.
- Album: `ActivityResultContracts.PickVisualMedia()` of `GetContent()`.

### Audio en video

`MediaPlayer`: `setDataSource`, `prepare`, `start`, `pause`, `reset`, `release`. `VideoView`: `setVideoURI`, `start`.

Niet te kennen: 9.5 (infix) en 9.6 (Git).

## Hoofdstuk 10: Services en threads

### Service

Component voor lang werk zonder UI. Draait **standaard op de main thread** en in het proces van de app.

| | Gestart | Gebonden |
|---|---|---|
| Aanroep | `startService` | `bindService` |
| Callbacks | `onCreate`, `onStartCommand`, `onDestroy` | `onCreate`, `onBind`, `onUnbind`, `onDestroy` |
| Stopt | `stopService`, `stopSelf` | laatste `unbindService` |

- **Foreground service:** met zichtbare notificatie (`startForeground`), wordt niet zomaar gestopt.
- **IntentService:** eigen worker thread, stopt zichzelf (verouderd; nu WorkManager of coroutines).

### Threads

```mermaid
sequenceDiagram
    participant W as Worker thread
    participant Q as MessageQueue
    participant L as Looper
    participant H as Handler
    W->>Q: sendMessage
    L->>Q: haalt het volgende bericht
    L->>H: handleMessage op de main thread
    H->>H: UI aanpassen
```

Alleen de main thread past de UI aan. Lang werk daar geeft ANR.

`thread { }` start een worker. Terug naar de UI: **Handler, Message, MessageQueue, Looper**, of `runOnUiThread { }`. `AsyncTask` (`onPreExecute`, `doInBackground`, `onProgressUpdate`, `onPostExecute`) is verouderd.

Niet te kennen: 10.6 (generics gevorderd).

## Hoofdstuk 11: Netwerk en coroutines

### Netwerk

- Permissie `INTERNET`; bij voorkeur HTTPS.
- `WebView`: webpagina in de app.
- HTTP: `HttpURLConnection`, **OkHttp**, **Retrofit**. Nooit op de main thread.
- Parsen: XML met Pull of SAX parser; JSON met `JSONObject` of **GSON**.

```kotlin
interface GebruikerApi {
    @GET("users/{id}")
    suspend fun haalOp(@Path("id") id: Int): Gebruiker
}
val api = Retrofit.Builder()
    .baseUrl("https://voorbeeld.be/")
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(GebruikerApi::class.java)
```

### Coroutines

- Lichte "thread" op taalniveau; suspendeert zonder te blokkeren.
- `launch` (Job), `async` en `await` (resultaat), `runBlocking` (blokkeert, voor tests).
- `suspend`, `withContext(Dispatchers.IO)`.
- Scopes: `lifecycleScope`, `viewModelScope`; vermijd `GlobalScope`.

Niet te kennen: 11.7.3.

## Hoofdstuk 12: Material Design

Snel behandeld in de les, geen theorievragen. Weet vooral **waar je het vindt**.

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

```kotlin
Snackbar.make(view, "Verwijderd", Snackbar.LENGTH_SHORT)
    .setAction("Ongedaan") { herstel() }
    .show()
```

Niet te kennen: 12.8 en 12.9.

## Hoofdstuk 13: Jetpack

### Jetpack

Bibliotheken en richtlijnen van Google, grotendeels AndroidX, backward compatible.

### MVVM

```mermaid
flowchart LR
    V[View]:::app -->|actie| VM[ViewModel]:::let -->|vraagt| M[Model]:::ok
    M -->|data| VM
    VM -.->|LiveData, geobserveerd| V
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

### Componenten

| Onderdeel | Kern |
|---|---|
| ViewModel | overleeft draaien; `onCleared` als de activity echt weg is; geen Activity-referentie |
| Lifecycles | eigen klasse volgt de lifecycle (`DefaultLifecycleObserver`) |
| LiveData | observeerbaar en lifecycle-bewust; `map`, `switchMap` |
| Room | Entity, DAO, Database; ORM boven SQLite; `Migration` bij nieuwe versie |
| WorkManager | gegarandeerd uitgesteld werk, met voorwaarden |
| Compose | declaratieve UI in Kotlin; toestand verandert, UI wordt opnieuw opgebouwd |

## Hoofdstuk 14: Meer vaardigheden

Snel behandeld, geen theorievragen.

- **Context overal:** eigen `Application`-klasse, registreren met `android:name` in het manifest.
- **Objecten via Intent:** `Serializable` (eenvoudig, trager) of `Parcelable` (Android, sneller; met `@Parcelize`).
- **Eigen logklasse:** een `object` met een logniveau, zodat je logs in een keer uitzet.
- **Debuggen:** breakpoints, Debug-knop, of "Attach debugger to Android process".
- **Dark mode:** thema `DayNight` en kleuren in `values-night/`.
- **Java en Kotlin omzetten:** Android Studio kan Java naar Kotlin converteren.
