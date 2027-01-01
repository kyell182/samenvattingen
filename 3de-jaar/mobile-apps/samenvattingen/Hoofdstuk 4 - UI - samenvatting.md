# Hoofdstuk 4: UI

> **In gewone woorden:** Een scherm is een boom van rechthoeken: layouts bepalen waar iets komt, widgets zijn wat je ziet. Een lange lijst werkt als een draaimolen: een beperkt aantal rijen wordt telkens opnieuw gevuld.

## Views en ViewGroups

Alles op het scherm is een **View**. Een **ViewGroup** (layout) bevat views. Samen een boom.

```mermaid
flowchart TB
    R["LinearLayout"]:::app --> T["TextView"]:::ok
    R --> E["EditText"]:::ok
    R --> H["LinearLayout"]:::app --> B["Button"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
```

## Widgets

| Widget | Belangrijk |
|---|---|
| `TextView` | `text`, `textSize`, `textColor`, `gravity` |
| `Button` | `setOnClickListener` |
| `EditText` | `hint`, `inputType`, `text.toString()` |
| `ImageView` | `src`, `setImageResource` |
| `ProgressBar` | `visibility`, `progress` |
| `AlertDialog` | bevestiging |

```kotlin
AlertDialog.Builder(this)
    .setTitle("Verwijderen?")
    .setMessage("Zeker?")
    .setCancelable(false)
    .setPositiveButton("Ja") { _, _ -> verwijder() }
    .setNegativeButton("Nee", null)
    .show()
```

**Uitleg**

- **Vraag stellen:** titel en boodschap zeggen wat er gaat gebeuren.
- **Niet wegtikken:** `setCancelable(false)` dwingt een keuze.
- **Antwoorden:** de positieve knop voert `verwijder()` uit, de negatieve doet niets (`null`).

## Maten en zichtbaarheid

| Waarde | Betekenis |
|---|---|
| `match_parent` | zo groot als de ouder |
| `wrap_content` | zo groot als de inhoud |
| `dp` | schaalt met de schermdichtheid: `px = dp x dpi / 160` |
| `sp` | zoals dp, volgt ook de tekstgrootte van de gebruiker |

| `visibility` | Zichtbaar | Neemt plaats |
|---|---|---|
| `visible` | ja | ja |
| `invisible` | nee | ja |
| `gone` | nee | nee |

`gravity` = inhoud binnen de view; `layout_gravity` = de view binnen de ouder.

## Layouts

| Layout | Plaatsing | Kenmerk |
|---|---|---|
| `LinearLayout` | na elkaar | `orientation`, `layout_weight` |
| `RelativeLayout` | ten opzichte van ouder of views | `layout_below`, `layout_alignParentEnd` |
| `FrameLayout` | op elkaar, linksboven | container voor fragments |
| `ConstraintLayout` | met constraints | vlakke boom, flexibel |

```xml
<!-- gewichten 3 en 1: 3/4 en 1/4 van de vrije breedte -->
<EditText android:layout_width="0dp" android:layout_weight="3" ... />
<Button   android:layout_width="0dp" android:layout_weight="1" ... />

<!-- horizontaal centreren in ConstraintLayout -->
<Button app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintTop_toBottomOf="@id/titel" ... />
```

**Uitleg**

- **Verdelen:** met breedte `0dp` krijgt elk veld zijn deel volgens `layout_weight`.
- **Centreren:** start en end allebei aan `parent` trekken de knop even hard naar twee kanten.
- **Hangen:** `Top_toBottomOf="@id/titel"` zet de knop onder de titel.

Een ConstraintLayout-view heeft minstens een horizontale en een verticale constraint nodig.

## Hergebruik

- `<include layout="@layout/titelbalk" />` hergebruikt enkel het uiterlijk.
- **Eigen widget** (klasse die van een layout erft) hergebruikt uiterlijk **en** gedrag.
- **9-patch** (`.9.png`): duidt aan welke stroken uitrekken.

## ListView

```mermaid
flowchart LR
    D["Data"]:::ok --> A["Adapter"]:::let --> L["ListView"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

```kotlin
lijst.adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, namen)
lijst.setOnItemClickListener { _, _, positie, _ -> kies(namen[positie]) }
```

**Uitleg**

- **Koppelen:** de `ArrayAdapter` maakt van elke naam een rij met een standaardlayout.
- **Klikken:** de listener geeft de positie van de aangetikte rij.

Eigen rij: overschrijf `getView`. Hergebruik `convertView` en bewaar views in een **ViewHolder** (`view.tag`).

## RecyclerView

```kotlin
class Adapter(private val data: List<String>) : RecyclerView.Adapter<Adapter.VH>() {
    class VH(val binding: ItemBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        holder.binding.naam.text = data[position]
    }

    override fun getItemCount() = data.size
}

lijst.layoutManager = LinearLayoutManager(this)
lijst.adapter = Adapter(namen)
```

**Uitleg**

- **Houder:** `VH` onthoudt de views van een rij, zodat je ze niet telkens opnieuw zoekt.
- **Maken:** `onCreateViewHolder` bouwt een lege rij uit `ItemBinding`.
- **Vullen:** `onBindViewHolder` zet de tekst van item `position` erin, ook bij hergebruik.
- **Tellen:** `getItemCount` zegt hoe lang de lijst is.
- **Aansluiten:** zonder `layoutManager` weet de lijst niet waar de rijen komen.

| Methode | Wanneer |
|---|---|
| `getItemCount` | hoeveel items |
| `onCreateViewHolder` | een nieuwe rij nodig (weinig keer) |
| `onBindViewHolder` | rij vullen (telkens bij scrollen) |

| LayoutManager | Schikking |
|---|---|
| `LinearLayoutManager` | lijst, ook horizontaal |
| `GridLayoutManager` | raster |
| `StaggeredGridLayoutManager` | waterval |

- Klikken: listener zelf zetten; positie via `holder.bindingAdapterPosition`.
- Na wijzigen: `notifyItemInserted`, `notifyItemRemoved`, `notifyItemChanged`, `notifyDataSetChanged`.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="recyclerview" />

### ListView tegenover RecyclerView

| | ListView | RecyclerView |
|---|---|---|
| ViewHolder | optioneel | verplicht |
| Richting | verticaal | verticaal, horizontaal, raster |
| Item-animaties | zelf | ingebouwd |
| Klikken | `setOnItemClickListener` | zelf |

## lateinit

`private lateinit var adapter: Adapter`: vul later in, zonder nullable type. Te vroeg lezen = `UninitializedPropertyAccessException`. Controle: `::adapter.isInitialized`. Niet bij `val` of basistypes.

## Typische fouten

- `layoutManager` vergeten: lege lijst.
- In `onBindViewHolder` maar een van beide toestanden zetten.
- `notify` vergeten na wijzigen.
- Vaste px-maten.
