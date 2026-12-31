# Les 7: Data persistentie

Voor snel herhalen is er de [samenvatting van hoofdstuk 7](../samenvattingen/Hoofdstuk%207%20-%20Data%20persistentie%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Waarom?

Variabelen staan in het werkgeheugen. Stopt het systeem je proces, dan zijn ze weg.

![Drie manieren om data te bewaren](./assets/persistentie.svg)

Kies op basis van de **vorm** van de data: een stuk tekst, losse instellingen, of veel gelijkaardige records waarin je wil zoeken en sorteren.

## SQLite in het kort

```kotlin
class BoekHelper(context: Context) : SQLiteOpenHelper(context, "boeken.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("create table Boek (id integer primary key autoincrement, titel text, prijs real)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oud: Int, nieuw: Int) = Unit
}
```

Verander je het schema, dan verhoog je het versienummer (1 naar 2) en pas je in `onUpgrade` aan wat nodig is. Gewoon de tabel weggooien wist de data van de gebruiker.

## Transactie

Rekenvoorbeeld: je boekt 50 euro van rekening A naar B. Lukt de eerste update en crasht de app voor de tweede, dan is er 50 euro verdwenen. In een transactie wordt dan alles teruggedraaid.

## Test jezelf

<details>
<summary>Waar bewaar je de instelling "donkere modus"?</summary>

- [x] SharedPreferences
- [ ] SQLite-tabel
- [ ] een afbeelding

Een sleutel en een waarde.

</details>

<details>
<summary>Wanneer draait onUpgrade?</summary>

- [x] Als het versienummer hoger is dan dat van de bestaande database
- [ ] Bij elke start
- [ ] Alleen bij de eerste installatie

Bij de eerste keer draait onCreate.

</details>

<details>
<summary>Wat moet je met een Cursor doen?</summary>

- [x] Sluiten
- [ ] Serialiseren
- [ ] Registreren in het manifest

Het blok `use` doet dat automatisch.

</details>
