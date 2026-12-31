# Les 2: Kotlin

Voor snel herhalen is er de [samenvatting van hoofdstuk 2](../samenvattingen/Hoofdstuk%202%20-%20Kotlin%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Waarom Kotlin?

Kotlin draait op dezelfde bytecode als Java, maar is korter en vangt een veelgemaakte fout, de `NullPointerException`, al **bij het compileren**.

## Null safety stap voor stap

```kotlin
var a: String = "hallo"
var b: String? = null

a.length        // mag: kan niet null zijn
b.length        // compilerfout
b?.length       // null
b?.length ?: 0  // 0
b!!.length      // compileert, maar crasht
```

De compiler dwingt je dus na te denken. `!!` zegt "denk niet na", en dan ben je de bescherming kwijt.

## Klassen

```kotlin
open class Persoon(val naam: String) {
    open fun begroet() = "Dag, ik ben $naam"
}

class Student(naam: String, val opleiding: String) : Persoon(naam) {
    constructor(naam: String) : this(naam, "ICT")
    override fun begroet() = "${super.begroet()} en ik studeer $opleiding"
}
```

Waarom standaard `final`? Zo erf je niet per ongeluk van een klasse die daar niet op voorzien is.

## Data class

Een gewone klasse vergelijkt met `==` of het **hetzelfde object** is als je `equals` niet zelf schrijft. Een data class vergelijkt de **inhoud**. `===` vergelijkt altijd of het hetzelfde object is.

## Lambda's op collecties

```kotlin
val punten = listOf(8, 14, 17, 9)
punten.filter { it >= 10 }      // [14, 17]
    .map { it * 5 }             // [70, 85]
    .sum()                      // 155
```

## Test jezelf

<details>
<summary>Wat doet `val x: String? = null` gevolgd door `x?.length ?: 5`?</summary>

- [x] Geeft 5
- [ ] Geeft null
- [ ] Crasht

`x?.length` is null, dus de elvis-operator kiest 5.

</details>

<details>
<summary>Welke klasse krijgt automatisch `copy()`?</summary>

- [x] data class
- [ ] open class
- [ ] object

Ook equals, hashCode en toString.

</details>

<details>
<summary>Wat print `for (i in 0 until 3) print(i)`?</summary>

- [x] 012
- [ ] 0123
- [ ] 123

`until` telt de bovengrens niet mee.

</details>
