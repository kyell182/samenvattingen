# Hoofdstuk 2: Kotlin

## Basis

```kotlin
val vast = 1              // niet opnieuw toewijzen
var teller: Int = 0       // wel
fun som(a: Int, b: Int = 0): Int = a + b
"Dag $naam, ${naam.length} letters"
```

## Controlestructuren

```kotlin
val max = if (a > b) a else b
val oordeel = when {
    punten >= 16 -> "goed"
    punten >= 10 -> "geslaagd"
    else -> "niet geslaagd"
}
for (i in 0 until 10 step 2) { }   // 0..10 telt 10 mee, until niet
for (i in 10 downTo 1) { }
```

## OOP

```kotlin
open class Persoon(val naam: String)
class Student(naam: String, val nr: Int) : Persoon(naam)
interface Studeert { fun studeer() }
data class Gsm(val merk: String, val prijs: Int)
object Register { val lijst = mutableListOf<String>() }   // singleton
```

- Klassen en functies zijn standaard **final**; erven kan pas met `open`.
- Primaire constructor in de kop, `init` voor initialisatie, secundaire met `constructor(...) : this(...)`.
- Data class: `equals`, `hashCode`, `toString`, `copy` automatisch.

## Collecties en lambda's

```kotlin
val l = listOf("appel", "kiwi")          // alleen lezen
val m = mutableListOf("a")
val s = setOf(1, 2)
val map = mapOf("a" to 1)
l.filter { it.length > 4 }.map { it.uppercase() }
l.maxByOrNull { it.length }
l.any { it.startsWith("a") }             // ook all, count, sortedBy
```

## Null safety

| Syntax | Betekenis |
|---|---|
| `String?` | mag null zijn |
| `a?.b` | enkel als `a` niet null |
| `a ?: b` | `b` als `a` null is |
| `a!!` | "zeker niet null", anders NullPointerException |
| `a?.let { }` | blok enkel als niet null |
