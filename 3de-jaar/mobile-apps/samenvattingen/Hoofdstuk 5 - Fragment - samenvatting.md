# Hoofdstuk 5: Fragment

> **In gewone woorden:** Een fragment is een stuk scherm dat je als een legoblok op verschillende plaatsen kan zetten. Het leeft altijd in een activity, en zijn beeld kan verdwijnen terwijl het blok zelf blijft bestaan.

Een herbruikbaar stuk UI met eigen layout, logica en lifecycle, **altijd binnen een activity**. Vooral om op tablets meer naast elkaar te tonen.

```mermaid
flowchart LR
    subgraph T["Telefoon"]
      a["lijst"]:::app -->|tik| b["detail"]:::ok
    end
    subgraph P["Tablet"]
      c["lijst"]:::app --- d["detail"]:::ok
    end
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
```

## Een fragment

```kotlin
class DetailFragment : Fragment() {
    private var _binding: FragmentDetailBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentDetailBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, state: Bundle?) { /* listeners */ }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
```

**Uitleg**

- **Twee variabelen:** `_binding` mag leeg zijn, `binding` is de handige niet-lege toegang.
- **Beeld maken:** `onCreateView` geeft de view terug; `false` omdat het systeem ze zelf in de container hangt.
- **Gedrag:** in `onViewCreated` bestaan de views en zet je listeners.
- **Opruimen:** `onDestroyView` laat het beeld los.

## Toevoegen

**Statisch** (ligt vast):

```xml
<androidx.fragment.app.FragmentContainerView
    android:id="@+id/links"
    android:name="be.vives.demo.LijstFragment"
    android:layout_width="match_parent"
    android:layout_height="match_parent" />
```

**Uitleg**

- **Vaste plaats:** `android:name` zegt welk fragment in deze container komt. Android maakt het zelf aan.

**Dynamisch** (kan wisselen):

```kotlin
supportFragmentManager.beginTransaction()
    .replace(R.id.container, DetailFragment())
    .addToBackStack(null)
    .commit()
```

**Uitleg**

- **Beginnen:** `beginTransaction` verzamelt wijzigingen.
- **Wisselen:** `replace` zet `DetailFragment` in `R.id.container`.
- **Onthouden:** `addToBackStack` zorgt dat de terugknop dit ongedaan maakt.
- **Uitvoeren:** zonder `commit()` gebeurt er niets.

| Bewerking | Effect |
|---|---|
| `add` | erbij |
| `replace` | huidige weg, nieuwe erin |
| `remove` | weg |
| `addToBackStack` | terugknop draait de transactie om |

## Lifecycle

| Activity | Fragment (extra in vet) |
|---|---|
| `onCreate` | **`onAttach`**, `onCreate`, **`onCreateView`**, **`onViewCreated`** |
| `onStart` | `onStart` |
| `onResume` | `onResume` |
| `onPause` | `onPause` |
| `onStop` | `onStop` |
| `onDestroy` | **`onDestroyView`**, `onDestroy`, **`onDetach`** |

```mermaid
stateDiagram-v2
    [*] --> Gekoppeld : onAttach, onCreate
    Gekoppeld --> MetView : onCreateView
    MetView --> Actief : onStart, onResume
    Actief --> MetView : onPause, onStop
    MetView --> Gekoppeld : onDestroyView
    Gekoppeld --> [*] : onDestroy, onDetach
```

- Met `addToBackStack`: de **view** verdwijnt, het **object** blijft. Daarom `_binding = null`.
- `onActivityCreated` is verouderd; gebruik `onViewCreated`.
- Toestanden: running, paused, stopped, destroyed, zoals bij een activity en afhankelijk van die activity.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="fragment-lifecycle" />

## Communicatie

| Van | Naar | Hoe |
|---|---|---|
| activity | fragment | `supportFragmentManager.findFragmentById(R.id.x) as DetailFragment` |
| fragment | activity | `requireActivity()` of een interface |
| fragment | fragment | gedeeld ViewModel: `by activityViewModels()` |

```kotlin
val f = DetailFragment().apply { arguments = bundleOf("id" to 3) }   // gegevens meegeven
val id = arguments?.getInt("id")
viewModel.gekozen.observe(viewLifecycleOwner) { toon(it) }
```

**Uitleg**

- **Meegeven:** `arguments` is een Bundle die Android bewaart als het het fragment opnieuw maakt.
- **Meeluisteren:** `observe(viewLifecycleOwner)` stopt vanzelf als het beeld weg is.

Geen constructorparameters: het systeem maakt fragments opnieuw met een lege constructor.

## Layouts per scherm

| Map | Wanneer |
|---|---|
| `layout/` | standaard |
| `layout-sw600dp/` | kortste zijde minstens 600 dp (tablet) |
| `layout-land/` | liggend |
| `values-night/`, `values-fr/` | donker, Frans |

Zelfde bestandsnaam in elke map; Android kiest. In code: `findViewById<View>(R.id.detail) != null` zegt of je in de tabletlayout zit.

## Extension functions

```kotlin
fun String.aantalLetters(): Int = count { it.isLetter() }
"Mobile 2026".aantalLetters()     // 6
```

**Uitleg**

- **Erbij plakken:** `String.` voor de naam betekent dat elke tekst deze functie krijgt.
- **Tellen:** `count { it.isLetter() }` telt alleen de letters, dus cijfers en spaties niet.

Voegt een functie toe aan een bestaande klasse zonder ze te wijzigen. `this` is het object; geen toegang tot private leden.

## Operator overloading

```kotlin
class Geld(val waarde: Int) {
    operator fun plus(ander: Geld) = Geld(waarde + ander.waarde)
    operator fun plus(bedrag: Int) = Geld(waarde + bedrag)
}
operator fun String.times(n: Int) = repeat(n)
```

**Uitleg**

- **Plus zelf kiezen:** `operator fun plus` laat `Geld(5) + Geld(10)` werken.
- **Twee varianten:** een voor geld en een voor een gewoon getal; Kotlin kiest op het type.
- **Herhalen:** `"ha" * 3` geeft `hahaha`.

| Operator | Functie |
|---|---|
| `+ - * / %` | `plus`, `minus`, `times`, `div`, `rem` |
| `++ --` | `inc`, `dec` |
| `== > <` | `equals`, `compareTo` |
| `a[i]`, `a in b` | `get`, `contains` |

## Typische fouten

- `addToBackStack` vergeten: terugknop sluit de app.
- `commit()` vergeten.
- `inflate(..., container, true)` in `onCreateView`: crash.
