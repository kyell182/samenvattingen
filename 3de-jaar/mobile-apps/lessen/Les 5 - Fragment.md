# Les 5: Fragment

Deze les legt hoofdstuk 5 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 5](../samenvattingen/Hoofdstuk%205%20-%20Fragment%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen welk probleem fragments oplossen;
- een fragment statisch en dynamisch toevoegen;
- de lifecycle vergelijken met die van een activity;
- fragments laten communiceren en een tabletlayout maken;
- extension functions en operator overloading schrijven.

## De route door deze les

```mermaid
flowchart LR
    A["Waarom<br/>1"]:::app --> B["Toevoegen<br/>2 en 3"]:::ok --> C["Lifecycle<br/>4"]:::let --> D["Samenwerken<br/>en tablets<br/>5 en 6"]:::sleutel --> E["Kotlin<br/>7"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Welk probleem lost een fragment op?

Een nieuwsapp toont titels en artikels. Op een telefoon zet je elk op een eigen scherm. Op een tablet zou een lijst met korte titels het grootste deel van het scherm leeg laten.

```mermaid
flowchart TB
    subgraph T["Telefoon: twee stappen"]
      direction LR
      t1["titels"]:::app -->|tik| t2["artikel"]:::ok
    end
    subgraph P["Tablet: naast elkaar"]
      direction LR
      p1["titels"]:::app --- p2["artikel"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Met een **fragment** maak je "titels" en "artikel" elk een keer, als herbruikbaar blok met eigen layout, logica en lifecycle. De activity beslist hoe ze geschikt worden. Een fragment bestaat nooit zonder activity.

```mermaid
flowchart TB
    A["Activity<br/>het venster"]:::sleutel --> F1["Fragment titels<br/>eigen layout en code"]:::app
    A --> F2["Fragment artikel<br/>eigen layout en code"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 2. Een fragment maken

Twee onderdelen: een layout en een klasse.

```kotlin
class TitelsFragment : Fragment() {
    private var _binding: FragmentTitelsBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?,
    ): View {
        _binding = FragmentTitelsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        binding.verversButton.setOnClickListener { ververs() }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
```

Let op het verschil met een activity: je roept geen `setContentView` aan, je **geeft de view terug**. Het derde argument `false` zegt: hang ze nog niet in de container, dat doet het systeem.

## 3. Toevoegen: statisch of dynamisch

```mermaid
flowchart TB
    Q{"Moet het fragment<br/>tijdens het gebruik<br/>vervangen worden?"} -->|nee| S["Statisch<br/>in de XML"]:::ok
    Q -->|ja| D["Dynamisch<br/>FragmentTransaction in code"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Statisch

```xml
<androidx.fragment.app.FragmentContainerView
    android:id="@+id/titels"
    android:name="be.vives.nieuws.TitelsFragment"
    android:layout_width="match_parent"
    android:layout_height="match_parent" />
```

### Dynamisch

```kotlin
supportFragmentManager.beginTransaction()
    .replace(R.id.container, ArtikelFragment())
    .addToBackStack(null)
    .commit()
```

```mermaid
sequenceDiagram
    participant A as Activity
    participant M as FragmentManager
    participant F as ArtikelFragment
    A->>M: beginTransaction
    A->>M: replace(container, ArtikelFragment)
    A->>M: addToBackStack
    A->>M: commit
    M->>F: onAttach, onCreate, onCreateView
```

Een **transactie** verzamelt wijzigingen en voert ze samen uit bij `commit`.

| Bewerking | Effect |
| :-- | :-- |
| `add` | zet een fragment erbij, het vorige blijft |
| `replace` | haalt weg wat er zit en zet het nieuwe |
| `remove` | haalt weg |
| `addToBackStack` | de terugknop draait deze transactie om |

```mermaid
flowchart LR
    A["replace zonder<br/>addToBackStack"]:::fout --> A1["terugknop sluit<br/>de activity"]:::fout
    B["replace met<br/>addToBackStack"]:::ok --> B1["terugknop toont<br/>het vorige fragment"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

> [!NOTE]
> Het boek (p. 228) laadt fragments met een verouderde klikaanpak. Gebruik view binding en `supportFragmentManager` zoals hierboven.

<details>
<summary>Je drukt na een replace op terug en de app sluit. Wat ontbreekt?</summary>

- [ ] commit
- [ ] setContentView
- [x] addToBackStack

Zonder back stack is er niets om naar terug te keren.

</details>

## 4. De lifecycle

![Lifecycle van een fragment naast een activity](./assets/fragment-lifecycle.svg)

### Waarom zoveel extra stappen?

Een fragment heeft twee dingen die los van elkaar kunnen verdwijnen: het **object** en zijn **view**.

```mermaid
stateDiagram-v2
    [*] --> Gekoppeld : onAttach, onCreate
    Gekoppeld --> MetView : onCreateView, onViewCreated
    MetView --> Actief : onStart, onResume
    Actief --> MetView : onPause, onStop
    MetView --> Gekoppeld : onDestroyView
    Gekoppeld --> [*] : onDestroy, onDetach
```

Vervang je een fragment met `addToBackStack`, dan gaat de **view** weg (geheugen vrij) maar blijft het **object** bestaan. Bij terugkeren volgt opnieuw `onCreateView`. Daarom zet je `_binding = null` in `onDestroyView`: anders houdt het fragment een weggegooide view vast (geheugenlek).

| Toestand | Wanneer bij een fragment |
| :-- | :-- |
| running | de activity is actief en het fragment zichtbaar |
| paused | de activity is gepauzeerd |
| stopped | de activity is gestopt, of het fragment zit op de back stack |
| destroyed | de activity verdwijnt, of verwijderd zonder back stack |

`onActivityCreated` is verouderd: gebruik `onViewCreated`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="fragment-lifecycle" />

## 5. Fragments laten samenwerken

Een fragment mag niet rechtstreeks in een ander fragment grijpen: dan kan je ze niet meer apart gebruiken.

```mermaid
flowchart TB
    L["TitelsFragment"]:::app -->|"kies(artikel)"| VM["Gedeeld ViewModel"]:::sleutel
    VM -->|observeert| R["ArtikelFragment"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
class NieuwsViewModel : ViewModel() {
    val gekozen = MutableLiveData<Artikel>()
}

// in TitelsFragment
private val viewModel: NieuwsViewModel by activityViewModels()
viewModel.gekozen.value = artikel

// in ArtikelFragment
viewModel.gekozen.observe(viewLifecycleOwner) { binding.titel.text = it.titel }
```

`activityViewModels` geeft beide fragments **hetzelfde** object, dat van de activity. `viewLifecycleOwner` stopt het observeren wanneer de view verdwijnt.

De eenvoudige weg uit het boek:

| Van | Naar | Code |
| :-- | :-- | :-- |
| activity | fragment | `supportFragmentManager.findFragmentById(R.id.titels) as TitelsFragment` |
| fragment | activity | `requireActivity()` |

Gegevens meegeven bij het maken doe je met een `Bundle` in `arguments`, niet met een constructorparameter: het systeem moet het fragment opnieuw kunnen maken met een lege constructor.

```kotlin
val f = ArtikelFragment().apply { arguments = bundleOf("titel" to "Examen") }
val titel = arguments?.getString("titel")
```

## 6. Een andere layout voor tablets

Android kiest een layout op basis van de **mapnaam**. Die toevoeging heet een **qualifier**.

```mermaid
flowchart TB
    R["R.layout.activity_main"]:::app --> Q{"Kleinste breedte<br/>minstens 600 dp?"}
    Q -->|nee| A["res/layout/activity_main.xml<br/>een container"]:::ok
    Q -->|ja| B["res/layout-sw600dp/activity_main.xml<br/>twee containers naast elkaar"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

`sw600dp` is **smallest width**: de kortste zijde van het scherm, dus gelijk in staande en liggende stand. In code kan je zien welke geladen is:

```kotlin
val isTablet = findViewById<View>(R.id.detailContainer) != null
```

Andere qualifiers: `-land` (liggend), `-large`, `-night` (donkere modus), `-fr` (Frans).

<details>
<summary>Hoe kiest Android de tabletlayout?</summary>

- [ ] Je test zelf de breedte in code
- [x] Via de map layout-sw600dp
- [ ] Via het manifest

De qualifier in de mapnaam volstaat.

</details>

## 7. Kotlin: extension functions en operator overloading

### Extension function

Je wil vaak tellen hoeveel letters in een tekst staan. Je kan de klasse `String` niet aanpassen, maar je kan er wel een functie "aan hangen".

```kotlin
fun String.aantalLetters(): Int {
    var aantal = 0
    for (teken in this) if (teken.isLetter()) aantal++
    return aantal
}

"Mobile 2026!".aantalLetters()     // 6
```

```mermaid
flowchart LR
    A["'Mobile 2026!'<br/>.aantalLetters()"]:::app -->|compiler maakt ervan| B["aantalLetters(deze tekst)<br/>een gewone functie"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Binnen de functie is `this` het object. De klasse zelf verandert niet, en je kan niet aan haar private leden.

### Operator overloading

`+` roept in werkelijkheid een methode `plus` aan. Die kan je voor eigen klassen schrijven met `operator`.

```kotlin
class Geld(val waarde: Int) {
    operator fun plus(ander: Geld) = Geld(waarde + ander.waarde)
    operator fun plus(bedrag: Int) = Geld(waarde + bedrag)
}

val som = Geld(5) + Geld(10)    // waarde 15
val meer = som + 3              // waarde 18
```

| Uitdrukking | Functie |
| :-- | :-- |
| `a + b` | `a.plus(b)` |
| `a - b` | `a.minus(b)` |
| `a * b` | `a.times(b)` |
| `a / b` | `a.div(b)` |
| `a++` | `a.inc()` |
| `a == b` | `a.equals(b)` |
| `a > b` | `a.compareTo(b) > 0` |
| `a[i]` | `a.get(i)` |
| `a in b` | `b.contains(a)` |

Je kan beide combineren:

```kotlin
operator fun String.times(n: Int) = repeat(n)
"ha" * 3     // hahaha
```

## Test jezelf

<details>
<summary>Wat geef je terug in onCreateView?</summary>

- [ ] een Boolean
- [ ] niets
- [x] de root view van de layout

Het systeem plaatst die view in de container.

</details>

<details>
<summary>Welke callback hoort niet bij een activity?</summary>

- [x] onCreateView
- [ ] onStart
- [ ] onPause

Fragments bouwen hun view apart.

</details>

<details>
<summary>Waarom `_binding = null` in onDestroyView?</summary>

- [ ] Anders compileert het niet
- [x] Het fragment kan langer leven dan zijn view
- [ ] Om de activity te sluiten

Zo vermijd je een geheugenlek.

</details>

<details>
<summary>Welke functie maakt `a * b` mogelijk?</summary>

- [x] times
- [ ] multiply
- [ ] star

Met het woord operator.

</details>
