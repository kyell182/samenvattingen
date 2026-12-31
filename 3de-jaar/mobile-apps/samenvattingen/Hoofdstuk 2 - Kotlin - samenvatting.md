# Hoofdstuk 2: Kotlin

> **In gewone woorden:** Kotlin is Java met minder typwerk en met een vangnet: de compiler weigert code waarin iets leeg zou kunnen zijn zonder dat jij daar rekening mee houdt.

Draait op dezelfde bytecode als Java, is korter en veiliger (null safety). Java-bibliotheken blijven bruikbaar.

## Variabelen

```kotlin
val vast = 1                 // een keer toewijzen
var teller: Int = 0          // mag veranderen
const val MAX = 10           // constante, bekend bij het compileren
val tekst = "Dag $naam, ${naam.length} letters"
```

**Uitleg**

- **Vast of veranderlijk:** `val` krijg je maar een keer, `var` mag later anders. Kies `val` tenzij het echt moet veranderen.
- **Constante:** `const val` is al bekend voor de app draait.
- **Template:** `$naam` en `${...}` zetten een waarde midden in een tekst.

- **Type inference:** het type wordt afgeleid.
- `val` legt de verwijzing vast, niet de inhoud: aan een `val`-`mutableList` kan je toevoegen.
- Types: `Int`, `Long`, `Float`, `Double`, `Boolean`, `Char`, `String`. Omzetten: `"5".toInt()`, `"x".toIntOrNull()`.

## Functies

```kotlin
fun som(a: Int, b: Int = 0): Int = a + b     // expressiefunctie, standaardwaarde
som(3)
som(a = 1, b = 2)                            // benoemde argumenten
```

**Uitleg**

- **Korte vorm:** na `=` staat meteen de uitkomst, zonder accolades of `return`.
- **Standaardwaarde:** omdat `b` al 0 is, mag je `som(3)` schrijven.
- **Benoemd:** met `a = 1, b = 2` zie je bij de oproep wat elk getal betekent.

Geen resultaat = type `Unit`.

## Controlestructuren

```kotlin
val max = if (a > b) a else b                // if geeft een waarde
val oordeel = when {
    punten >= 16 -> "goed"
    punten >= 10 -> "geslaagd"
    else -> "niet geslaagd"
}
when (x) {
    1, 2 -> "laag"
    in 3..9 -> "midden"
    is Int -> "getal"
    else -> "?"
}
while (i < 10) i++
```

**Uitleg**

- **Uitkomst bewaren:** `if` en `when` geven een waarde terug, dus je kan ze meteen aan een `val` toewijzen.
- **Volgorde telt:** `when` stopt bij de eerste tak die klopt.
- **Type testen:** na `is Int` mag je `x` in die tak als getal gebruiken.

| Lus | Waarden |
|---|---|
| `for (i in 0..3)` | 0 1 2 3 |
| `for (i in 0 until 3)` | 0 1 2 |
| `for (i in 0..10 step 5)` | 0 5 10 |
| `for (i in 3 downTo 1)` | 3 2 1 |

## Klassen

```kotlin
open class Persoon(val naam: String, var leeftijd: Int) {
    init { require(leeftijd >= 0) }
    constructor(naam: String) : this(naam, 0)      // secundair, roept primair aan
    open fun rol() = "persoon"
}

class Student(naam: String, leeftijd: Int) : Persoon(naam, leeftijd) {
    override fun rol() = "student"
}
```

**Uitleg**

- **Ouder:** `open class Persoon` mag je uitbreiden; `init` controleert de leeftijd bij elk nieuw object.
- **Tweede weg:** de secundaire `constructor` roept de primaire aan met leeftijd 0.
- **Kind:** `Student` geeft zijn waarden door aan `Persoon` en vervangt `rol()` met `override`.

- Geen `new`.
- Klassen en methodes zijn standaard **final**: `open` om te erven of te overschrijven.
- `val`/`var` in de primaire constructor maakt er eigenschappen van.
- Zichtbaarheid: `public` (standaard), `private`, `protected`, `internal` (zelfde module).

```kotlin
interface Betaalt {
    fun betaal(bedrag: Int)
    fun bewijs() = "ok"              // standaarduitvoering
}
class Lid(naam: String) : Persoon(naam), Betaalt {
    override fun betaal(bedrag: Int) { }
}
```

**Uitleg**

