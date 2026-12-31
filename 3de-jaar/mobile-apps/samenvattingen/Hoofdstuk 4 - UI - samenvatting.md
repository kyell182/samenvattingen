# Hoofdstuk 4: UI

## Widgets

`TextView`, `Button`, `EditText` (`hint`, `inputType`), `ImageView`, `ProgressBar`, `AlertDialog`.

- Grootte: `wrap_content`, `match_parent`, of in `dp` (tekst in `sp`).
- `visibility`: `visible`, `invisible` (neemt plaats in), `gone` (niet).
- `gravity` = inhoud uitlijnen; `layout_gravity` = de view in zijn ouder.

## Layouts

| Layout | Werking |
|---|---|
| Frame | op elkaar |
| Linear | na elkaar, `orientation`, `layout_weight` |
| Relative | t.o.v. ouder of andere view |
| Constraint | met constraints, platte hierarchie |

Herbruiken: `<include layout="@layout/titel"/>` of een eigen widget (klasse die van een layout erft en ze zelf inflate).

## Lijsten

- **Adapter:** brug tussen data en view.
- **ListView:** `ArrayAdapter`, `getView`, hergebruik met `convertView` en ViewHolder (zelf).
- **RecyclerView:** `onCreateViewHolder`, `onBindViewHolder`, `getItemCount`; `LinearLayoutManager`, `GridLayoutManager`, `StaggeredGridLayoutManager`; klik-listener zelf in de adapter.

## lateinit

`private lateinit var adapter: FruitAdapter` wordt later gezet. Te vroeg gebruiken: `UninitializedPropertyAccessException`. Test met `::adapter.isInitialized`.

Niet te kennen: 4.8.2 (sealed class).
