# Les 4: UI

Voor snel herhalen is er de [samenvatting van hoofdstuk 4](../samenvattingen/Hoofdstuk%204%20-%20UI%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Waarom layouts?

Schermen verschillen in grootte en dichtheid. Vaste pixelposities werken dus niet; een layout beschrijft **verhoudingen**. Rekenvoorbeeld: op een scherm van 480 dpi is 1 dp = 3 px (480 / 160), dus een knop van 48 dp is 144 px hoog; op 160 dpi 48 px. Voor de vinger is hij even groot.

```kotlin
// layout_weight: twee knoppen die de rij 2:1 verdelen (breedte op 0dp)
// android:layout_width="0dp" android:layout_weight="2"
// android:layout_width="0dp" android:layout_weight="1"
```

Waarom ConstraintLayout? Diep geneste layouts moeten meerdere keren opgemeten worden. Met constraints blijft de boom plat.

## Lijsten

Een lijst van 1000 items heeft geen 1000 views nodig: er passen er bijvoorbeeld 10 op het scherm. Wat uit beeld schuift, wordt **gerecycled** en met nieuwe data gevuld. De RecyclerView houdt dus maar een dozijn views in het geheugen.

| Stap | Methode | Hoe vaak |
| :-- | :-- | :-- |
| View maken en ViewHolder vullen met referenties | `onCreateViewHolder` | enkele keren |
| Data in de view zetten | `onBindViewHolder` | telkens een item in beeld komt |

Valkuil: zet in `onBindViewHolder` **altijd** elke eigenschap (ook in de `else`), want de view kan nog de toestand van een vorig item dragen.

## lateinit

Sommige waarden bestaan pas na `onCreate`. Met `lateinit` beloof je dat je ze op tijd invult.

## Test jezelf

<details>
<summary>Welke layout legt views op elkaar?</summary>

- [x] FrameLayout
- [ ] LinearLayout
- [ ] RelativeLayout

Daarom is ze handig als plaats voor een fragment.

</details>

<details>
<summary>Welke methode van de adapter vult een bestaande view?</summary>

- [x] onBindViewHolder
- [ ] onCreateViewHolder
- [ ] getItemCount

onCreateViewHolder maakt de view aan.

</details>

<details>
<summary>Wat is een verschil met ListView?</summary>

- [x] RecyclerView verplicht een ViewHolder
- [ ] RecyclerView kan alleen verticaal
- [ ] RecyclerView heeft geen adapter

Daardoor is hergebruik ingebouwd.

</details>
