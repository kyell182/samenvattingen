# Les 2: Kotlin

Deze les legt hoofdstuk 2 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 2](../samenvattingen/Hoofdstuk%202%20-%20Kotlin%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- `val` en `var` juist gebruiken;
- functies, voorwaarden en lussen schrijven;
- klassen, constructoren, overerving, interfaces en data classes toepassen;
- met collecties en lambda's werken;
- uitleggen hoe Kotlin `NullPointerException` voorkomt.

## De route door deze les

```mermaid
flowchart LR
    A["Basis<br/>1 tot 3"]:::app --> B["Objecten<br/>4 en 5"]:::ok --> C["Collecties en<br/>lambda's<br/>6"]:::let --> D["Null safety<br/>en trucs<br/>7 en 8"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Waarom Kotlin?

Android werd lang in Java geschreven. Java vraagt veel herhaalde code, en een vergeten `null`-controle laat de app crashen. Kotlin lost die twee dingen op en draait toch op dezelfde bytecode, dus je kan Java-bibliotheken gewoon blijven gebruiken. Google raadt Kotlin sinds 2019 aan als eerste keuze.

```mermaid
flowchart LR
    K["Kotlin-code"]:::app --> B["Java-bytecode"]:::let
    J["Java-code"]:::ok --> B
    B --> D["DEX"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Ter vergelijking, een klasse met twee velden:

```kotlin
data class Persoon(val naam: String, val leeftijd: Int)
```

In Java heb je voor hetzelfde een constructor, twee getters, `equals`, `hashCode` en `toString` nodig: tientallen regels.

## 2. Variabelen en functies

### val en var

```kotlin
val club = "Zwemclub"     // een keer toewijzen
var leden = 40            // mag veranderen
leden = 41
```

```mermaid
flowchart LR
    V["val club"]:::app -->|vast verbonden| O1["'Zwemclub'"]:::ok
    W["var leden"]:::let -->|eerst| O2["40"]:::fout
    W -->|daarna| O3["41"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Het type hoef je niet te typen: de compiler leidt het af (**type inference**). Wil je het toch: `var leden: Int = 40`.

**Waarom standaard `val`?** Wat niet kan veranderen, kan ook niet per ongeluk veranderen. Dat scheelt zoeken naar fouten.

> [!WARNING]
> **Valkuil:** `val` maakt de **verwijzing** vast, niet de inhoud. `val namen = mutableListOf<String>()` kan je niet vervangen, maar `namen.add("An")` mag wel.

<details>
<summary>Wat mag na `val lijst = mutableListOf(1)`?</summary>

- [ ] lijst = mutableListOf(2)
- [x] lijst.add(2)
- [ ] Geen van beide

De verwijzing ligt vast, de inhoud niet.

</details>

### Functies

```kotlin
fun grootste(a: Int, b: Int): Int {
    return if (a > b) a else b
}

// hetzelfde, korter: een expressiefunctie
fun grootste(a: Int, b: Int) = if (a > b) a else b
```

Onderdelen: `fun`, naam, parameters met type, `:` en het type van het resultaat. Geeft een functie niets terug, dan is dat type `Unit` en laat je het weg.

**Standaardwaarden en benoemde argumenten** maken meerdere versies van een functie overbodig:

```kotlin
fun groet(naam: String, aanspreking: String = "Dag", uitroep: Boolean = false) =
    "$aanspreking $naam" + if (uitroep) "!" else ""

groet("An")                          // Dag An
groet("An", "Hallo")                 // Hallo An
groet("An", uitroep = true)          // Dag An!
```

## 3. Voorwaarden en lussen

### if en when geven een waarde

```kotlin
val punten = 13
val oordeel = when {
    punten >= 16 -> "zeer goed"
    punten >= 10 -> "geslaagd"
    else -> "niet geslaagd"
}
```

```mermaid
flowchart TB
    S["punten = 13"]:::app --> A{">= 16 ?"}
    A -->|ja| R1["zeer goed"]:::ok
    A -->|nee| B{">= 10 ?"}
    B -->|ja| R2["geslaagd"]:::ok
    B -->|nee| R3["niet geslaagd"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

De takken worden **van boven naar onder** getest en de eerste die klopt wint. Zet je `>= 10` eerst, dan krijg je nooit "zeer goed".

`when` kan ook op waarden, bereiken en types testen:

```kotlin
when (x) {
    0 -> "nul"
    1, 2 -> "een of twee"
    in 3..9 -> "klein"
    else -> "groot"
}

when (getal) {
    is Int -> "geheel"      // na is mag je getal als Int gebruiken
    is Double -> "komma"
}
```

### Lussen en bereiken

| Code | Waarden |
| :-- | :-- |
| `for (i in 0..3)` | 0 1 2 3 |
| `for (i in 0 until 3)` | 0 1 2 |
| `for (i in 0..10 step 5)` | 0 5 10 |
| `for (i in 3 downTo 1)` | 3 2 1 |
| `for (naam in namen)` | elk element |

<details>
<summary>Wat print `for (i in 5 downTo 1 step 2) print(i)`?</summary>

- [x] 531
- [ ] 54321
- [ ] 42

Vanaf 5, telkens 2 lager.

</details>

## 4. Klassen en objecten

Een **klasse** is het plan, een **object** is een exemplaar volgens dat plan.

```kotlin
class Fiets(val merk: String) {
    var kilometers = 0

    fun rijd(afstand: Int) {
        kilometers += afstand
    }
}

val a = Fiets("Gazelle")     // geen new
val b = Fiets("Trek")
a.rijd(12)                   // b blijft op 0
```

```mermaid
flowchart TB
    K["class Fiets<br/>merk, kilometers, rijd()"]:::sleutel --> a["object a<br/>Gazelle, 12 km"]:::ok
    K --> b["object b<br/>Trek, 0 km"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Constructoren

```mermaid
flowchart LR
    S1["Student('Bo')"]:::let -->|this naam, 18| P["primaire constructor<br/>class Student(val naam, var leeftijd)"]:::app
    S2["Student()"]:::let -->|this 'onbekend'| P
    P --> I["init-blok"]:::ok --> O["object klaar"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class Student(val naam: String, var leeftijd: Int) {
    init {
        require(leeftijd >= 0) { "Leeftijd kan niet negatief zijn" }
    }
    constructor(naam: String) : this(naam, 18)
    constructor() : this("onbekend")
}
```

Elke weg loopt via de primaire constructor. Daardoor wordt de controle in `init` **altijd** uitgevoerd.

### Overerving

Klassen zijn in Kotlin standaard **final**. Wil je ervan erven, dan zet je er `open` voor, ook bij methodes die je wil overschrijven.

```kotlin
open class Persoon(val naam: String) {
    open fun rol() = "persoon"
}

class Docent(naam: String, val vak: String) : Persoon(naam) {
    override fun rol() = "docent $vak"
}
```

```mermaid
classDiagram
    class Persoon {
      <<open>>
      +String naam
      +rol() String
    }
    class Student {
      +rol() String
    }
    class Docent {
      +String vak
      +rol() String
    }
    Persoon <|-- Student
    Persoon <|-- Docent
```

```kotlin
val mensen: List<Persoon> = listOf(Docent("An", "Mobile"), Persoon("Bo"))
mensen.forEach { println(it.rol()) }   // docent Mobile, persoon
```

Dat is **polymorfisme**: dezelfde oproep, ander gedrag per type. Zo vermijd je lange `if`-ketens op het type.

### Interfaces

Een interface is een afspraak: "wie dit implementeert, kan dit". Een klasse erft van hoogstens een klasse, maar kan veel interfaces implementeren.

```kotlin
interface Betaalt {
    fun betaal(bedrag: Int)
    fun bewijs() = "ontvangstbewijs"     // mag een standaarduitvoering hebben
}

class Lid(naam: String) : Persoon(naam), Betaalt {
    override fun betaal(bedrag: Int) { println("$naam betaalt $bedrag") }
}
```

Achter een klasse staan haakjes `Persoon(naam)` omdat je haar constructor aanroept; achter een interface niet, want die heeft er geen.

<details>
<summary>Waarom faalt `class B : A()` als A een gewone klasse is?</summary>

- [ ] A heeft geen constructor
- [ ] Er moet implements staan
- [x] A is final, er ontbreekt open

Zonder open mag je niet erven.

</details>

## 5. Data class en singleton

```kotlin
data class Punt(val x: Int, val y: Int)
```

| Gratis | Wat het doet | Voorbeeld |
| :-- | :-- | :-- |
| `equals` | vergelijkt de inhoud | `Punt(1,2) == Punt(1,2)` is true |
| `hashCode` | nodig voor sets en maps | |
| `toString` | leesbare tekst | `Punt(x=1, y=2)` |
| `copy` | kopie met wijzigingen | `p.copy(y = 5)` |
| `componentN` | uitpakken | `val (x, y) = p` |

```mermaid
flowchart LR
    A["a"]:::app --> O1["Punt 1,2"]:::ok
    B["b"]:::app --> O2["Punt 1,2"]:::ok
    C["c = a"]:::app --> O1
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Bij deze drie geldt: `a == b` is **true** (zelfde inhoud), `a === b` is **false** (twee objecten), `a === c` is **true** (hetzelfde object).

Een **singleton** is een klasse met precies een object. In Kotlin volstaat `object`:

```kotlin
object Instellingen {
    var geluidAan = true
}
Instellingen.geluidAan = false
```

## 6. Collecties en lambda's

### Drie soorten

```mermaid
flowchart TB
    C["Collectie"]:::app --> L["List<br/>volgorde, dubbels mogen"]:::ok
    C --> S["Set<br/>geen dubbels"]:::let
    C --> M["Map<br/>sleutel naar waarde"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

| Alleen lezen | Aanpasbaar |
| :-- | :-- |
| `listOf` | `mutableListOf`, `ArrayList` |
| `setOf` | `mutableSetOf` |
| `mapOf` | `mutableMapOf`, `HashMap` |

```kotlin
val scores = mutableMapOf("An" to 14)
scores["Bo"] = 9
for ((naam, punten) in scores) println("$naam: $punten")
```

### Lambda's

Een **lambda** is een blok code dat je als waarde doorgeeft: `{ parameters -> inhoud }`. Zie hoe de lange vorm stap voor stap korter wordt:

```kotlin
val namen = listOf("Jo", "Katrien", "An")

namen.maxByOrNull({ naam: String -> naam.length })  // volledig
namen.maxByOrNull({ naam -> naam.length })          // type wordt afgeleid
namen.maxByOrNull() { naam -> naam.length }         // laatste lambda mag buiten de haakjes
namen.maxByOrNull { naam -> naam.length }           // lege haakjes weg
namen.maxByOrNull { it.length }                     // een parameter heet it
```

### Bewerkingen aan elkaar rijgen

```mermaid
flowchart LR
    A["8, 14, 17, 9"]:::app -->|"filter it >= 10"| B["14, 17"]:::let -->|"map it * 5"| C["70, 85"]:::sleutel -->|sum| D["155"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val totaal = listOf(8, 14, 17, 9).filter { it >= 10 }.map { it * 5 }.sum()
```

Elke stap maakt een **nieuwe** lijst; de oorspronkelijke blijft ongewijzigd. Andere nuttige: `any`, `all`, `count`, `sortedBy`, `groupBy`, `first`, `distinct`.

### Java-interfaces met een methode

Vraagt een Java-methode een interface met precies een methode, dan mag je er een lambda voor geven:

```kotlin
knop.setOnClickListener { opslaan() }     // in plaats van een object : OnClickListener
Thread { download() }.start()
```

<details>
<summary>Wat geeft `listOf(1,2,3,4).filter { it % 2 == 0 }.map { it * it }`?</summary>

- [ ] 1, 9
- [x] 4, 16
- [ ] 2, 4

Eerst de even getallen, dan het kwadraat.

</details>

## 7. Null safety

`null` betekent "er is geen object". Roep je er een methode op aan, dan crasht een Java-app met een `NullPointerException`. Kotlin verplaatst die fout naar het **compileren**.

```mermaid
flowchart LR
    T1["String<br/>nooit null"]:::ok
    T2["String?<br/>misschien null"]:::let
    T2 -->|"?.  ?:  let  if"| T1
    T2 -->|"!!"| X["op eigen risico"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
var naam: String = "An"
naam = null                  // compilerfout

var bijnaam: String? = null
bijnaam.length               // compilerfout: kan null zijn
```

| Gereedschap | Lees als | Voorbeeld |
| :-- | :-- | :-- |
| `?.` | alleen als niet null | `bijnaam?.length` |
| `?:` | anders dit | `bijnaam ?: "geen"` |
| `let` | voer dit blok uit als niet null | `bijnaam?.let { toon(it) }` |
| `if` | smart cast | `if (bijnaam != null) bijnaam.length` |
| `!!` | ik weet het zeker | `bijnaam!!.length` |

Een keten doorlopen:

```mermaid
flowchart LR
    A["gebruiker?"]:::let -->|niet null| B["adres?"]:::let -->|niet null| C["stad"]:::ok --> U["uitkomst"]:::app
    A -->|null| D["'onbekend'"]:::fout --> U
    B -->|null| D
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
val stad = gebruiker?.adres?.stad ?: "onbekend"
```

> [!WARNING]
> **Valkuil:** `!!` laat de code compileren, maar geeft de bescherming op. Is de waarde toch null, dan crasht de app alsnog.

<details>
<summary>Wat is het resultaat van `val s: String? = null; s?.length ?: -1`?</summary>

- [ ] null
- [ ] Een crash
- [x] -1

De elvis-operator vervangt null.

</details>

## 8. Handige trucs

**String interpolatie:** `"Dag $naam, je bent ${leeftijd + 1}"`. Bij een gewone variabele volstaat `$`, bij een uitdrukking zet je accolades.

**Destructuring:** `val (naam, punten) = student` werkt bij een data class en bij paren uit een map.

## Test jezelf

<details>
<summary>Welke declaratie kan later een andere waarde krijgen?</summary>

- [x] var x = 1
- [ ] val x = 1
- [ ] const val X = 1

Enkel var.

</details>

<details>
<summary>Wat doet `copy()` op een data class?</summary>

- [ ] Vergelijkt twee objecten
- [x] Maakt een nieuw object met dezelfde waarden, eventueel gewijzigd
- [ ] Verwijdert het object

Handig bij onveranderlijke data.

</details>

<details>
<summary>Wat is de naam van de enige parameter in een lambda als je er geen kiest?</summary>

- [x] it
- [ ] this
- [ ] arg

`it` werkt enkel bij precies een parameter.

</details>
