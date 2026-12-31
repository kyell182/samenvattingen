# Hoofdstuk 12: Material Design

> **In gewone woorden:** Material Design is een doos met kant-en-klare onderdelen die er en werken zoals gebruikers van Android gewend zijn.

Snel behandeld in de les, geen theorievragen. Weet vooral **waar je het vindt** voor het programmeren.

**Material Design** zijn de ontwerprichtlijnen van Google (2014): diepte en schaduw, betekenisvolle kleur en beweging. Bibliotheek: `com.google.android.material:material`, met een Material-thema.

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

```xml
<com.google.android.material.appbar.MaterialToolbar
    android:id="@+id/toolbar"
    android:layout_width="match_parent"
    android:layout_height="?attr/actionBarSize" />
```

**Uitleg**

- **Eigen balk:** de `MaterialToolbar` krijgt de standaardhoogte van een actiebalk.

```kotlin
setSupportActionBar(binding.toolbar)                 // thema zonder ActionBar
binding.drawer.openDrawer(GravityCompat.START)

Snackbar.make(view, "Verwijderd", Snackbar.LENGTH_SHORT)
    .setAction("Ongedaan") { herstel() }
    .show()

binding.swipe.setOnRefreshListener {
    ververs()
    binding.swipe.isRefreshing = false
}
```

**Uitleg**

- **Instellen:** `setSupportActionBar` maakt van de toolbar de titelbalk.
- **Melden met herstel:** `setAction` zet een knop in de Snackbar.
- **Vernieuwen:** zet `isRefreshing` op false als het klaar is, anders blijft het wieltje draaien.

Niet te kennen: 12.8 en 12.9.
