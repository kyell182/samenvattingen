# Hoofdstuk 14: Meer vaardigheden

> **In gewone woorden:** Dit zijn handige extra's: geen theorie, wel dingen die je tijdens het programmeren kan nodig hebben.

Snel behandeld in de les, geen theorievragen. Handig om te weten waar het staat.

## Context overal

```kotlin
class App : Application() {
    companion object { lateinit var context: Context }
    override fun onCreate() { super.onCreate(); context = applicationContext }
}
```

**Uitleg**

- **Een keer opslaan:** de `Application` start voor alle schermen en bewaart haar context.
- **Overal gebruiken:** via `App.context`.

Manifest: `<application android:name=".App" ...>`. Gebruik enkel de **application context** zo, nooit een activity (geheugenlek).

## Objecten meegeven met een Intent

| | Serializable | Parcelable |
|---|---|---|
| Werking | Java-serialisatie | velden in een Parcel |
| Snelheid | trager | sneller |
| Code | niets extra | met `@Parcelize` ook kort |

```kotlin
@Parcelize data class Persoon(val naam: String) : Parcelable   // plugin kotlin-parcelize
intent.putExtra("p", persoon)
val p = intent.getParcelableExtra("p", Persoon::class.java)     // Android 13+
```

**Uitleg**

- **Inpakbaar maken:** `@Parcelize` schrijft de code om het object te verpakken.
- **Versturen en ontvangen:** met dezelfde sleutel `"p"`.

## Eigen logklasse

Een `object LogUtil` met een niveau, zodat je alle logs in een keer uitzet voor de release.

## Debuggen

- Breakpoint in de marge, app starten met **Debug**.
- **Attach debugger** aan een draaiende app.
- Stap over, stap in, variabelen bekijken.

## Donker thema

```xml
<style name="Theme.App" parent="Theme.MaterialComponents.DayNight" />
```

**Uitleg**

- **Automatisch donker:** een `DayNight`-thema volgt de instelling van het toestel.

Kleuren voor donker in `values-night/`. In code: `AppCompatDelegate.setDefaultNightMode(...)`.

## Java en Kotlin omzetten

Android Studio: **Code > Convert Java File to Kotlin File**. Omgekeerd: Kotlin-bytecode tonen en decompileren.
