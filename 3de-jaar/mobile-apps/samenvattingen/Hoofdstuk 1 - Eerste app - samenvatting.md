# Hoofdstuk 1: Eerste app

## Android

- Besturingssysteem van Google op basis van Linux, eerste versie 2008, open source.
- **Vier lagen** (onder naar boven): Linux kernel, system libraries en runtime (ART), application framework, applications.
- **Vier componenten:** Activity (scherm), Service (achtergrond), BroadcastReceiver (berichten), ContentProvider (data delen).

## Native, hybride, PWA

| Soort | Kern |
|---|---|
| Native | taal van het platform (Kotlin/Java, Swift); snel; twee keer bouwen |
| Hybride | web-app in een webview met native schil en plugins; een codebase; trager |
| PWA | website die zich als app gedraagt: installeerbaar, offline, meldingen |

## Project

| Bestand | Inhoud |
|---|---|
| `AndroidManifest.xml` | componenten, permissies, intent filters, icoon en naam |
| `MainActivity.kt` | erft van `AppCompatActivity`; `setContentView` laadt de layout |
| `res/layout/*.xml` | de schermen |
| `res/values/strings.xml` | teksten (vertaalbaar) |
| `build.gradle.kts` | SDK-versies en afhankelijkheden |

- `minSdk`: oudste ondersteunde versie. `targetSdk`: versie waarvoor getest. `compileSdk`: versie waartegen gecompileerd.
- **AndroidX:** bibliotheken los van het OS, backward compatible.

## Bouwen

Kotlin/Java, dan Java-bytecode, dan **DEX-bytecode**, in de **APK**. ART voert uit en maakt machinecode.

## Logging

`Log.v`, `Log.d`, `Log.i`, `Log.w`, `Log.e` (oplopende ernst), bekijken in **LogCat**: `Log.d("MainActivity", "gestart")`.
