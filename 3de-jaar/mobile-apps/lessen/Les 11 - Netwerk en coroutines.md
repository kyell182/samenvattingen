# Les 11: Netwerk en coroutines

Voor snel herhalen is er de [samenvatting van hoofdstuk 11](../samenvattingen/Hoofdstuk%2011%20-%20Netwerk%20en%20coroutines%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Van verzoek tot scherm

Een netwerkverzoek duurt al snel honderden milliseconden. Het mag dus niet op de main thread, en het resultaat moet er wel weer naartoe.

## Coroutines

![Thread tegenover coroutine](./assets/coroutine.svg)

Rekenvoorbeeld: drie verzoeken van elk 1 seconde. Na elkaar duurt dat 3 seconden. Met `async` lopen ze samen en duurt het ongeveer 1 seconde.

```kotlin
lifecycleScope.launch {
    val a = async { api.haalOp(1) }
    val b = async { api.haalOp(2) }
    val c = async { api.haalOp(3) }
    toon(listOf(a.await(), b.await(), c.await()))
}
```

Waarom een scope? Verdwijnt het scherm, dan annuleert `lifecycleScope` alle coroutines erin. Bij `GlobalScope` lopen ze door.

## JSON

```json
{ "id": 3, "naam": "An" }
```

```kotlin
data class Gebruiker(val id: Int, val naam: String)
val g = Gson().fromJson(tekst, Gebruiker::class.java)
```

## Test jezelf

<details>
<summary>Wat doet een coroutine als ze suspendeert?</summary>

- [x] Ze geeft de thread vrij
- [ ] Ze blokkeert de thread
- [ ] Ze start een nieuw proces

Daarom zijn coroutines goedkoop.

</details>

<details>
<summary>Welke dispatcher past bij een netwerkverzoek?</summary>

- [x] Dispatchers.IO
- [ ] Dispatchers.Main
- [ ] Dispatchers.Default

Default is voor rekenwerk.

</details>

<details>
<summary>Welke bouwer geeft een resultaat?</summary>

- [x] async
- [ ] launch
- [ ] thread

Je haalt het op met await.

</details>
