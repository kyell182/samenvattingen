# Les 13: Jetpack

Voor snel herhalen is er de [samenvatting van hoofdstuk 13](../samenvattingen/Hoofdstuk%2013%20-%20Jetpack%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Het probleem

Zet je alles in de activity, dan krijg je een klasse die tekent, rekent en netwerkt, niet te testen is en bij draaien haar data verliest.

![MVVM](./assets/mvvm.svg)

## ViewModel met LiveData

```kotlin
class TellerViewModel : ViewModel() {
    private val _teller = MutableLiveData(0)
    val teller: LiveData<Int> get() = _teller

    fun verhoog() { _teller.value = (_teller.value ?: 0) + 1 }
}

class MainActivity : AppCompatActivity() {
    private val viewModel: TellerViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        binding.plus.setOnClickListener { viewModel.verhoog() }
        viewModel.teller.observe(this) { binding.waarde.text = it.toString() }
    }
}
```

Waarom `by viewModels()` en niet `TellerViewModel()`? Zelf aanmaken geeft bij elke herstart een nieuw object. De delegate vraagt het **bestaande** op.

Tik 5 keer, draai het scherm: de activity is nieuw, het ViewModel niet, dus er staat nog 5.

## Room

SQL in een string geeft bij een tikfout pas een crash als die regel draait. Room controleert de query **bij het bouwen**.

## Compose

Bij XML zeg je **hoe** het scherm verandert (`textView.text = ...`). Bij Compose beschrijf je **wat** het scherm is voor een toestand, en Compose werkt het bij.

## Test jezelf

<details>
<summary>Wanneer wordt onCleared aangeroepen?</summary>

- [x] Als de activity definitief verdwijnt
- [ ] Bij elke draai van het scherm
- [ ] Bij onPause

Daarom overleeft de data een draai.

</details>

<details>
<summary>Welke drie delen heeft Room?</summary>

- [x] Entity, DAO, Database
- [ ] Model, View, ViewModel
- [ ] Activity, Service, Provider

MVVM is de tweede reeks.

</details>

<details>
<summary>Waarom geef je LiveData naar buiten en niet MutableLiveData?</summary>

- [x] Zodat alleen het ViewModel de waarde wijzigt
- [ ] Omdat observeren anders niet kan
- [ ] Voor de snelheid

Encapsulatie.

</details>