- **Afspraak:** `Betaalt` zegt wat een klasse moet kunnen, niet hoe.
- **Invullen:** `Lid` erft de gegevens van `Persoon` en belooft met `override fun betaal` de afspraak na te komen.

Een klasse erft van **een** klasse, maar implementeert **meerdere** interfaces.

```mermaid
classDiagram
    class Persoon {
      <<open>>
      +rol() String
    }
    class Betaalt {
      <<interface>>
      +betaal(bedrag)
    }
    Persoon <|-- Lid
    Betaalt <|.. Lid
```

## Data class en object

```kotlin
data class Punt(val x: Int, val y: Int)
val (x, y) = Punt(1, 2)              // destructuring
val q = Punt(1, 2).copy(y = 5)

object Instellingen { var geluid = true }     // singleton
```

**Uitleg**

- **Gegevensklasse:** `Punt` krijgt vanzelf vergelijken, afdrukken en kopieren.
- **Uitpakken:** `val (x, y)` haalt beide velden er in een keer uit.
- **Kopie:** `copy(y = 5)` maakt een nieuw punt; het oude blijft zoals het was.
- **Een exemplaar:** van `object Instellingen` bestaat er precies een, voor de hele app.

Data class geeft `equals`, `hashCode`, `toString`, `copy`, `componentN`. `==` vergelijkt inhoud, `===` identiteit.

## Collecties

| | Volgorde | Dubbels | Aanpasbaar maken |
|---|---|---|---|
| `listOf` | ja | ja | `mutableListOf`, `ArrayList` |
| `setOf` | nee | nee | `mutableSetOf` |
| `mapOf("a" to 1)` | op sleutel | sleutels uniek | `mutableMapOf`, `HashMap` |

```kotlin
val scores = mutableMapOf("An" to 14)
scores["Bo"] = 9
for ((naam, punten) in scores) println("$naam $punten")
```

**Uitleg**

- **Toevoegen:** `scores["Bo"] = 9` maakt de sleutel aan of overschrijft haar.
- **Overlopen:** `(naam, punten)` pakt elk paar meteen uit.

## Lambda's

`{ parameters -> inhoud }`, de laatste regel is het resultaat.

```kotlin
namen.maxByOrNull({ n: String -> n.length })   // volledig
namen.maxByOrNull { it.length }                // korst: buiten haakjes, it
```

**Uitleg**

- **Zelfde vraag, korter:** beide regels zoeken de langste naam. Heeft een lambda een parameter, dan heet die vanzelf `it`, en als laatste argument mag ze buiten de haakjes.

| Functie | Doet |
|---|---|
| `filter` | houdt wat voldoet |
| `map` | vormt elk element om |
| `sum`, `count`, `maxByOrNull` | een uitkomst |
| `any`, `all` | minstens een, allemaal |
| `sortedBy`, `groupBy`, `first` | sorteren, groeperen, eerste |

```kotlin
listOf(8, 14, 17).filter { it >= 10 }.map { it * 5 }.sum()   // 155
knop.setOnClickListener { opslaan() }      // lambda voor een Java-interface met een methode
```

**Uitleg**

- **Van links naar rechts:** `filter` houdt 14 en 17 over, `map` maakt er 70 en 85 van, `sum` geeft 155.
- **Zonder haakjes:** de lambda achter `setOnClickListener` is wat er bij een tik gebeurt.

## Null safety

```mermaid
flowchart LR
    A["String<br/>nooit null"]:::ok
    B["String?<br/>misschien null"]:::let -->|"?.  ?:  let  if"| A
    B -->|"!!"| C["NPE als toch null"]:::fout
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Vorm | Betekenis |
|---|---|
| `s?.length` | null als `s` null is |
| `s?.length ?: 0` | anders 0 (elvis) |
| `s?.let { gebruik(it) }` | enkel als niet null |
| `if (s != null) s.length` | smart cast |
| `s!!.length` | dwingen, kan crashen |
| `lateinit var x: T` | later invullen (hoofdstuk 4) |

```kotlin
val stad = gebruiker?.adres?.stad ?: "onbekend"
```

**Uitleg**

- **Veilig doorlopen:** elk `?.` stopt zodra iets `null` is.
- **Terugvallen:** `?:` levert dan `"onbekend"`, zodat `stad` nooit leeg is.

## Typische fouten

- `val` willen wijzigen, of `listOf` willen aanvullen.
- `when`-takken in de verkeerde volgorde: de eerste die klopt wint.
- `until` en `..` verwarren.
- `open` vergeten bij overerving.
