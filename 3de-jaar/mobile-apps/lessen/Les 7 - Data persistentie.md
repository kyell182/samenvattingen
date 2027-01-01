# Les 7: Data persistentie

Deze les legt hoofdstuk 7 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 7](../samenvattingen/Hoofdstuk%207%20-%20Data%20persistentie%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen wat persistentie is en waarom je ze nodig hebt;
- tekst bewaren in een bestand;
- instellingen bewaren met SharedPreferences;
- een SQLite-database maken, bijwerken en bevragen;
- per situatie de juiste opslag kiezen.

## De route door deze les

```mermaid
flowchart LR
    A["Waarom<br/>1"]:::app --> B["Bestand<br/>2"]:::ok --> C["SharedPreferences<br/>3"]:::let --> D["SQLite<br/>4 en 5"]:::sleutel --> E["Kiezen en<br/>Kotlin<br/>6 en 7"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Wat is persistentie?

Een variabele staat in het **werkgeheugen**. Dat is snel, maar vluchtig: stopt het proces of gaat de gsm uit, dan is alles weg. **Persistente** opslag blijft bestaan.

```mermaid
flowchart LR
    M["Werkgeheugen<br/>snel, tijdelijk"]:::fout -->|bewaren| O["Opslag<br/>blijvend"]:::ok
    O -->|inlezen| M
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

![Drie manieren om data te bewaren](./assets/persistentie.svg)

Alle drie staan standaard in de **privemap** van je app. Andere apps kunnen er niet bij, en bij verwijderen van de app verdwijnen ze.

```mermaid
flowchart TB
    D["/data/data/be.vives.demo/"]:::app --> F["files/<br/>eigen bestanden"]:::ok
    D --> S["shared_prefs/<br/>XML-bestanden"]:::let
    D --> DB["databases/<br/>SQLite"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 2. Bestanden

De eenvoudigste vorm: je schrijft tekst of bytes, zonder enige structuur.

```mermaid
flowchart LR
    T["tekst"]:::app --> W["BufferedWriter<br/>verzamelt"]:::let --> S["FileOutputStream<br/>schrijft bytes"]:::sleutel --> F["bestand"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
fun bewaar(tekst: String) {
    openFileOutput("notitie", Context.MODE_PRIVATE)
        .bufferedWriter()
        .use { it.write(tekst) }
}

fun lees(): String = try {
    openFileInput("notitie").bufferedReader().use { it.readText() }
} catch (fout: FileNotFoundException) {
    ""                                   // nog niets bewaard
}
```

| Modus | Als het bestand al bestaat |
| :-- | :-- |
| `MODE_PRIVATE` | overschrijven |
| `MODE_APPEND` | achteraan toevoegen |

`use` sluit de stream altijd, ook bij een fout. Zonder sluiten kan een deel van de tekst in de buffer blijven steken.

Een klassiek voorbeeld: bewaar in `onDestroy` of `onStop` wat de gebruiker getypt had, en zet het in `onCreate` terug.

<details>
<summary>Je wil regels toevoegen aan een logbestand. Welke modus?</summary>

- [x] MODE_APPEND
- [ ] MODE_PRIVATE
- [ ] MODE_WORLD_READABLE

Append behoudt de inhoud.

</details>

## 3. SharedPreferences

Voor losse instellingen wil je niet zelf tekst ontleden. SharedPreferences bewaart **sleutel en waarde** in een XML-bestand.

```xml
<map>
    <string name="naam">An</string>
    <boolean name="onthoud" value="true" />
    <int name="highscore" value="120" />
</map>
```

```mermaid
sequenceDiagram
    participant C as Code
    participant E as Editor
    participant F as XML-bestand
    C->>E: prefs.edit()
    C->>E: putString, putInt
    C->>E: apply()
    E->>F: schrijft
    C->>F: getString(sleutel, standaard)
```

```kotlin
val prefs = getSharedPreferences("instellingen", Context.MODE_PRIVATE)

prefs.edit()
    .putString("naam", "An")
    .putInt("highscore", 120)
    .apply()

val naam = prefs.getString("naam", "")
val score = prefs.getInt("highscore", 0)
```

| | `apply()` | `commit()` |
| :-- | :-- | :-- |
| Schrijven | op de achtergrond | meteen, blokkeert |
| Resultaat | geen | `true` of `false` |

`getPreferences(MODE_PRIVATE)` in een activity doet hetzelfde, met de naam van de activity als bestandsnaam.

### Voorbeeld: wachtwoord onthouden

```mermaid
flowchart TB
    S["onCreate"]:::app --> Q{"onthoud = true?"}
    Q -->|ja| V["velden invullen<br/>vinkje aan"]:::ok
    Q -->|nee| L["velden leeg"]:::let
    V --> K["klik op login"]
    L --> K
    K --> C{"vinkje aan?"}
    C -->|ja| B["bewaren"]:::ok
    C -->|nee| W["clear()"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

> [!WARNING]
> **Valkuil:** SharedPreferences is **niet versleuteld**. Een echt wachtwoord bewaar je er niet in. Het voorbeeld dient om het mechanisme te leren.

> [!NOTE]
> **Extra:** de moderne opvolger is **DataStore**, dat met coroutines werkt en niet blokkeert.

## 4. SQLite

Wil je 500 boeken bewaren en alle boeken onder 20 euro tonen, dan heb je een **database** nodig. SQLite zit in Android: een volledige relationele database in een bestand, zonder server.

```mermaid
erDiagram
    CATEGORIE ||--o{ BOEK : bevat
    BOEK {
      integer id PK
      text titel
      real prijs
      integer categorie_id FK
    }
    CATEGORIE {
      integer id PK
      text naam
    }
```

| SQLite-type | Kotlin |
| :-- | :-- |
| `integer` | `Int`, `Long` |
| `real` | `Float`, `Double` |
| `text` | `String` |
| `blob` | `ByteArray` |

### Aanmaken en bijwerken

```kotlin
class BoekHelper(context: Context) : SQLiteOpenHelper(context, "boeken.db", null, 2) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("create table boek (id integer primary key autoincrement, titel text, prijs real)")
        db.execSQL("create table categorie (id integer primary key autoincrement, naam text)")
    }

    override fun onUpgrade(db: SQLiteDatabase, oud: Int, nieuw: Int) {
        if (oud <= 1) db.execSQL("create table categorie (id integer primary key autoincrement, naam text)")
    }
}
```

De database wordt pas gemaakt als je `readableDatabase` of `writableDatabase` opvraagt.

```mermaid
flowchart TB
    O["writableDatabase opvragen"]:::app --> Q{"bestaat het bestand?"}
    Q -->|nee| C["onCreate"]:::ok
    Q -->|ja| V{"versie in code hoger<br/>dan op het toestel?"}
    V -->|ja| U["onUpgrade"]:::let
    V -->|nee| K["gewoon openen"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Upgraden zonder data te verliezen

Iemand met versie 1 en iemand met versie 2 moeten allebei bij versie 3 uitkomen. Voer daarom elke stap apart uit:

```kotlin
override fun onUpgrade(db: SQLiteDatabase, oud: Int, nieuw: Int) {
    if (oud <= 1) db.execSQL(maakCategorie)
    if (oud <= 2) db.execSQL("alter table boek add column categorie_id integer")
}
```

```mermaid
flowchart LR
    v1["versie 1<br/>boek"]:::fout -->|oud <= 1| v2["versie 2<br/>+ categorie"]:::let -->|oud <= 2| v3["versie 3<br/>+ kolom"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### CRUD

**C**reate, **R**ead, **U**pdate, **D**elete.

```kotlin
val db = helper.writableDatabase

val waarden = ContentValues().apply {
    put("titel", "Kotlin")
    put("prijs", 39.5)
}
db.insert("boek", null, waarden)

db.update("boek", ContentValues().apply { put("prijs", 29.0) }, "titel = ?", arrayOf("Kotlin"))
db.delete("boek", "prijs > ?", arrayOf("100"))

db.query("boek", null, "prijs < ?", arrayOf("20"), null, null, "titel").use { c ->
    while (c.moveToNext()) {
        val titel = c.getString(c.getColumnIndexOrThrow("titel"))
    }
}
```

De parameters van `query`:

| Parameter | SQL |
| :-- | :-- |
| tabel | `from` |
| kolommen | `select` |
| selection en selectionArgs | `where` |
| groupBy, having | `group by`, `having` |
| orderBy | `order by` |

Een **Cursor** is een wijzer die rij per rij door het resultaat loopt.

```mermaid
flowchart LR
    S["voor de eerste rij"]:::let -->|moveToNext| R1["rij 1"]:::ok -->|moveToNext| R2["rij 2"]:::ok -->|moveToNext geeft false| E["klaar"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Je mag ook gewone SQL schrijven met `execSQL` en `rawQuery`.

### Waarom de vraagtekens?

```kotlin
// fout: de invoer wordt deel van de SQL
db.execSQL("delete from boek where titel = '$invoer'")
// juist: de invoer blijft een waarde
db.delete("boek", "titel = ?", arrayOf(invoer))
```

Typt iemand `x' or '1'='1`, dan wist de eerste versie alles. Dat heet **SQL-injectie**.

## 5. Transacties

Je vervangt alle oude boeken door nieuwe: eerst wissen, dan toevoegen. Crasht de app ertussen, dan zijn de oude weg en de nieuwe er niet.

```mermaid
sequenceDiagram
    participant C as Code
    participant D as Database
    C->>D: beginTransaction
    C->>D: delete oude boeken
    C->>D: insert nieuwe boeken
    alt alles gelukt
      C->>D: setTransactionSuccessful
      C->>D: endTransaction, wijzigingen blijven
    else fout
      C->>D: endTransaction, alles teruggedraaid
    end
```

```kotlin
db.beginTransaction()
try {
    db.delete("boek", null, null)
    db.insert("boek", null, nieuwBoek)
    db.setTransactionSuccessful()
} finally {
    db.endTransaction()
}
```

<details>
<summary>Wat gebeurt er als endTransaction komt zonder setTransactionSuccessful?</summary>

- [ ] Alles wordt bewaard
- [ ] De database wordt gewist
- [x] Alles wordt teruggedraaid

Alles of niets.

</details>

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="sqlite-transactie" />

## 6. Welke opslag kies je?

```mermaid
flowchart TB
    Q{"Wat bewaar je?"} -->|losse instellingen| P["SharedPreferences"]:::let
    Q -->|vrije tekst, beeld| F["Bestand"]:::app
    Q -->|veel records| Z{"Zoeken, sorteren,<br/>verbanden?"}
    Z -->|ja| D["SQLite of Room"]:::ok
    Z -->|nee| F
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 7. Kotlin: higher-order functions toegepast

Bij SharedPreferences herhaal je telkens `edit()` en `apply()`. Met een extension function die een lambda krijgt, schrijf je dat een keer:

```kotlin
fun SharedPreferences.bewerk(blok: SharedPreferences.Editor.() -> Unit) {
    val editor = edit()
    editor.blok()
    editor.apply()
}

prefs.bewerk {
    putString("naam", "An")
    putBoolean("onthoud", true)
}
```

Android KTX levert dit kant-en-klaar als `prefs.edit { }`, en voor `ContentValues` is er `contentValuesOf("titel" to "Kotlin", "prijs" to 39.5)`.

## Test jezelf

<details>
<summary>Welke opslag is een XML-bestand met sleutels en waarden?</summary>

- [ ] SQLite
- [x] SharedPreferences
- [ ] een Cursor

Bedoeld voor instellingen.

</details>

<details>
<summary>Wat moet je doen als je een kolom toevoegt aan een bestaande app?</summary>

- [ ] Enkel onCreate aanpassen
- [ ] De app hernoemen
- [x] Ook het versienummer verhogen en onUpgrade aanvullen

onCreate draait niet opnieuw bij bestaande gebruikers.

</details>

<details>
<summary>Wat beschermt tegen SQL-injectie?</summary>

- [x] vraagtekens met selectionArgs
- [ ] transacties
- [ ] apply

De invoer wordt nooit als SQL gelezen.

</details>
