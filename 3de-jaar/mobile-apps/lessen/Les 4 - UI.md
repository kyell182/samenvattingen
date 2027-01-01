# Les 4: UI

Deze les legt hoofdstuk 4 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 4](../samenvattingen/Hoofdstuk%204%20-%20UI%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- uitleggen hoe views en layouts een boom vormen;
- de belangrijkste widgets gebruiken;
- de vier layouts kiezen op het juiste moment;
- een lijst maken met ListView en RecyclerView en uitleggen waarom de tweede beter is;
- `lateinit` juist gebruiken.

## De route door deze les

```mermaid
flowchart LR
    A["Views en maten<br/>1 en 2"]:::app --> B["Layouts<br/>3 en 4"]:::ok --> C["Lijsten<br/>5 en 6"]:::let --> D["lateinit<br/>7"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. Alles is een view

Alles wat je ziet is een **View**: een rechthoek op het scherm. Een **ViewGroup** (zoals een layout) is een view die andere views bevat. Zo ontstaat een **boom**.

```mermaid
flowchart TB
    R["LinearLayout<br/>ViewGroup"]:::app --> T["TextView"]:::ok
    R --> E["EditText"]:::ok
    R --> H["LinearLayout<br/>horizontaal"]:::app
    H --> B1["Button OK"]:::ok
    H --> B2["Button Annuleer"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Android meet die boom van buiten naar binnen en tekent ze daarna. Hoe dieper de boom, hoe meer werk.

Je kan een UI op drie manieren maken: slepen in de visuele editor, XML schrijven, of Compose (hoofdstuk 13). In deze cursus is XML de basis.

## 2. Widgets en maten

| Widget | Waarvoor | Belangrijke eigenschappen |
| :-- | :-- | :-- |
| `TextView` | tekst tonen | `text`, `textSize`, `textColor`, `gravity` |
| `Button` | actie | `text`, `setOnClickListener` |
| `EditText` | invoer | `hint`, `inputType`, `maxLines` |
| `ImageView` | beeld | `src`, `setImageResource` |
| `ProgressBar` | bezig of voortgang | `visibility`, `progress` |
| `AlertDialog` | bevestiging vragen | wordt in code gebouwd |

```kotlin
val invoer = binding.naamEdit.text.toString()      // text is een Editable
binding.foto.setImageResource(R.drawable.kat)

AlertDialog.Builder(this)
    .setTitle("Verwijderen?")
    .setMessage("Dit kan je niet ongedaan maken.")
    .setCancelable(false)
    .setPositiveButton("Verwijder") { _, _ -> verwijder() }
    .setNegativeButton("Annuleer", null)
    .show()
```

### Breedte en hoogte

```mermaid
flowchart LR
    A["wrap_content<br/>zo groot als de inhoud"]:::ok
    B["match_parent<br/>zo groot als de ouder"]:::app
    C["48dp<br/>vaste maat"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### dp en sp: waarom geen pixels?

Een knop van 100 pixels is groot op een oud scherm en piepklein op een scherp scherm. **dp** (density-independent pixel) schaalt mee: `px = dp x dpi / 160`.

| Schermdichtheid | 48 dp in pixels |
| :-- | :-- |
| 160 dpi | 48 px |
| 320 dpi | 96 px |
| 480 dpi | 144 px |

Fysiek is de knop telkens even groot. Voor tekst gebruik je **sp**, dat bovendien de tekstgrootte uit de instellingen van de gebruiker volgt.

### visibility en gravity

| Waarde | Zichtbaar | Neemt plaats in |
| :-- | :-- | :-- |
| `visible` | ja | ja |
| `invisible` | nee | ja |
| `gone` | nee | nee |

```mermaid
flowchart LR
    G["gravity<br/>inhoud binnen de view"]:::app
    L["layout_gravity<br/>de view binnen de ouder"]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

<details>
<summary>Een laadbalk mag na het laden geen lege ruimte achterlaten. Welke visibility?</summary>

- [ ] invisible
- [ ] visible
- [x] gone

gone neemt geen plaats in.

</details>

## 3. De layouts

![De vier layouts](./assets/layouts.svg)

### LinearLayout

Views **na elkaar**, horizontaal of verticaal. Met `layout_weight` verdeel je de overschot aan ruimte.

```xml
<LinearLayout android:orientation="horizontal" ...>
    <EditText android:layout_width="0dp" android:layout_weight="3" ... />
    <Button   android:layout_width="0dp" android:layout_weight="1" ... />
</LinearLayout>
```

Rekenvoorbeeld: de rij is 360 dp breed. De gewichten zijn 3 en 1, samen 4. De EditText krijgt 3/4 x 360 = 270 dp, de knop 90 dp.

### RelativeLayout

Elke view staat **ten opzichte van** de ouder of een andere view.

```xml
<Button android:id="@+id/a" android:layout_alignParentTop="true" ... />
<Button android:layout_below="@id/a" android:layout_toEndOf="@id/a" ... />
```

### FrameLayout

Alle views linksboven **op elkaar**. Handig voor een laadbalk boven een lijst, of als lege plaats voor een fragment.

### ConstraintLayout

Elke view hangt met **constraints** vast. Je hebt minstens een horizontale en een verticale nodig, anders springt de view naar de hoek linksboven bij het uitvoeren.

```xml
<Button
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    app:layout_constraintStart_toStartOf="parent"
    app:layout_constraintEnd_toEndOf="parent"
    app:layout_constraintTop_toBottomOf="@id/titel" />
```

Start en end allebei aan `parent` betekent: horizontaal centreren.

### Kiezen

```mermaid
flowchart TB
    Q1{"Liggen views<br/>op elkaar?"} -->|ja| F["FrameLayout"]:::let
    Q1 -->|nee| Q2{"Gewoon een rij<br/>of kolom?"}
    Q2 -->|ja| L["LinearLayout"]:::ok
    Q2 -->|nee| C["ConstraintLayout"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 4. Hergebruik: include en eigen widgets

Staat dezelfde titelbalk op vijf schermen, schrijf ze dan een keer.

```xml
<include layout="@layout/titelbalk" />
```

`include` hergebruikt enkel het **uiterlijk**. Wil je ook het gedrag hergebruiken, maak dan een eigen widget:

```kotlin
class Titelbalk(context: Context, attrs: AttributeSet) : LinearLayout(context, attrs) {
    init {
        val binding = TitelbalkBinding.inflate(LayoutInflater.from(context), this)
        binding.terug.setOnClickListener { (context as Activity).finish() }
    }
}
```

```xml
<be.vives.demo.Titelbalk
    android:layout_width="match_parent"
    android:layout_height="wrap_content" />
```

```mermaid
flowchart LR
    T["Titelbalk<br/>layout en klikgedrag"]:::sleutel --> S1["scherm 1"]:::app
    T --> S2["scherm 2"]:::app
    T --> S3["scherm 3"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 5. ListView en de adapter

Een lijstview weet niets van jouw gegevens. Ze vraagt aan een **adapter**: hoeveel items zijn er, en geef me de view voor item 3.

```mermaid
flowchart LR
    D["Data<br/>List van Fruit"]:::ok --> A["Adapter<br/>maakt per item een view"]:::let --> V["ListView<br/>toont en scrolt"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

Voor enkel tekst volstaat een kant-en-klare adapter:

```kotlin
binding.lijst.adapter =
    ArrayAdapter(this, android.R.layout.simple_list_item_1, listOf("appel", "peer"))
```

Voor een eigen rij schrijf je `getView`:

```kotlin
class FruitAdapter(context: Context, private val fruit: List<Fruit>) :
    ArrayAdapter<Fruit>(context, 0, fruit) {

    override fun getView(positie: Int, oud: View?, ouder: ViewGroup): View {
        val view = oud ?: LayoutInflater.from(context)
            .inflate(R.layout.item_fruit, ouder, false)
        view.findViewById<TextView>(R.id.naam).text = fruit[positie].naam
        return view
    }
}
```

`oud` (in het boek `convertView`) is een rij die uit beeld geschoven is. Hergebruik je ze, dan hoef je niet opnieuw XML in te lezen. Nog beter: bewaar ook de resultaten van `findViewById` in een **ViewHolder** in `view.tag`.

```mermaid
flowchart TB
    G["getView"] --> Q{"oud = null?"}
    Q -->|ja| N["XML inflaten<br/>views zoeken<br/>ViewHolder bewaren"]:::fout
    Q -->|nee| H["ViewHolder uit tag halen"]:::ok
    N --> V["data invullen"]:::app
    H --> V
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 6. RecyclerView

RecyclerView maakt dat hergebruik **verplicht** en kan meer schikkingen aan.

![Adapter en hergebruik](./assets/adapter.svg)

### Rekenvoorbeeld

Een lijst van 1000 contacten, rijen van 64 dp, scherm 640 dp hoog. Er passen 10 rijen in beeld. RecyclerView maakt er een dozijn aan, niet 1000.

### De drie methoden

```mermaid
sequenceDiagram
    participant R as RecyclerView
    participant A as Adapter
    R->>A: getItemCount
    A-->>R: 1000
    loop tot het scherm vol is
      R->>A: onCreateViewHolder
      A-->>R: nieuwe lege rij
      R->>A: onBindViewHolder(rij, positie)
    end
    Note over R: gebruiker scrolt
    R->>A: onBindViewHolder(oude rij, nieuwe positie)
```

```kotlin
class FruitAdapter(private val fruit: List<Fruit>) :
    RecyclerView.Adapter<FruitAdapter.ViewHolder>() {

    class ViewHolder(val binding: ItemFruitBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = ItemFruitBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.binding.naam.text = fruit[position].naam
    }

    override fun getItemCount() = fruit.size
}

binding.lijst.layoutManager = LinearLayoutManager(this)
binding.lijst.adapter = FruitAdapter(fruit)
```

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="recyclerview" />

### LayoutManager kiest de schikking

```mermaid
flowchart LR
    R["RecyclerView"]:::app --> L["LinearLayoutManager<br/>verticaal of horizontaal"]:::ok
    R --> G["GridLayoutManager<br/>raster"]:::let
    R --> S["StaggeredGridLayoutManager<br/>waterval"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Klikken en wijzigen

Er is geen `setOnItemClickListener`. Je zet de listener zelf, in `onCreateViewHolder`:

```kotlin
holder.binding.root.setOnClickListener {
    bijKlik(holder.bindingAdapterPosition)
}
```

Verandert de data, dan meld je dat, anders blijft het scherm gelijk:

| Wijziging | Melden met |
| :-- | :-- |
| item toegevoegd op i | `notifyItemInserted(i)` |
| item verwijderd op i | `notifyItemRemoved(i)` |
| item gewijzigd op i | `notifyItemChanged(i)` |
| alles anders | `notifyDataSetChanged()` |

> [!WARNING]
> **Valkuil:** zet in `onBindViewHolder` altijd beide toestanden. Schrijf je enkel `if (gekozen) kleur = groen`, dan blijft een hergebruikte rij groen.

<details>
<summary>Na het scrollen zijn verkeerde rijen aangevinkt. Wat is de oorzaak?</summary>

- [ ] getItemCount klopt niet
- [x] onBindViewHolder zet niet altijd beide toestanden
- [ ] Er is geen LayoutManager

De rij wordt hergebruikt met haar oude toestand.

</details>

<details>
<summary>Waarom blijft een RecyclerView leeg terwijl de adapter gezet is?</summary>

- [ ] De data is een List
- [ ] Er is geen ViewHolder
- [x] Er is geen layoutManager

Zonder LayoutManager wordt niets geplaatst.

</details>

### 9-patch

Voor een tekstballon die moet meegroeien gebruik je een **9-patch** (`.9.png`): je duidt aan welke stroken uitgerekt mogen worden, zodat de hoeken niet vervormen.

```mermaid
flowchart TB
    a["hoek<br/>vast"]:::fout --- b["rand<br/>rekt horizontaal"]:::ok --- c["hoek<br/>vast"]:::fout
    d["rand<br/>rekt verticaal"]:::ok --- e["midden<br/>rekt beide"]:::app --- f["rand<br/>rekt verticaal"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 7. lateinit

Sommige waarden bestaan pas in `onCreate`. Met `String?` of `Adapter?` moet je daarna overal op null testen.

```kotlin
private lateinit var adapter: FruitAdapter     // belofte: ik vul dit later in

if (!::adapter.isInitialized) adapter = FruitAdapter(fruit)
```

```mermaid
stateDiagram-v2
    [*] --> NogLeeg : declaratie
    NogLeeg --> Gevuld : toewijzen
    NogLeeg --> Crash : lezen
    Gevuld --> Gevuld : lezen mag
```

Te vroeg lezen geeft `UninitializedPropertyAccessException`. `lateinit` kan niet bij `val` en niet bij `Int`, `Boolean` en andere basistypes.

## Test jezelf

<details>
<summary>Welke layout gebruik je als plaats om een fragment in te laden?</summary>

- [x] FrameLayout
- [ ] RelativeLayout
- [ ] TableLayout

Een enkele container volstaat.

</details>

<details>
<summary>Welke eenheid volgt de tekstgrootte van de gebruiker?</summary>

- [ ] dp
- [x] sp
- [ ] px

sp is bedoeld voor tekst.

</details>

<details>
<summary>Welke methode maakt een nieuwe rij?</summary>

- [x] onCreateViewHolder
- [ ] onBindViewHolder
- [ ] getItemCount

Binden vult enkel.

</details>
