# Hoofdstuk 13: Jetpack

> **In gewone woorden:** Jetpack verdeelt het werk: het scherm toont, het ViewModel denkt, en het Model bewaart. Zoals in een restaurant: zaal, keuken en voorraad.

Bibliotheken en richtlijnen van Google (in AndroidX) voor herhaald werk en een goede architectuur.

## MVVM

```mermaid
flowchart LR
    V["View<br/>activity, fragment, composable"]:::app -->|acties| VM["ViewModel<br/>toestand en logica"]:::sleutel -->|vraagt data| M["Model<br/>repository, database, netwerk"]:::ok
    VM -.->|observeren| V
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Het ViewModel kent de View niet. Voordeel: testbaar, kleinere klassen, data overleeft draaien.

## ViewModel

```kotlin
class TellerVM(start: Int = 0) : ViewModel() { var teller = start }
private val vm: TellerVM by viewModels()
```

**Uitleg**

- **Bewaarplaats:** wat in `TellerVM` staat, overleeft het draaien.
- **Opvragen:** `by viewModels()` geeft telkens hetzelfde object terug.

- Overleeft configuratiewijzigingen; weg als de activity definitief weg is (`onCleared`).
- Nooit zelf met de constructor maken; geen Activity of View in bewaren.
- Parameters: `ViewModelProvider.Factory`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="viewmodel" />

## Lifecycles

```kotlin
class Volger : DefaultLifecycleObserver {
    override fun onStart(owner: LifecycleOwner) { }
    override fun onStop(owner: LifecycleOwner) { }
}
lifecycle.addObserver(Volger())
lifecycle.currentState            // INITIALIZED, CREATED, STARTED, RESUMED, DESTROYED
```

**Uitleg**

- **Meekijken:** de `Volger` reageert zelf op start en stop; de activity hoeft enkel `addObserver` te doen.

## LiveData

Waarneembare data die enkel **actieve** observers verwittigt.

```kotlin
private val _teller = MutableLiveData(0)
val teller: LiveData<Int> get() = _teller
_teller.value = 1                 // main thread
_teller.postValue(1)              // elke thread

vm.teller.observe(this) { tekst.text = "$it" }
val naam = user.map { it.naam }                    // waarde omvormen
val gebruiker = id.switchMap { repo.haal(it) }     // van bron wisselen
```

**Uitleg**

- **Twee gezichten:** `_teller` kan het ViewModel wijzigen, `teller` is naar buiten alleen lezen.
- **Zetten:** `value` op de main thread, `postValue` van elders.
- **Kijken:** `observe` werkt het scherm bij zolang het actief is.
- **Omvormen:** `map` verandert de waarde, `switchMap` wisselt van bron.

## Room

ORM bovenop SQLite; queries worden bij het compileren gecontroleerd.

```mermaid
flowchart LR
    E["@Entity<br/>tabel"]:::ok --- D["@Dao<br/>queries"]:::let --- B["@Database<br/>toegang"]:::sleutel
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
@Entity data class User(var naam: String) { @PrimaryKey(autoGenerate = true) var id = 0L }

@Dao interface UserDao {
    @Insert fun voegToe(u: User): Long
    @Update fun wijzig(u: User)
    @Delete fun wis(u: User)
    @Query("select * from User where naam = :n") fun zoek(n: String): List<User>
}

@Database(entities = [User::class], version = 1)
abstract class Db : RoomDatabase() { abstract fun userDao(): UserDao }

val db = Room.databaseBuilder(applicationContext, Db::class.java, "app_db").build()
```

**Uitleg**

- **Tabel:** `@Entity` maakt van `User` een tabel met een automatisch nummer.
- **Bewerkingen:** in de `@Dao` schrijf je wat je wil; Room maakt de code.
- **Toegang:** `databaseBuilder` opent de database.

- Niet op de main thread; `suspend` kan.
- Nieuwe versie: `Migration(1, 2)` en `.addMigrations(...)`.
- Gradle: plugin `ksp` (boek: `kapt`).

## WorkManager

Uitgesteld werk dat **zeker** uitgevoerd wordt, ook na herstart. Niet op een exact tijdstip.

```kotlin
class Sync(c: Context, p: WorkerParameters) : Worker(c, p) {
    override fun doWork(): Result = Result.success()      // of failure(), retry()
}
val verzoek = OneTimeWorkRequest.Builder(Sync::class.java)
    .setInitialDelay(5, TimeUnit.MINUTES)
    .addTag("sync").build()
WorkManager.getInstance(context).enqueue(verzoek)
```

**Uitleg**

- **Taak:** `doWork` bevat het werk en meldt of het lukte.
- **Planning:** de request zegt na hoeveel tijd, met een `tag` om ze terug te vinden.
- **Indienen:** `enqueue` geeft ze aan het systeem.

- `PeriodicWorkRequest`: minimaal 15 minuten.
- Voorwaarden met `Constraints` (wifi, laden); ketens met `beginWith(a).then(b)`.

## Compose

UI in Kotlin, **declaratief**: je beschrijft het scherm bij een toestand; bij verandering volgt **recompositie**.

```kotlin
setContent { Teller() }

@Composable
fun Teller() {
    var n by rememberSaveable { mutableStateOf(0) }
    Column { Text("$n"); Button(onClick = { n++ }) { Text("Plus") } }
}
```

**Uitleg**

- **Onthouden:** `rememberSaveable` houdt `n` bij.
- **Beschrijven:** `Column` zet tekst en knop onder elkaar.
- **Bijwerken:** `n++` verandert de toestand, en Compose tekent de tekst opnieuw.

| XML | Compose |
|---|---|
| `LinearLayout` verticaal / horizontaal | `Column` / `Row` |
| `FrameLayout` | `Box` |
| `RecyclerView` | `LazyColumn` |

`remember` bewaart over recomposities, `rememberSaveable` ook bij draaien.

## DSL

Eigen minitaal met een lambda met ontvanger, zoals in Gradle-bestanden.

```kotlin
class Deps { val lijst = mutableListOf<String>(); fun implementation(s: String) { lijst.add(s) } }
fun dependencies(blok: Deps.() -> Unit) = Deps().apply(blok)
dependencies { implementation("x") }
```

**Uitleg**

- **Ontvanger:** door `Deps.() -> Unit` is `this` binnen de accolades een `Deps`, zodat je `implementation` rechtstreeks kan aanroepen.
