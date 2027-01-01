# Les 8: ContentProvider en permissies

Deze les legt hoofdstuk 8 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 8](../samenvattingen/Hoofdstuk%208%20-%20ContentProvider%20en%20permissies%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen waarom apps niet rechtstreeks bij elkaars data kunnen;
- installatie- en runtime-permissies onderscheiden en vragen;
- data van een andere app lezen met een ContentResolver;
- zelf een ContentProvider maken;
- generics begrijpen.

## De route door deze les

```mermaid
flowchart LR
    A["Sandbox<br/>1"]:::app --> B["Permissies<br/>2 en 3"]:::fout --> C["Data lezen<br/>4"]:::ok --> D["Data aanbieden<br/>5"]:::let --> E["Generics<br/>6"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. De sandbox

Elke app draait als een aparte Linux-gebruiker met een eigen map. Dat heet de **sandbox**.

```mermaid
flowchart LR
    subgraph A["App A"]
      a["database contacten"]:::ok
    end
    subgraph B["App B"]
      b["code"]:::app
    end
    b -.->|rechtstreeks: geweigerd| a
    b -->|via een ContentProvider| a
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Dat beschermt je gegevens. Toch wil een berichtenapp je contacten tonen. Daarvoor dient een **ContentProvider**: een loket waar de eigenaar van de data zelf bepaalt wat er buiten mag.

## 2. Permissies

Een **permissie** is toestemming om iets gevoeligs te doen. Elke permissie die je app gebruikt, staat in het manifest.

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.READ_CONTACTS" />
```

### Twee soorten

```mermaid
flowchart TB
    P["Permissie"]:::app --> N["normal<br/>weinig risico"]:::ok
    P --> D["dangerous<br/>privacy of kosten"]:::fout
    N --> N1["automatisch bij installatie<br/>INTERNET, VIBRATE"]:::ok
    D --> D1["de gebruiker beslist tijdens het gebruik<br/>sinds Android 6"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Groep | Voorbeelden van dangerous |
| :-- | :-- |
| Contacten | `READ_CONTACTS`, `WRITE_CONTACTS` |
| Locatie | `ACCESS_FINE_LOCATION` |
| Camera en micro | `CAMERA`, `RECORD_AUDIO` |
| Telefoon | `CALL_PHONE` |
| Sms | `READ_SMS`, `SEND_SMS` |

**Waarom tijdens het gebruik?** Vroeger aanvaardde je alles bij installatie, of je installeerde niet. Nu zie je op het moment zelf waarvoor de app het wil, en kan je weigeren.

## 3. Runtime-permissie vragen

```mermaid
sequenceDiagram
    participant U as Gebruiker
    participant A as App
    participant S as Systeem
    U->>A: tikt op Bellen
    A->>S: checkSelfPermission
    alt nog niet toegestaan
      A->>S: launcher.launch(CALL_PHONE)
      S->>U: dialoog
      U->>S: toestaan of weigeren
      S->>A: true of false
    end
    A->>A: bel, of leg uit waarom niet
```

```kotlin
private val vraagBellen = registerForActivityResult(
    ActivityResultContracts.RequestPermission()
) { toegestaan ->
    if (toegestaan) bel() else toon("Zonder toestemming kan ik niet bellen")
}

fun klik() {
    val status = ContextCompat.checkSelfPermission(this, Manifest.permission.CALL_PHONE)
    if (status == PackageManager.PERMISSION_GRANTED) bel()
    else vraagBellen.launch(Manifest.permission.CALL_PHONE)
}

fun bel() = startActivity(Intent(Intent.ACTION_CALL, Uri.parse("tel:050123456")))
```

Het boek gebruikt `requestPermissions` met `onRequestPermissionsResult` en een requestCode. De launcher hierboven is de nieuwe manier en doet hetzelfde.

> [!WARNING]
> **Valkuilen**
>
> - Niet in het manifest zetten: de vraag wordt zonder dialoog geweigerd.
> - Maar een keer controleren: de gebruiker kan de toestemming later intrekken.
> - Na twee keer weigeren toont Android de dialoog niet meer. Verwijs dan naar de instellingen.

<details>
<summary>Moet je INTERNET runtime aanvragen?</summary>

- [ ] Ja
- [x] Nee, het is een normale permissie
- [ ] Enkel op oude toestellen

Ze wordt bij installatie toegekend.

</details>

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="runtime-permissie" />

## 4. Data van een andere app lezen

![Data delen via een ContentProvider](./assets/contentprovider.svg)

Je praat nooit zelf met de provider, maar met de **ContentResolver**. Die zoekt op basis van de **content URI** de juiste provider.

```mermaid
flowchart LR
    U["content://be.vives.boeken.provider/boek/3"]:::app
    U --> S["content://<br/>schema"]:::let
    U --> A["be.vives.boeken.provider<br/>authority: welke app"]:::ok
    U --> P["boek<br/>pad: welke tabel"]:::sleutel
    U --> I["3<br/>id: welke rij"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Een resolver lijkt sterk op SQLite, maar met een URI in plaats van een tabelnaam:

```kotlin
val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
val contacten = mutableListOf<String>()

contentResolver.query(uri, null, null, null, null)?.use { c ->
    val naam = c.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
    val nummer = c.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.NUMBER)
    while (c.moveToNext()) {
        contacten.add("${c.getString(naam)}: ${c.getString(nummer)}")
    }
}
```

| Bewerking | Methode |
| :-- | :-- |
| lezen | `query(uri, projection, selection, args, sortOrder)` |
| toevoegen | `insert(uri, values)` |
| wijzigen | `update(uri, values, selection, args)` |
| wissen | `delete(uri, selection, args)` |

`query` geeft `null` terug als er geen provider voor de URI is. Vandaar `?.use`.

## 5. Zelf een ContentProvider maken

```mermaid
classDiagram
    class ContentProvider {
      <<abstract>>
      +onCreate() Boolean
      +query() Cursor
      +insert() Uri
      +update() Int
      +delete() Int
      +getType() String
    }
    ContentProvider <|-- BoekProvider
    BoekProvider --> UriMatcher : herkent de URI
    BoekProvider --> SQLiteOpenHelper : bewaart
```

Een `UriMatcher` zet een URI om in een getal, zodat je weet of het om alle boeken of om een boek gaat. `#` staat voor een getal, `*` voor eender welke tekst.

```kotlin
class BoekProvider : ContentProvider() {
    private val alle = 0
    private val een = 1
    private val matcher = UriMatcher(UriMatcher.NO_MATCH).apply {
        addURI("be.vives.boeken.provider", "boek", alle)
        addURI("be.vives.boeken.provider", "boek/#", een)
    }
    private lateinit var helper: BoekHelper

    override fun onCreate(): Boolean {
        helper = BoekHelper(context!!)
        return true
    }

    override fun query(uri: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor? {
        val db = helper.readableDatabase
        return when (matcher.match(uri)) {
            alle -> db.query("boek", p, s, a, null, null, o)
            een -> db.query("boek", p, "id = ?", arrayOf(uri.pathSegments[1]), null, null, o)
            else -> null
        }
    }
    // insert, update, delete en getType volgen hetzelfde patroon
}
```

```xml
<provider
    android:name=".BoekProvider"
    android:authorities="be.vives.boeken.provider"
    android:enabled="true"
    android:exported="true" />
```

```mermaid
flowchart TB
    U["uri komt binnen"]:::app --> M{"UriMatcher"}
    M -->|boek| A["alle rijen"]:::ok
    M -->|boek/3| E["rij met id 3"]:::let
    M -->|iets anders| N["null"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

`getType` geeft het MIME-type: `vnd.android.cursor.dir/...` voor een lijst, `vnd.android.cursor.item/...` voor een item.

## 6. Kotlin: generics

Zonder generics schrijf je voor elk type dezelfde klasse. Een **typeparameter** `T` wordt pas bij gebruik ingevuld.

```mermaid
flowchart LR
    G["class Doos&lt;T&gt;"]:::sleutel --> A["Doos van Int"]:::app
    G --> B["Doos van String"]:::ok
    G --> C["Doos van Boek"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class Doos<T>(val inhoud: T)

val getal = Doos(3)          // T is Int
val tekst = Doos("a")        // T is String

fun <T> laatste(lijst: List<T>): T = lijst[lijst.size - 1]

fun <T : Number> dubbel(x: T) = x.toDouble() * 2    // enkel getallen
```

De compiler controleert zo dat je niet per ongeluk een `String` in een lijst van getallen stopt. Secties 8.5.2 en 8.5.3 (delegatie en lazy) moet je niet kennen.

## Test jezelf

<details>
<summary>Wat gebruik je om data van een andere app te lezen?</summary>

- [x] ContentResolver
- [ ] SharedPreferences
- [ ] BroadcastReceiver

De resolver zoekt de juiste provider.

</details>

<details>
<summary>Wat is de authority in een content URI?</summary>

- [ ] de tabelnaam
- [ ] het rijnummer
- [x] de unieke naam van de provider

Meestal de pakketnaam met .provider.

</details>

<details>
<summary>Wanneer ontstonden runtime-permissies?</summary>

- [ ] Android 4
- [x] Android 6
- [ ] Android 12

Daarvoor aanvaardde je alles bij installatie.

</details>
