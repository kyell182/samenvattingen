# Hoofdstuk 7: Data persistentie

> **In gewone woorden:** Alles in een variabele is weg als de app stopt. Bewaren kan op drie manieren: een kladblad (bestand), een lijstje met etiketten (SharedPreferences) of een archiefkast met tabellen (SQLite).

Werkgeheugen is tijdelijk; **persistentie** bewaart data op het toestel. Alles in de privemap `/data/data/<pakket>/` verdwijnt bij het verwijderen van de app.

| | Bestand | SharedPreferences | SQLite |
|---|---|---|---|
| Voor | tekst, bytes | losse instellingen | veel gestructureerde records |
| Vorm | vrij | sleutel en waarde (XML) | tabellen |
| Map | `files/` | `shared_prefs/` | `databases/` |
| Zoeken | zelf | op sleutel | SQL |

```mermaid
flowchart TB
    Q{"Wat bewaar je?"} -->|instellingen| P["SharedPreferences"]:::let
    Q -->|vrije tekst| F["Bestand"]:::app
    Q -->|records, zoeken| D["SQLite of Room"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

## Bestanden

```kotlin
openFileOutput("notitie", Context.MODE_PRIVATE).bufferedWriter().use { it.write(tekst) }
val tekst = openFileInput("notitie").bufferedReader().use { it.readText() }
```

**Uitleg**

- **Schrijven:** `openFileOutput` opent een bestand in de privemap; `MODE_PRIVATE` overschrijft.
- **Lezen:** `readText` geeft alles als een tekst.
- **Sluiten:** `use` doet dat automatisch, ook bij een fout.

| Modus | Bestaand bestand |
|---|---|
| `MODE_PRIVATE` | overschrijven |
| `MODE_APPEND` | achteraan toevoegen |

- `use` sluit de stream, ook bij een fout.
- Lezen van een niet-bestaand bestand: `FileNotFoundException`.

## SharedPreferences

```kotlin
val prefs = getSharedPreferences("instellingen", Context.MODE_PRIVATE)
prefs.edit().putString("naam", "An").putInt("score", 7).apply()
val naam = prefs.getString("naam", "")
val score = prefs.getInt("score", 0)
prefs.edit().remove("naam").apply()
prefs.edit().clear().apply()
```

**Uitleg**

- **Openen:** `"instellingen"` is de naam van het XML-bestand.
- **Wijzigen:** altijd via `edit()`, en afsluiten met `apply()`.
- **Lezen:** het tweede argument is wat je krijgt als de sleutel niet bestaat.
- **Wissen:** `remove` een sleutel, `clear` alles.

| `apply()` | `commit()` |
|---|---|
| op de achtergrond | meteen, blokkeert |
| geen resultaat | `Boolean` |

- `getPreferences(mode)`: bestand met de naam van de activity.
- Niet versleuteld: geen wachtwoorden. Moderne opvolger: DataStore.

## SQLite

```kotlin
class Helper(context: Context) : SQLiteOpenHelper(context, "boeken.db", null, 2) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("create table boek (id integer primary key autoincrement, titel text, prijs real)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oud: Int, nieuw: Int) {
        if (oud <= 1) db.execSQL("alter table boek add column auteur text")
    }
}
```

**Uitleg**

- **Versie:** het getal `2` is de versie van je tabellen.
- **Eerste keer:** `onCreate` maakt de tabel.
- **Bijwerken:** `onUpgrade` voegt de kolom `auteur` toe bij wie nog versie 1 had.

```mermaid
flowchart LR
    O["writableDatabase"]:::app --> Q{"bestaat?"}
    Q -->|nee| C["onCreate"]:::ok
    Q -->|"ja, hogere versie"| U["onUpgrade"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

Types: `integer`, `real`, `text`, `blob`.

### CRUD

```kotlin
val db = helper.writableDatabase
val v = ContentValues().apply { put("titel", "Kotlin"); put("prijs", 39.5) }

db.insert("boek", null, v)
db.update("boek", v, "id = ?", arrayOf("1"))
db.delete("boek", "prijs > ?", arrayOf("100"))

db.query("boek", null, "prijs < ?", arrayOf("20"), null, null, "titel").use { c ->
    while (c.moveToNext()) {
        val titel = c.getString(c.getColumnIndexOrThrow("titel"))
    }
}
db.rawQuery("select * from boek where titel = ?", arrayOf("Kotlin"))
db.execSQL("delete from boek")
```

**Uitleg**

- **Invullen:** `ContentValues` koppelt kolomnaam aan waarde.
- **Voorwaarde:** elke `?` wordt vervangen door een waarde uit `arrayOf`, veilig tegen injectie.
- **Doorlopen:** de cursor start voor de eerste rij; `moveToNext` schuift telkens op.

`query(tabel, kolommen, selection, selectionArgs, groupBy, having, orderBy)`.

**Vraagtekens** met `selectionArgs` voorkomen SQL-injectie.

### Transactie

Alles of niets.

```kotlin
db.beginTransaction()
try {
    db.delete("boek", null, null)
    db.insert("boek", null, v)
    db.setTransactionSuccessful()
} finally {
    db.endTransaction()
}
```

**Uitleg**

- **Alles of niets:** pas na `setTransactionSuccessful` blijven de wijzigingen. Crasht het ervoor, dan draait `endTransaction` alles terug.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="sqlite-transactie" />

## Higher-order toegepast

```kotlin
fun SharedPreferences.bewerk(blok: SharedPreferences.Editor.() -> Unit) {
    edit().apply(blok).apply()
}
prefs.bewerk { putString("naam", "An") }
```

**Uitleg**

- **Herhaling wegwerken:** `bewerk` doet `edit` en `apply` voor jou; jij geeft enkel de wijzigingen als blok.

KTX levert `prefs.edit { }` en `contentValuesOf("titel" to "Kotlin")`.

## Typische fouten

- `apply()` vergeten: niets bewaard.
- Tabel wijzigen zonder het versienummer te verhogen.
- Cursor niet sluiten.
- `setTransactionSuccessful` vergeten: alles teruggedraaid.
