# Hoofdstuk 7: Data persistentie

## Drie manieren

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

## Bestand

```kotlin
openFileOutput("notitie", Context.MODE_PRIVATE).bufferedWriter().use { it.write(tekst) }
val tekst = openFileInput("notitie").bufferedReader().use { it.readText() }
```

`MODE_APPEND` voegt toe in plaats van overschrijven. `use` sluit de stream.

## SharedPreferences

```kotlin
val prefs = getSharedPreferences("instellingen", Context.MODE_PRIVATE)
prefs.edit().putString("naam", "Jan").apply()
val naam = prefs.getString("naam", "")
```

## SQLite

- `onCreate` (nieuw), `onUpgrade` (hoger versienummer).
- `insert`, `update`, `delete`, `query` met `ContentValues`; resultaat via `Cursor` (sluiten!).
- Gebruik `?` en `arrayOf(...)` tegen SQL-injectie.
- Transactie: `beginTransaction`, `setTransactionSuccessful`, `endTransaction`.
