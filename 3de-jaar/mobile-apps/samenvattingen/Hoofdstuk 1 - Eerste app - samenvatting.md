# Hoofdstuk 1: Eerste app

> **In gewone woorden:** Een Android-app is geen programma dat van boven naar onder loopt, maar een doos met onderdelen. Het systeem haalt er een onderdeel uit wanneer het dat nodig heeft, en het manifest is de inhoudslijst op de doos.

## Android in het kort

- Besturingssysteem van Google, gebaseerd op de Linux kernel, eerste toestel in 2008.
- **Open source:** fabrikanten passen het aan, dus je app draait op heel verschillende schermen, versies en hardware.
- iOS is gesloten en draait enkel op Apple-toestellen (Swift); Android gebruikt Kotlin of Java.

## Architectuur: vier lagen

```mermaid
flowchart TB
    A["4. Applications<br/>telefoon, browser, jouw app"]:::app --> F["3. Application framework<br/>Activity Manager, Views, Notification Manager"]:::ok --> L["2. System libraries + runtime<br/>SQLite, OpenGL, WebKit, ART"]:::let --> K["1. Linux kernel<br/>drivers, geheugen, processen, rechten"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

- Je programmeert tegen laag 3.
- De kernel geeft elke app een eigen gebruiker: apps kunnen niet bij elkaars bestanden.

## De vier componenten

| Component | Doel | Hoofdstuk |
|---|---|---|
| Activity | een scherm | 3 |
| Service | werk zonder scherm | 10 |
| BroadcastReceiver | reageren op berichten | 6 |
| ContentProvider | data delen met andere apps | 8 |

Een app heeft geen `main`: het **systeem** maakt de componenten aan.

## Native, hybride, PWA

| | Native | Hybride | PWA |
|---|---|---|---|
| Techniek | Kotlin/Java of Swift | HTML, CSS, JS in een webview (Ionic, Cordova) | website met extra mogelijkheden |
| Snelheid | hoogste | lager | laagste |
| Toestelfuncties | alles | via plugins | beperkt |
| Code | per platform | een codebase | een codebase |
| Installatie | store | store | vanuit de browser |

- **Native** bij zware grafiek, spel, AR, intensief gebruik van hardware.
- **Hybride** bij vooral formulieren en lijsten voor beide platformen.
- **PWA:** installeerbaar, offline door caching, achtergrondsynchronisatie, meldingen.

## Een project

| Bestand of map | Inhoud |
|---|---|
| `manifests/AndroidManifest.xml` | componenten, permissies, intent filters, icoon, naam |
| `kotlin+java/MainActivity.kt` | de code |
| `res/layout/` | schermen in XML |
| `res/values/strings.xml` | teksten |
| `res/drawable/`, `res/mipmap/` | beelden, app-icoon |
| `build.gradle.kts`, `libs.versions.toml` | SDK-versies en afhankelijkheden |

**Scheiding:** XML zegt hoe het eruitziet, Kotlin zegt wat er gebeurt. `R.layout.x` en `R.id.y` zijn getallen die de build maakt om ernaar te verwijzen.

```kotlin
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        findViewById<Button>(R.id.knop).setOnClickListener {
            Toast.makeText(this, "Dag!", Toast.LENGTH_SHORT).show()
        }
    }
}
```

**Uitleg**

- **Het scherm laden:** `setContentView` maakt van `activity_main.xml` echte views. Pas daarna bestaan ze.
- **De knop zoeken:** `findViewById<Button>(R.id.knop)` geeft de view met id `knop`.
- **Reageren:** `setOnClickListener` bewaart het blok; het loopt pas wanneer iemand tikt.
- **Melden:** `Toast.makeText(...).show()` toont een korte boodschap. Zonder `show()` zie je niets.

Teksten in `strings.xml` kan je vertalen: `values-fr/strings.xml` met dezelfde sleutels.

## Manifest

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <application android:icon="@mipmap/ic_launcher" android:label="@string/app_name">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

**Uitleg**

- **Toestemming:** `uses-permission` zegt vooraf dat de app op het internet wil.
- **De app zelf:** `application` geeft icoon en naam, en bevat alle componenten.
- **Het startscherm:** de `intent-filter` met `MAIN` en `LAUNCHER` maakt `.MainActivity` de ingang met een icoon.

`MAIN` = ingang van de app, `LAUNCHER` = icoon in de launcher. `exported` = mag van buiten je app gestart worden.

## Van code tot toestel

```mermaid
flowchart LR
    K["Kotlin/Java"]:::app --> B["Java-bytecode"]:::app --> D["DEX-bytecode"]:::let --> A["APK<br/>+ res + manifest<br/>+ handtekening"]:::ok --> R["ART op toestel<br/>maakt machinecode"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

- **Gradle** voert dit uit.
- DEX is voor elke processor gelijk; de machinecode maakt ART op het toestel.
- **Ondertekenen:** enkel dezelfde sleutel kan de app updaten.
- **AAB** (app bundle) is wat je vandaag naar de store uploadt; de store maakt er APK's van.

## SDK-versies

| Instelling | Vraag |
|---|---|
| `minSdk` | op welk oudste toestel installeerbaar? |
| `targetSdk` | voor welke versie getest en aangepast? |
| `compileSdk` | welke API's mag ik schrijven? |

```kotlin
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) { /* Android 13+ */ }
```

**Uitleg**

- **Eerst vragen, dan gebruiken:** `SDK_INT` is de versie van dit toestel. De code binnen de `if` wordt op oudere toestellen overgeslagen, zodat de app daar niet crasht.

**AndroidX:** bibliotheken die met de app meegaan in plaats van met het OS. Nieuwe functies werken zo op oude toestellen.

## Logging

| Methode | Niveau |
|---|---|
| `Log.v` | verbose |
| `Log.d` | debug |
| `Log.i` | info |
| `Log.w` | warning |
| `Log.e` | error |

`Log.d("MainActivity", "score = $score")`, bekijken in **Logcat**. Bij een crash: zoek `FATAL EXCEPTION` en de eerste regel met jouw pakketnaam.

## Typische fouten

- `findViewById` voor `setContentView`: de view bestaat nog niet.
- `show()` vergeten bij een Toast.
- Activity niet in het manifest: crash bij het openen.
