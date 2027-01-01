# Les 13: Jetpack

Deze les legt hoofdstuk 13 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 13](../samenvattingen/Hoofdstuk%2013%20-%20Jetpack%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen wat Jetpack is;
- MVVM bespreken en toepassen;
- ViewModel, Lifecycles en LiveData gebruiken;
- data bewaren met Room;
- uitgesteld werk plannen met WorkManager;
- uitleggen wat Compose is.

## De route door deze les

```mermaid
flowchart LR
    A["Probleem en MVVM<br/>1 en 2"]:::app --> B["ViewModel, Lifecycle,<br/>LiveData<br/>3 tot 5"]:::ok --> C["Room en<br/>WorkManager<br/>6 en 7"]:::let --> D["Compose en DSL<br/>8 en 9"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Jetpack en het probleem

In de vorige hoofdstukken kwam alles in de activity terecht: tekenen, rekenen, netwerk, database. Zo'n klasse groeit tot honderden regels, is niet te testen en verliest haar data bij het draaien.

```mermaid
flowchart TB
    G["God-activity"]:::fout --> a["UI tekenen"]:::fout
    G --> b["spelregels"]:::fout
    G --> c["netwerk"]:::fout
    G --> d["database"]:::fout
    G --> e["toestand bewaren"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

**Jetpack** is een verzameling bibliotheken en richtlijnen van Google, grotendeels in AndroidX en dus ook bruikbaar op oudere versies.

```mermaid
mindmap
  root((Jetpack))
    Architectuur
      ViewModel
      LiveData
      Lifecycle
      Room
      WorkManager
    UI
      Compose
      Fragment
    Gedrag
      Notifications
      Permissions
    Basis
      AppCompat
      KTX
```

## 2. MVVM

![MVVM](./assets/mvvm.svg)

| Laag | Bevat | Kent |
| :-- | :-- | :-- |
| View | activity, fragment, layout, composable | het ViewModel |
| ViewModel | toestand en logica van het scherm | het Model |
| Model | repository, database, netwerk | niemand |

De pijlen van kennis wijzen maar een richting uit. Daardoor kan je het ViewModel testen zonder scherm en het scherm vervangen zonder de logica te raken.

```mermaid
sequenceDiagram
    participant V as View
    participant VM as ViewModel
    participant R as Repository
    V->>VM: gebruiker tikt op ververs
    VM->>R: haal nieuws
    R-->>VM: lijst
    VM->>VM: toestand bijwerken
    VM-->>V: observer krijgt de lijst
    V->>V: tekenen
```

## 3. ViewModel

```kotlin
class TellerViewModel : ViewModel() {
    var teller = 0
}

class MainActivity : AppCompatActivity() {
    private val viewModel: TellerViewModel by viewModels()
}
```

```mermaid
gantt
    title Levensduur bij twee keer draaien
    dateFormat X
    axisFormat %s
    section Activity
    instantie 1 :0, 3
    instantie 2 :3, 6
    instantie 3 :6, 9
    section ViewModel
    een en hetzelfde object :active, 0, 9
```

Het ViewModel verdwijnt pas als de activity echt weg is; dan loopt `onCleared`.

> [!WARNING]
> Maak het nooit zelf met `TellerViewModel()`: dan krijg je bij elke herstart een nieuw object. En bewaar er nooit een Activity of View in: die zou niet opgeruimd kunnen worden.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="viewmodel" />

### Een startwaarde meegeven

Het systeem maakt het ViewModel. Wil je een parameter meegeven, dan leer je het systeem hoe met een **Factory**.

```kotlin
class TellerViewModel(start: Int) : ViewModel() {
    var teller = start
}

class TellerFactory(private val start: Int) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T = TellerViewModel(start) as T
}

private val viewModel: TellerViewModel by viewModels { TellerFactory(bewaardeWaarde) }
```

<details>
<summary>Wanneer loopt onCleared?</summary>

- [x] als de activity definitief verdwijnt
- [ ] bij draaien
- [ ] bij onPause

Draaien behoudt het ViewModel.

</details>

## 4. Lifecycles

Een locatie-volger moet starten en stoppen met het scherm. Zet je dat in de activity, dan vergeet je het vroeg of laat. Laat de klasse zelf de lifecycle volgen.

```mermaid
flowchart LR
    A["Activity<br/>LifecycleOwner"]:::app -->|meldt gebeurtenissen| O["MijnVolger<br/>observer"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class Volger : DefaultLifecycleObserver {
    override fun onStart(owner: LifecycleOwner) { startVolgen() }
    override fun onStop(owner: LifecycleOwner) { stopVolgen() }
}

lifecycle.addObserver(Volger())      // een regel in de activity
```

Met `lifecycle.currentState` vraag je de huidige toestand op.

```mermaid
stateDiagram-v2
    [*] --> INITIALIZED
    INITIALIZED --> CREATED : ON_CREATE
    CREATED --> STARTED : ON_START
    STARTED --> RESUMED : ON_RESUME
    RESUMED --> STARTED : ON_PAUSE
    STARTED --> CREATED : ON_STOP
    CREATED --> DESTROYED : ON_DESTROY
```

## 5. LiveData

Met een gewone variabele moet de activity zelf telkens gaan kijken. Verandert het ViewModel iets na een netwerkverzoek, dan weet het scherm dat niet.

**LiveData** draait het om: het scherm **observeert**.

```mermaid
flowchart LR
    W["value = 5"]:::let --> L["LiveData"]:::sleutel
    L -->|actief| A["activity op het scherm<br/>krijgt de update"]:::ok
    L -.->|gestopt| B["activity op de achtergrond<br/>krijgt ze later"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class TellerViewModel : ViewModel() {
    private val _teller = MutableLiveData(0)
    val teller: LiveData<Int> get() = _teller

    fun verhoog() { _teller.value = (_teller.value ?: 0) + 1 }
}

viewModel.teller.observe(this) { waarde -> binding.tekst.text = "$waarde" }
binding.plus.setOnClickListener { viewModel.verhoog() }
```

| | `setValue` / `value =` | `postValue` |
| :-- | :-- | :-- |
| Thread | main | elke thread |

`_teller` kan enkel het ViewModel wijzigen; naar buiten is er alleen lezen.

### map en switchMap

```mermaid
flowchart TB
    subgraph M["map: waarde omvormen"]
      u["LiveData van User"]:::app --> n["LiveData van String: de naam"]:::ok
    end
    subgraph S["switchMap: van bron wisselen"]
      id["LiveData van userId"]:::app --> q["repository.haal(id)<br/>geeft telkens een nieuwe LiveData"]:::let --> u2["LiveData van User"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val naam: LiveData<String> = user.map { "${it.voornaam} ${it.achternaam}" }

private val id = MutableLiveData<String>()
val gebruiker: LiveData<User> = id.switchMap { repository.haal(it) }
fun laad(nieuwId: String) { id.value = nieuwId }
```

`switchMap` is nodig wanneer een functie **elke keer een ander** LiveData-object teruggeeft: anders blijf je het oude observeren.

## 6. Room

SQLite rechtstreeks (hoofdstuk 7) vraagt veel herhaalde code, en een tikfout in SQL merk je pas bij het uitvoeren. **Room** is een **ORM**: het koppelt objecten aan tabellen.

```mermaid
flowchart LR
    VM["ViewModel"]:::app --> D["DAO<br/>interface"]:::let --> DB[("SQLite")]:::ok
    R["RoomDatabase"]:::sleutel -->|levert| D
    E["Entity<br/>data class"]:::ok -->|wordt tabel| DB
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
@Entity
data class User(var voornaam: String, var leeftijd: Int) {
    @PrimaryKey(autoGenerate = true) var id: Long = 0
}

@Dao
interface UserDao {
    @Insert fun voegToe(user: User): Long
    @Update fun wijzig(user: User)
    @Delete fun verwijder(user: User)
    @Query("select * from User") fun alle(): List<User>
    @Query("select * from User where leeftijd > :min") fun ouderDan(min: Int): List<User>
}

@Database(entities = [User::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun userDao(): UserDao

    companion object {
        private var instantie: AppDatabase? = null

        @Synchronized
        fun krijg(context: Context): AppDatabase = instantie ?: Room.databaseBuilder(
            context.applicationContext, AppDatabase::class.java, "app_db"
        ).build().also { instantie = it }
    }
}
```

```kotlin
// app/build.gradle.kts: plugin ksp (in het boek kapt)
implementation("androidx.room:room-runtime:2.7.2")
ksp("androidx.room:room-compiler:2.7.2")
```

Room weigert queries op de main thread. Gebruik een thread, of maak de DAO-methoden `suspend`.

### Een nieuwe versie

```mermaid
flowchart LR
    v1["versie 1<br/>User"]:::fout -->|MIGRATION_1_2| v2["versie 2<br/>+ Book"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("create table Book (id integer primary key autoincrement not null, naam text not null)")
    }
}
// versie in @Database op 2, en: .addMigrations(MIGRATION_1_2)
```

## 7. WorkManager

Voor werk dat **zeker** moet gebeuren, maar niet meteen: elke nacht synchroniseren, logs versturen als er wifi is.

```mermaid
flowchart LR
    W["Worker<br/>wat moet gebeuren"]:::app --> R["WorkRequest<br/>wanneer en onder welke voorwaarden"]:::let --> M["WorkManager<br/>enqueue"]:::sleutel --> U["uitgevoerd,<br/>ook na herstart"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class SyncWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        return if (synchroniseer()) Result.success() else Result.retry()
    }
}

val verzoek = OneTimeWorkRequest.Builder(SyncWorker::class.java)
    .setInitialDelay(5, TimeUnit.MINUTES)
    .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.UNMETERED).build())
    .addTag("sync")
    .build()

WorkManager.getInstance(this).enqueue(verzoek)
```

Herhalend werk met `PeriodicWorkRequest` kan ten vroegste elke 15 minuten. Ketens: `beginWith(a).then(b).then(c).enqueue()`; faalt een stap, dan stopt de rest.

WorkManager belooft **dat** het gebeurt, niet **exact wanneer**.

## 8. Jetpack Compose

Bij XML maak je een scherm en **pas je het aan**. Bij Compose **beschrijf** je het scherm voor de huidige toestand.

```mermaid
flowchart LR
    subgraph X["XML: imperatief"]
      a["data verandert"]:::app --> b["jij zoekt de view"]:::fout --> c["jij zet de tekst"]:::fout
    end
    subgraph C["Compose: declaratief"]
      d["toestand verandert"]:::app --> e["recompositie"]:::ok --> f["scherm klopt"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { Teller() }
    }
}

@Composable
fun Teller() {
    var aantal by rememberSaveable { mutableStateOf(0) }
    Column(Modifier.padding(16.dp)) {
        Text("Geklikt: $aantal")
        Button(onClick = { aantal++ }) { Text("Plus") }
    }
}
```

| Begrip | Betekenis |
| :-- | :-- |
| `@Composable` | functie die een stuk UI beschrijft |
| `mutableStateOf` | waarde die Compose volgt |
| `remember` | behouden tussen recomposities |
| `rememberSaveable` | ook behouden bij draaien |
| `Column`, `Row`, `Box` | zoals verticale en horizontale LinearLayout en FrameLayout |
| `LazyColumn` | zoals RecyclerView |

## 9. Kotlin: een DSL bouwen

Een **DSL** (domain specific language) is een eigen minitaal binnen Kotlin, zoals in je `build.gradle.kts`. De truc is een lambda met een ontvanger (hoofdstuk 6).

```kotlin
class Afhankelijkheden {
    val lijst = mutableListOf<String>()
    fun implementation(naam: String) { lijst.add(naam) }
}

fun dependencies(blok: Afhankelijkheden.() -> Unit): List<String> =
    Afhankelijkheden().apply(blok).lijst

dependencies {
    implementation("androidx.room:room-runtime")
}
```

## Test jezelf

<details>
<summary>Wat kent het ViewModel niet?</summary>

- [ ] het Model
- [ ] zijn eigen toestand
- [x] de View

Zo blijft het testbaar en lekt er niets.

</details>

<details>
<summary>Welk deel van Room bevat de queries?</summary>

- [ ] Entity
- [x] DAO
- [ ] Database

Entity is de tabel.

</details>

<details>
<summary>Waarvoor kies je WorkManager?</summary>

- [ ] een animatie
- [ ] een klikactie
- [x] uitgesteld werk dat zeker moet gebeuren

Ook na een herstart.

</details>

<details>
<summary>Wat veroorzaakt een recompositie?</summary>

- [x] een verandering van gevolgde toestand
- [ ] findViewById
- [ ] elke seconde vanzelf

Compose tekent wat veranderde opnieuw.

</details>
