# Les 3: Activity en Intent

Voor snel herhalen is er de [samenvatting van hoofdstuk 3](../samenvattingen/Hoofdstuk%203%20-%20Activity%20en%20Intent%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Activity en back stack

Een activity is een scherm. Android stapelt ze:

![Back stack](./assets/backstack.svg)

## Lifecycle

![Lifecycle van een activity](./assets/activity-lifecycle.svg)

Waarom zoveel callbacks? Een gsm heeft weinig geheugen en de gebruiker wordt voortdurend onderbroken (oproep, melding, andere app). Het systeem vertelt je app daarom wanneer ze zichtbaar is, wanneer ze invoer krijgt en wanneer ze mag opruimen.

- Wat je in `onResume` **start** (camera, sensor), **stop** je in `onPause`.
- `onPause` moet snel zijn: het volgende scherm wacht erop.

## Draaien van het scherm

Draaien is een configuratiewijziging. Android gooit de activity weg en maakt een nieuwe, omdat er een andere layout kan horen bij liggend. Een teller in een gewone variabele staat daarna weer op 0.

```kotlin
override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    outState.putInt("teller", teller)
}
```

## Intents

Een intent scheidt **wat** je wil van **wie** het doet. Expliciet: je kiest de klasse. Impliciet: je zegt "toon deze webpagina" en het systeem zoekt via intent filters wie dat kan.

```kotlin
// A: start B en wacht op antwoord
private val vraagNaam = registerForActivityResult(
    ActivityResultContracts.StartActivityForResult()
) { resultaat ->
    if (resultaat.resultCode == RESULT_OK) {
        binding.naam.text = resultaat.data?.getStringExtra("naam")
    }
}
vraagNaam.launch(Intent(this, B::class.java))

// B: geef antwoord
setResult(RESULT_OK, Intent().putExtra("naam", "An"))
finish()
```

## Test jezelf

<details>
<summary>Welke callback komt niet bij het allereerste starten?</summary>

- [x] onRestart
- [ ] onStart
- [ ] onResume

onRestart komt enkel van gestopt terug.

</details>

<details>
<summary>Er verschijnt een dialoog-activity boven A. Wat krijgt A?</summary>

- [x] Alleen onPause
- [ ] onPause en onStop
- [ ] onDestroy

A blijft deels zichtbaar.

</details>

<details>
<summary>`Intent(Intent.ACTION_DIAL)` is</summary>

- [x] impliciet
- [ ] expliciet
- [ ] een PendingIntent

Je noemt een actie, geen klasse.

</details>

<details>
<summary>Welke launch mode hergebruikt de activity enkel als ze bovenaan staat?</summary>

- [x] singleTop
- [ ] singleTask
- [ ] standard

singleTask zoekt in de hele task.

</details>
