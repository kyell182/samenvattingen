# Les 6: Broadcasts

Voor snel herhalen is er de [samenvatting van hoofdstuk 6](../samenvattingen/Hoofdstuk%206%20-%20Broadcasts%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Het idee

De zender weet niet wie luistert. Zo kan een app reageren op "batterij bijna leeg" zonder telkens zelf te vragen hoe vol de batterij is.

![Normale en geordende broadcast](./assets/broadcast.svg)

## Dynamisch registreren

```kotlin
private val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        binding.tijd.text = "De minuut is veranderd"
    }
}

override fun onStart() {
    super.onStart()
    registerReceiver(receiver, IntentFilter(Intent.ACTION_TIME_TICK))
}

override fun onStop() {
    super.onStop()
    unregisterReceiver(receiver)   // anders lekt de activity
}
```

Voor een eigen broadcast geef je sinds Android 14 bij het registreren mee of andere apps ze mogen sturen: `ContextCompat.registerReceiver(this, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)`.

## Higher-order functions

Ze laten je het **vaste** deel een keer schrijven en het **variabele** deel meegeven.

```kotlin
fun meet(naam: String, blok: () -> Unit) {
    val start = System.currentTimeMillis()
    blok()
    Log.d(naam, "${System.currentTimeMillis() - start} ms")
}
meet("sorteren") { lijst.sort() }
```

## Test jezelf

<details>
<summary>Welke broadcast kan je tegenhouden?</summary>

- [x] Geordende
- [ ] Normale
- [ ] Allebei

Met abortBroadcast, door een receiver met hogere prioriteit.

</details>

<details>
<summary>Welke statische receiver werkt nog?</summary>

- [x] BOOT_COMPLETED
- [ ] TIME_TICK
- [ ] een eigen impliciete actie

Een van de systeemuitzonderingen.

</details>

<details>
<summary>Waarom mag onReceive geen lang werk doen?</summary>

- [x] Ze draait op de main thread
- [ ] Ze heeft geen Context
- [ ] Ze draait op de server

De app zou bevriezen.

</details>
