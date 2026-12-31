# Les 5: Fragment

Voor snel herhalen is er de [samenvatting van hoofdstuk 5](../samenvattingen/Hoofdstuk%205%20-%20Fragment%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Waarom?

Op een telefoon toon je een lijst, en na een klik een nieuw scherm met details. Op een tablet is er plaats voor beide. Met fragmenten schrijf je lijst en detail **een keer** en schik je ze per schermgrootte anders.

## Lifecycle

![Lifecycle van fragment naast activity](./assets/fragment-lifecycle.svg)

Waarom aparte callbacks voor de view? Een fragment op de back stack blijft bestaan terwijl zijn view weggegooid wordt om geheugen te sparen. Zet daarom je binding op null in `onDestroyView`.

```kotlin
class DetailFragment : Fragment() {
    private var _binding: FragmentDetailBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?): View {
        _binding = FragmentDetailBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, state: Bundle?) {
        binding.titel.text = arguments?.getString("titel")
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
```

## Extension functions en operators

Een extension is in werkelijkheid een gewone functie die het object als verborgen parameter krijgt. Ze wijzigt de klasse dus niet en kan niet aan private leden.

## Test jezelf

<details>
<summary>Waar bouw je de layout van een fragment op?</summary>

- [x] onCreateView
- [ ] onAttach
- [ ] onResume

onViewCreated volgt erna.

</details>

<details>
<summary>Wat gebeurt er bij replace met addToBackStack?</summary>

- [x] Enkel de view van het oude fragment wordt vernietigd
- [ ] Het oude fragment verdwijnt volledig
- [ ] De activity herstart

Bij terugkeren volgt opnieuw onCreateView.

</details>

<details>
<summary>Welke functie hoort bij `a + b`?</summary>

- [x] plus
- [ ] add
- [ ] sum

Met het woord operator ervoor.

</details>
