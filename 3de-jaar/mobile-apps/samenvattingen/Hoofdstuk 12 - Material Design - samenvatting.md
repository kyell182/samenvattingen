# Hoofdstuk 12: Material Design

Snel behandeld in de les, geen theorievragen. Weet vooral **waar je het vindt**.

| Component | Doel |
|---|---|
| `Toolbar` | flexibele vervanger van de ActionBar |
| `DrawerLayout` + `NavigationView` | schuifmenu |
| `FloatingActionButton` | zwevende hoofdactie |
| `Snackbar` | korte melding onderaan, met actie |
| `CoordinatorLayout` | laat onderdelen op elkaar reageren |
| `MaterialCardView` | kaart |
| `AppBarLayout`, `CollapsingToolbarLayout` | meescrollende en inklappende kop |
| `SwipeRefreshLayout` | omlaag trekken om te vernieuwen |

```kotlin
Snackbar.make(view, "Verwijderd", Snackbar.LENGTH_SHORT)
    .setAction("Ongedaan") { herstel() }
    .show()
```

Niet te kennen: 12.8 en 12.9.
