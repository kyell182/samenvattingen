# Examenvragen met modelantwoord

Alle voorbeeldvragen van de docent, per hoofdstuk. "Ken je deze, dan zit het wel goed", maar er kunnen **variaties** komen. Daarom staat onder elke reeks welke variaties voor de hand liggen.

**Zo oefen je:** zeg of schrijf eerst zelf je antwoord, klap dan open. Het examen is op papier en gesloten boek: wie alleen herkent, kan nog niet uitleggen.

Hoofdstuk 12 en 14 hebben geen theorievragen.

## Hoofdstuk 1 - Eerste app

<details>
<summary>Leg uit wat het verschil is tussen een native app en een hybride app.</summary>

![Native tegenover hybride](./lessen/assets/native-hybride.svg)

- **Native app:** geschreven in de taal van het platform (Kotlin of Java voor Android, Swift of Objective-C voor iOS). Voor elk platform bouw je een aparte app. Voordeel: betere prestaties bij tekenen en animaties, en rechtstreekse toegang tot het besturingssysteem. Nadeel: twee keer het werk, dus duur.
- **Hybride app:** een webapplicatie (HTML, CSS, JavaScript) die in een **webview** draait, met een native schil errond. Via plugins bereikt ze toestelfuncties zoals camera en gps. Voordeel: een codebase voor Android en iOS. Nadeel: meestal trager en minder "eigen" aan het platform. Voorbeelden: Ionic met Capacitor, Cordova/PhoneGap.

Uit de slides: een **PWA** (Progressive Web App) is een website die zich gedraagt als een geinstalleerde app (installeerbaar, offline via caching, meldingen).

</details>

<details>
<summary>Wat is AndroidX?</summary>

AndroidX is een verzameling bibliotheken van Google (onderdeel van Jetpack) die de oude support libraries vervangt. Ze worden **los van het Android-besturingssysteem** uitgebracht en zijn **backward compatible**: je gebruikt nieuwe functionaliteit ook op oudere Android-versies.

Voorbeeld: `AppCompatActivity` uit AndroidX zorgt dat je activity er op oude en nieuwe toestellen hetzelfde werkt. AndroidX vraagt minstens compile SDK 28 (Android 9).

</details>

<details>
<summary>Waarvoor dienen de minimum SDK, target SDK en compile SDK versies?</summary>

![De drie SDK-versies op een tijdlijn](./lessen/assets/sdk-versies.svg)

| Instelling | Betekenis |
| :-- | :-- |
| `minSdk` | De **oudste** Android-versie waarop de app geinstalleerd kan worden. Oudere toestellen kunnen ze niet installeren. |
| `targetSdk` | De versie waarvoor je de app **getest en aangepast** hebt. Android past hiermee bepaalt welk (nieuw) gedrag het op jouw app toepast. |
| `compileSdk` | De SDK-versie waartegen de code **gecompileerd** wordt. Ze bepaalt welke API's je in je code kan gebruiken. |

Voorbeeld: `minSdk = 28`, `targetSdk = 35`, `compileSdk = 35`. De app installeert vanaf Android 9, gedraagt zich volgens de regels van Android 15, en je mag API's tot level 35 schrijven (voor API's boven 28 moet je dan eerst de versie controleren).

</details>

<details>
<summary>Welke zaken staan er in de Manifest file?</summary>

`AndroidManifest.xml` is de "identiteitskaart" van de app voor het systeem:

- de **componenten**: activities, services, broadcast receivers en content providers (een component die er niet in staat, kent het systeem niet; een dynamisch geregistreerde receiver is de uitzondering);
- de **intent filters**, waaronder welke activity de startactivity is (`MAIN` + `LAUNCHER`);
- de **permissies** (`uses-permission`), bijvoorbeeld `INTERNET`;
- app-gegevens: icoon, naam (label), thema;
- eventueel vereiste hardware (`uses-feature`) en een eigen `Application`-klasse.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: uit welke vier lagen bestaat de Android-architectuur?</summary>

```mermaid
flowchart TB
    A[Applications]:::app --> B[Application framework]:::ok --> C[System libraries en ART]:::let --> D[Linux kernel]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

Van onder naar boven: **Linux kernel** (drivers, geheugen, processen), **system libraries** en de Android runtime (ART), **application framework** (de API's waarmee je apps bouwt) en **applications** (de apps zelf).

</details>

<details>
<summary>Variatie: waarom zet je teksten in strings.xml?</summary>

Teksten staan dan op een plaats, los van de code. Je kan de app vertalen door per taal een eigen `strings.xml` te voorzien. In code gebruik je `getString(R.string.app_name)`, in XML `@string/app_name`.

</details>

<details>
<summary>Variatie: wat doet setContentView en wat is LogCat?</summary>

`setContentView` laadt de layout in de activity. **LogCat** is het venster in Android Studio met alle logberichten; met `Log.v`, `Log.d`, `Log.i`, `Log.w` en `Log.e` (van minst naar meest ernstig) schrijf je er zelf in.

</details>

## Hoofdstuk 2 - Kotlin

<details>
<summary>Wat gebeurt er met Java en Kotlin na het bouwen van een app? Bevat de gebouwde APK machinetaalinstructies?</summary>

![Van broncode naar APK](./lessen/assets/bouwen.svg)

1. De Kotlin- en Java-compiler zetten de broncode om naar **Java-bytecode** (`.class`).
2. Die wordt omgezet naar **DEX-bytecode** (`classes.dex`).
3. De APK bundelt de DEX-bestanden, resources, assets en het manifest.

De APK bevat dus **geen machinetaal** voor de processor, maar bytecode. Op het toestel voert de **ART** (Android Runtime, sinds Android 5; daarvoor Dalvik) die uit en vertaalt ze naar machinecode (bij installatie of tijdens het draaien). Daardoor werkt dezelfde APK op verschillende processoren.

Nuance: als een app eigen C/C++-code bevat (NDK), zitten er voor dat deel wel `.so`-bibliotheken met machinecode in.

</details>

<details>
<summary>Wat is de betekenis van val en var in Kotlin?</summary>

- `val`: **onveranderlijke referentie**, je kan maar een keer toewijzen (zoals `final` in Java).
- `var`: **veranderlijke** variabele, je mag opnieuw toewijzen.

```kotlin
val naam = "Jan"      // naam = "Piet" geeft een compilerfout
var teller = 0
teller = 1            // mag
```

Goede gewoonte: standaard `val`, enkel `var` als het moet. Let op: een `val`-lijst kan je niet vervangen, maar een `MutableList` kan je wel nog aanpassen.

</details>

<details>
<summary>Hoe initialiseer je een lijst van strings in Kotlin?</summary>

```kotlin
val vast = listOf("appel", "peer")            // alleen lezen
val aanpasbaar = mutableListOf("appel")       // wel toevoegen en verwijderen
aanpasbaar.add("kiwi")
val leeg = ArrayList<String>()
val uniek = setOf("a", "b")                   // geen dubbels
val punten = mapOf("Jan" to 14, "An" to 17)   // sleutel en waarde
```

</details>

<details>
<summary>Hoe kunnen we constructoren definieren in een Kotlin class? Geef een codevoorbeeld.</summary>

Een klasse heeft hoogstens **een primaire constructor** (in de kopregel) en nul of meer **secundaire constructoren** (met `constructor`). Een secundaire moet de primaire aanroepen met `this(...)`. Initialisatiecode bij de primaire constructor staat in `init`.

```kotlin
class Student(val naam: String, var leeftijd: Int) {   // primair

    init {
        require(leeftijd >= 0) { "Leeftijd kan niet negatief zijn" }
    }

    constructor(naam: String) : this(naam, 18)          // secundair
    constructor() : this("onbekend")                    // secundair
}

val a = Student("An", 20)
val b = Student("Bo")
val c = Student()
```

Bij overerving moet de basisklasse `open` zijn: `class Student(naam: String) : Persoon(naam)`. Vaak vervangen **standaardwaarden** een secundaire constructor: `class Student(val naam: String = "onbekend")`.

</details>

<details>
<summary>Wat is een data class?</summary>

Een klasse die bedoeld is om **gegevens** te bewaren. Uit de eigenschappen in de primaire constructor genereert de compiler zelf `equals()`, `hashCode()`, `toString()`, `copy()` en `componentN()` (voor destructuring).

```kotlin
data class Gsm(val merk: String, val prijs: Int)

val a = Gsm("Fairphone", 599)
println(a == Gsm("Fairphone", 599))   // true: inhoud wordt vergeleken
println(a)                            // Gsm(merk=Fairphone, prijs=599)
val b = a.copy(prijs = 549)
```

Zonder `data` zou `==` hier `false` geven.

</details>

<details>
<summary>Wat is de betekenis van !! achter een objectvariabele?</summary>

Kotlin maakt onderscheid tussen `String` (kan nooit `null` zijn) en `String?` (kan `null` zijn). Op een `String?` mag je niet zomaar een methode aanroepen.

`!!` is de **not-null assertion**: je zegt tegen de compiler "dit is zeker niet null". Klopt dat niet, dan krijg je tijdens het uitvoeren alsnog een `NullPointerException`. Je schakelt de bescherming dus uit; gebruik het zo weinig mogelijk.

```kotlin
var tekst: String? = null
println(tekst!!.length)   // crasht: NullPointerException
```

Veilige alternatieven:

```kotlin
println(tekst?.length)          // ?.  geeft null in plaats van te crashen
println(tekst?.length ?: 0)     // ?:  (elvis) standaardwaarde bij null
tekst?.let { println(it.length) } // blok enkel als niet null
if (tekst != null) println(tekst.length) // smart cast
```

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: leg ?. en ?: en let uit.</summary>

`a?.b` voert `b` alleen uit als `a` niet `null` is, anders is het resultaat `null`. `a ?: b` geeft `a`, of `b` als `a` null is. `a?.let { ... }` voert het blok alleen uit als `a` niet null is, met het object als `it`.

</details>

<details>
<summary>Variatie: wat is een singleton in Kotlin?</summary>

Een klasse waarvan er precies een object bestaat. In Kotlin met `object`: `object Teller { var aantal = 0 }`, gebruik `Teller.aantal++`.

</details>

<details>
<summary>Variatie: wat is een lambda? Geef een voorbeeld op een collectie.</summary>

Een anonieme functie die je als waarde doorgeeft: `{ parameters -> body }`. Met een enkele parameter mag je `it` gebruiken.

```kotlin
val lang = listOf("kiwi", "banaan").filter { it.length > 4 }.map { it.uppercase() }
// [BANAAN]
```

</details>

<details>
<summary>Variatie: verschil tussen if en when, en wat is string interpolatie?</summary>

`if` en `when` kunnen allebei een **waarde teruggeven**. `when` vervangt `switch` en kan ook op voorwaarden en types testen. String interpolatie: `"Dag $naam, je bent ${leeftijd + 1}"`.

</details>

## Hoofdstuk 3 - Activity en Intent

<details>
<summary>Wat is een intent? Bespreek ook kort de twee types.</summary>

![Expliciete en impliciete intent](./lessen/assets/intents.svg)

Een **Intent** is een boodschap waarmee je aan het systeem vraagt iets te doen. Ze dient om te communiceren tussen componenten (activities, services, broadcast receivers) en kan gegevens meenemen.

- **Expliciet:** je noemt de component die moet starten. Vooral binnen je eigen app.
  `startActivity(Intent(this, SecondActivity::class.java))`
- **Impliciet:** je noemt geen component maar een **actie** (eventueel met data en categorie). Android zoekt een geschikte app of component via de **intent filters**. Vaak voor andere apps (browser, telefoon).
  `startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:10086")))`

</details>

<details>
<summary>Wat is de Backstack?</summary>

![Back stack](./lessen/assets/backstack.svg)

De **stapel van activities** van een taak (task), volgens het principe **LIFO** (last in, first out). Een nieuwe activity komt bovenop (push) en is zichtbaar. Bij de terugknop of `finish()` gaat de bovenste eraf (pop) en wordt de activity eronder weer zichtbaar.

Voorbeeld: A start B, B start C. Stapel van onder naar boven: A, B, C. Een keer terug: A, B.

</details>

<details>
<summary>Geef en bespreek de lifecycle van een Activity.</summary>

![Lifecycle van een activity](./lessen/assets/activity-lifecycle.svg)

| Callback | Wanneer | Typisch gebruik |
| :-- | :-- | :-- |
| `onCreate` | activity wordt aangemaakt (een keer) | layout laden, initialiseren |
| `onStart` | wordt zichtbaar | |
| `onResume` | staat vooraan, gebruiker kan ermee werken | animaties, sensoren starten |
| `onPause` | een andere activity komt op de voorgrond | kort opslaan en vrijgeven (moet snel zijn) |
| `onStop` | niet meer zichtbaar | zwaarder opruimen |
| `onRestart` | van gestopt weer naar zichtbaar, daarna `onStart` | |
| `onDestroy` | vlak voor de activity vernietigd wordt | alles vrijgeven |

Volgorde bij starten: `onCreate`, `onStart`, `onResume`. Bij sluiten: `onPause`, `onStop`, `onDestroy`.

Vier toestanden: **running** (bovenaan de stapel), **paused** (niet bovenaan maar nog deels zichtbaar, bv. achter een dialoog), **stopped** (onzichtbaar, kan door het systeem opgeruimd worden), **destroyed**.

Drie levensduren: volledige (`onCreate` tot `onDestroy`), zichtbare (`onStart` tot `onStop`), voorgrond (`onResume` tot `onPause`).

</details>

<details>
<summary>Wat gebeurt er concreet bij een orientatiewijziging met een Activity?</summary>

Standaard wordt de activity **vernietigd en opnieuw aangemaakt**, zodat de juiste layout en resources voor de nieuwe orientatie geladen worden:

`onPause`, `onStop`, `onSaveInstanceState`, `onDestroy`, daarna `onCreate` (met de bewaarde `Bundle`), `onStart`, `onRestoreInstanceState`, `onResume`.

Gevolg: gewone variabelen zijn kwijt. Oplossingen:

```kotlin
override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    outState.putInt("score", score)
}
// in onCreate:
score = savedInstanceState?.getInt("score") ?: 0
```

of de gegevens in een **ViewModel** zetten, dat de herstart overleeft (hoofdstuk 13).

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: A opent B en de gebruiker gaat terug. Welke callbacks, in welke volgorde?</summary>

Openen: `A.onPause`, `B.onCreate`, `B.onStart`, `B.onResume`, `A.onStop`.
Terug: `B.onPause`, `A.onRestart`, `A.onStart`, `A.onResume`, `B.onStop`, `B.onDestroy`.

Is B een dialoog-activity, dan krijgt A enkel `onPause` en later `onResume`.

</details>

<details>
<summary>Variatie: welke launch modes bestaan er?</summary>

- `standard`: elke start maakt een nieuwe instantie bovenop.
- `singleTop`: staat die activity al **bovenaan**, dan wordt ze hergebruikt.
- `singleTask`: staat ze **ergens** in de taak, dan wordt alles erboven verwijderd en wordt ze hergebruikt.
- `singleInstance`: de activity staat alleen in een eigen taak.

</details>

<details>
<summary>Variatie: hoe geef je data door aan een volgende activity en krijg je een resultaat terug?</summary>

Heen: `intent.putExtra("sleutel", waarde)`, ginds `intent.getStringExtra("sleutel")`. Terug: registreer een `ActivityResultLauncher` met `registerForActivityResult(StartActivityForResult())`; de tweede activity doet `setResult(RESULT_OK, data)` en `finish()`. `startActivityForResult` is verouderd.

</details>

<details>
<summary>Variatie: wat is view binding en waarom niet findViewById?</summary>

View binding genereert per layout een klasse met een eigenschap per view met een id. Dat is **type-veilig en null-veilig** en korter dan telkens `findViewById`. Aanzetten: `buildFeatures { viewBinding = true }`. De oude plugin `kotlin-android-extensions` uit het boek is verouderd.

</details>

## Hoofdstuk 4 - UI

<details>
<summary>Leg de functionaliteit van FrameLayout, LinearLayout, RelativeLayout en ConstraintLayout uit.</summary>

![De vier layouts](./lessen/assets/layouts.svg)

| Layout | Werking | Wanneer |
| :-- | :-- | :-- |
| `FrameLayout` | alle kinderen liggen **op elkaar**, standaard linksboven; het laatste ligt bovenaan | een enkele view, overlappen, plaats voor een fragment |
| `LinearLayout` | kinderen **na elkaar**, horizontaal of verticaal (`orientation`); verdelen met `layout_weight` | eenvoudige rijen en kolommen |
| `RelativeLayout` | positie **relatief** t.o.v. de ouder of een andere view (`layout_below`, `alignParentRight`) | vrije schikking zonder diep nesten |
| `ConstraintLayout` | elke view wordt met **constraints** vastgemaakt aan randen of andere views (minstens een horizontaal en een verticaal) | complexe schermen met een **platte** hierarchie, goed voor de visuele editor; de standaard in nieuwe projecten |

</details>

<details>
<summary>Waarvoor dient de adapter bij een ListView en RecyclerView?</summary>

![Adapter tussen data en RecyclerView](./lessen/assets/adapter.svg)

De adapter is de **brug tussen de gegevens en de weergave**. De lijstview weet niets van je data; de adapter vertelt hoeveel items er zijn, maakt de view voor een item (uit een layoutbestand) en vult die met de gegevens van een bepaalde positie.

Bij een RecyclerView zijn dat drie methoden: `onCreateViewHolder` (view aanmaken), `onBindViewHolder` (view vullen) en `getItemCount`.

</details>

<details>
<summary>Wat is het verschil tussen een ListView en een RecyclerView?</summary>

| | ListView | RecyclerView |
| :-- | :-- | :-- |
| Hergebruik van views | niet verplicht (zelf doen met `convertView`) | **ingebouwd** via verplichte `ViewHolder` |
| Richting en schikking | enkel verticaal | `LayoutManager`: lineair (ook horizontaal), raster, staggered (waterval) |
| Klikken | `setOnItemClickListener` | zelf een listener zetten in de adapter |
| Extra | eenvoudig | animaties, deeltjes apart bijwerken (`notifyItemInserted`) |

RecyclerView is de moderne, efficientere en flexibelere opvolger.

</details>

<details>
<summary>Wat is een lateinit variabele?</summary>

Een `var` die niet null mag zijn, maar die je **later** initialiseert. Zo moet je ze niet `?` maken en overal op null controleren.

```kotlin
private lateinit var adapter: FruitAdapter      // nog geen waarde

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    adapter = FruitAdapter(fruitlijst)          // nu wel
}
```

Gebruik je ze te vroeg, dan krijg je een `UninitializedPropertyAccessException`. Controleren kan met `::adapter.isInitialized`. Kan niet bij `val` of bij primitieve types zoals `Int`.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: verschil tussen dp, sp en px? En wrap_content en match_parent?</summary>

`px` is een schermpixel. `dp` schaalt mee met de schermdichtheid (voor afmetingen), `sp` ook met de tekstgrootte van de gebruiker (voor tekst). `wrap_content`: zo groot als de inhoud. `match_parent`: zo groot als de ouder.

</details>

<details>
<summary>Variatie: verschil tussen gravity en layout_gravity? En visibility?</summary>

`gravity` lijnt de **inhoud** van een view uit, `layout_gravity` de **view zelf** in zijn ouder. `visibility`: `visible`, `invisible` (onzichtbaar maar neemt plaats in) of `gone` (neemt geen plaats in).

</details>

<details>
<summary>Variatie: verschil tussen lazy en lateinit?</summary>

`lateinit var`: jij wijst later zelf een waarde toe. `val x by lazy { ... }`: de waarde wordt automatisch berekend bij het **eerste gebruik** en daarna bewaard.

</details>

## Hoofdstuk 5 - Fragment

<details>
<summary>Wat is een fragment?</summary>

Een **herbruikbaar stuk UI met eigen layout, logica en lifecycle** dat in een activity geplaatst wordt; een soort mini-activity. Het kan niet zonder activity bestaan. Vooral handig om het grote scherm van een tablet te benutten: op een tablet twee fragmenten naast elkaar, op een telefoon een per keer.

Statisch: rechtstreeks in de layout met `<fragment>` of `FragmentContainerView`. Dynamisch: in code in een `FrameLayout` laden met een `FragmentTransaction`.

</details>

<details>
<summary>Welke verschillen zijn er in de lifecycle van een fragment t.o.v. een Activity?</summary>

![Lifecycle van een fragment naast een activity](./lessen/assets/fragment-lifecycle.svg)

Een fragment heeft dezelfde callbacks als een activity, **plus extra** omdat het aan een activity hangt en zijn view apart aangemaakt wordt:

| Extra callback | Wanneer |
| :-- | :-- |
| `onAttach` | fragment wordt aan de activity gekoppeld |
| `onCreateView` | de layout van het fragment wordt opgebouwd |
| `onViewCreated` (vervangt `onActivityCreated`, deprecated) | de view bestaat: views instellen |
| `onDestroyView` | de view wordt afgebroken (het fragment kan blijven bestaan) |
| `onDetach` | fragment wordt losgekoppeld van de activity |

Volgorde: `onAttach`, `onCreate`, `onCreateView`, `onViewCreated`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroyView`, `onDestroy`, `onDetach`.

Verder: de lifecycle van een fragment **volgt die van zijn activity**. Met `replace` en `addToBackStack` wordt enkel de view vernietigd (`onDestroyView`); bij terugkeren volgt opnieuw `onCreateView`. Zonder `addToBackStack` wordt het fragment volledig vernietigd. Een fragment heeft geen `onRestart`.

</details>

<details>
<summary>Waarvoor dient een extension function? Geef een codevoorbeeld.</summary>

Om **een functie toe te voegen aan een bestaande klasse** zonder de broncode aan te passen of ervan te erven, ook aan klassen die je niet zelf schreef. Je schrijft `KlasseNaam.functie`; binnen de functie is `this` het object.

```kotlin
fun String.aantalLetters(): Int = count { it.isLetter() }

val n = "Kotlin 2!".aantalLetters()   // 6
```

</details>

<details>
<summary>Waarvoor dient operator overloading? Geef een codevoorbeeld.</summary>

Om een **operator** zoals `+`, `-`, `*` of `[]` een betekenis te geven voor **eigen klassen**. Je schrijft een functie met vaste naam en het woord `operator`.

```kotlin
data class Geld(val euro: Int) {
    operator fun plus(ander: Geld) = Geld(euro + ander.euro)
}

val totaal = Geld(5) + Geld(10)     // Geld(euro=15)
```

`a + b` wordt `a.plus(b)`, `a - b` wordt `minus`, `a * b` wordt `times`, `a == b` wordt `equals`, `a[i]` wordt `get`.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: hoe voeg je een fragment dynamisch toe?</summary>

```kotlin
supportFragmentManager.beginTransaction()
    .replace(R.id.container, DetailFragment())
    .addToBackStack(null)     // terugknop keert terug naar het vorige fragment
    .commit()
```

</details>

<details>
<summary>Variatie: hoe communiceren fragment en activity?</summary>

De activity zoekt het fragment via `supportFragmentManager.findFragmentById(...)`. Het fragment bereikt de activity met `activity` of `requireActivity()`. Netter: een **gedeeld ViewModel**, een callback-interface of de Fragment Result API, zodat fragmenten niet van elkaar afhangen.

</details>

<details>
<summary>Variatie: hoe kies je automatisch een andere layout voor tablets?</summary>

Met **qualifiers** in de mapnaam: `layout/` voor standaard, `layout-sw600dp/` voor schermen met een kleinste breedte van minstens 600 dp. Android kiest zelf de juiste.

</details>

## Hoofdstuk 6 - Broadcasts

<details>
<summary>Bespreek het Broadcast-systeem van Android.</summary>

![Normale en geordende broadcast](./lessen/assets/broadcast.svg)

Een publish/subscribe-mechanisme: het systeem of een app **stuurt een broadcast** (een Intent met een actie), apps die daarin geinteresseerd zijn **ontvangen** ze met een `BroadcastReceiver` (methode `onReceive`). Voorbeelden: toestel opgestart, batterijniveau, tijd gewijzigd, sms, netwerk veranderd.

**Twee soorten broadcasts**

- **Normaal:** asynchroon, alle receivers krijgen ze "tegelijk", geen volgorde, niet tegen te houden (`sendBroadcast`).
- **Geordend:** synchroon, een receiver na de andere volgens **prioriteit**; een receiver kan ze tegenhouden met `abortBroadcast()` (`sendOrderedBroadcast`).

**Twee manieren van registreren**

- **Dynamisch:** in code met `registerReceiver`, en weer `unregisterReceiver`. Werkt alleen zolang de app (component) draait.
- **Statisch:** in het manifest; kan werken terwijl de app niet draait. Sinds Android 8 **niet meer voor impliciete broadcasts**, behalve een aantal systeemuitzonderingen zoals `BOOT_COMPLETED`.

Let op: `onReceive` draait op de main thread, moet **kort** zijn en mag geen lang werk of eigen threads starten. Gevoelige broadcasts vragen een permissie.

</details>

<details>
<summary>Wat is een higher-order function?</summary>

Een functie die **een functie als parameter krijgt of een functie teruggeeft**. Het type van zo'n parameter is een functietype, bv. `(Int, Int) -> Int`. `Unit` betekent: geen resultaat.

```kotlin
fun bereken(a: Int, b: Int, bewerking: (Int, Int) -> Int): Int = bewerking(a, b)

fun plus(a: Int, b: Int) = a + b

bereken(100, 80, ::plus)            // functiereferentie: 180
bereken(100, 80) { x, y -> x - y }  // lambda: 20
```

Voorbeelden uit Kotlin zelf: `run`, `apply`, `let`, `filter`, `map`. Met `inline` plakt de compiler de code van de lambda op de plaats van de aanroep, wat geheugen en tijd spaart.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: waarom beperkt Android statische receivers?</summary>

Vroeger werden bij bv. het opstarten alle apps met zo'n receiver gestart, ook overbodige en kwaadaardige. Dat kostte batterij en geheugen en was een veiligheidsrisico.

</details>

<details>
<summary>Variatie: verschil tussen with, run en apply?</summary>

| Functie | Aanroep | Object in het blok | Resultaat |
| :-- | :-- | :-- | :-- |
| `with` | `with(obj) { }` | `this` | laatste regel |
| `run` | `obj.run { }` | `this` | laatste regel |
| `apply` | `obj.apply { }` | `this` | **het object zelf** |

</details>

## Hoofdstuk 7 - Data persistentie

<details>
<summary>Geef de drie methoden waarmee een app data persistent kan bewaren.</summary>

![Drie manieren om data te bewaren](./lessen/assets/persistentie.svg)

**Persistentie:** data uit het werkgeheugen (vluchtig) naar opslag schrijven, zodat ze na het afsluiten van app of toestel blijft bestaan.

1. **Bestanden:** `openFileOutput` en `openFileInput`; ruwe tekst of bytes in de privemap van de app. Voor grotere of vrije inhoud (notities, afbeeldingen).
2. **SharedPreferences:** sleutel-waarde-paren in een XML-bestand. Voor instellingen en kleine waarden (onthoud gebruikersnaam, donkere modus). De moderne opvolger is **DataStore**.
3. **Database (SQLite):** gestructureerde, relationele data met tabellen en queries. Rechtstreeks via `SQLiteOpenHelper` of via **Room**.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: welke opslag kies je voor een highscorelijst, een instelling en een lang logboek?</summary>

Highscorelijst: database (sorteren en filteren). Instelling: SharedPreferences. Lang tekstlogboek: bestand.

</details>

<details>
<summary>Variatie: verschil tussen apply en commit bij SharedPreferences?</summary>

`apply()` schrijft asynchroon en geeft niets terug. `commit()` schrijft meteen (blokkeert) en geeft `true` of `false`.

</details>

<details>
<summary>Variatie: wat doen onCreate en onUpgrade van SQLiteOpenHelper? Wat is een transactie?</summary>

`onCreate` draait als de database nog niet bestaat (tabellen maken). `onUpgrade` draait als je het versienummer verhoogt (schema aanpassen zonder data te verliezen). Een **transactie** voert meerdere bewerkingen uit als een geheel: alles lukt of niets.

</details>

## Hoofdstuk 8 - ContentProvider en permissies

<details>
<summary>Hoe kunnen verschillende apps data met elkaar delen?</summary>

![Data delen via een ContentProvider](./lessen/assets/contentprovider.svg)

De standaardmanier is een **ContentProvider**. Elke app draait afgeschermd (sandbox) en kan niet zomaar in de bestanden of database van een andere app. De app die data deelt, biedt ze aan via een ContentProvider; de andere app vraagt ze op via een **ContentResolver** met een **content URI**:

`content://com.example.app.provider/boek/1` (schema, authority, pad, eventueel id)

Zo bepaalt de eigenaar precies welk deel van de data gedeeld wordt en met welke permissie. Voor kleine hoeveelheden kan het ook via **Intents** (extras, delen via `ACTION_SEND`, bestanden via `FileProvider`).

</details>

<details>
<summary>Wat is een Content Provider?</summary>

Een van de vier basiscomponenten van Android. Hij biedt **gecontroleerde toegang tot de data van een app** voor andere apps, via een uniforme interface met `query`, `insert`, `update`, `delete` en `getType`. Hoe de data intern bewaard wordt (SQLite, bestanden), blijft verborgen. Voorbeeld: contacten, agenda, media. Je registreert hem in het manifest.

</details>

<details>
<summary>Bespreek het verschil tussen permissies bij installatie en runtime permissies.</summary>

```mermaid
flowchart TB
    M[Permissie in het manifest]:::app --> S{Soort?}
    S -->|normal| I[Automatisch bij installatie]:::ok
    S -->|dangerous| R[App vraagt tijdens gebruik]:::let
    R --> G{Toegestaan?}
    G -->|ja| O[Functie gebruiken]:::ok
    G -->|nee| N[Verder zonder]:::let
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

| | Bij installatie (normal) | Runtime (dangerous) |
| :-- | :-- | :-- |
| Risico | klein voor privacy | raakt privegegevens of gevoelige functies |
| Voorbeelden | `INTERNET`, `RECEIVE_BOOT_COMPLETED` | camera, contacten, locatie, microfoon |
| Manifest | verplicht | verplicht |
| Vragen aan gebruiker | automatisch toegekend | **tijdens het gebruik** via een dialoog |
| Intrekken | niet door de gebruiker | altijd via de instellingen |

Runtime permissies bestaan sinds **Android 6.0**. Gevolg: je moet **voor elk gebruik** controleren of de permissie er nog is, en de app moet blijven werken als de gebruiker weigert.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: hoe vraag je een runtime permissie in code?</summary>

```kotlin
private val vraagCamera = registerForActivityResult(
    ActivityResultContracts.RequestPermission()
) { toegestaan -> if (toegestaan) openCamera() else toonUitleg() }

fun klik() {
    val status = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
    if (status == PackageManager.PERMISSION_GRANTED) openCamera()
    else vraagCamera.launch(Manifest.permission.CAMERA)
}
```

</details>

<details>
<summary>Variatie: wat is het verschil tussen ContentProvider en ContentResolver?</summary>

De **provider** zit in de app die de data **aanbiedt**. De **resolver** (`contentResolver`) gebruik je in de app die de data **opvraagt**.

</details>

<details>
<summary>Variatie: wat is class delegation en wat zijn generics?</summary>

**Generics:** een klasse of functie met een typeparameter, bv. `class Doos<T>(val inhoud: T)`, zodat ze voor elk type werkt en toch type-veilig blijft. **Delegatie:** het werk doorschuiven naar een ander object met `by`. (Secties 8.5.2 en 8.5.3 zijn niet te kennen.)

</details>

## Hoofdstuk 9 - Multimedia en notificaties

<details>
<summary>Wat is een pending intent?</summary>

![PendingIntent](./lessen/assets/pendingintent.svg)

Een **Intent die nog niet uitgevoerd wordt, maar later**, wanneer een bepaalde gebeurtenis plaatsvindt. Je geeft ze aan een andere partij (bv. het notificatiesysteem), die ze later **namens jouw app en met jouw rechten** uitvoert. Een gewone Intent werkt meteen.

Typisch: tikken op een notificatie opent een activity.

```kotlin
val intent = Intent(this, DetailActivity::class.java)
val pi = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE)
```

Er zijn `getActivity`, `getService` en `getBroadcast`. Sinds Android 12 moet je `FLAG_IMMUTABLE` of `FLAG_MUTABLE` meegeven (het boek geeft `0` mee, dat crasht op nieuwe toestellen).

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: wat is een notification channel?</summary>

Sinds Android 8 moet elke notificatie in een **kanaal** zitten, met een id, naam en belangrijkheid. De gebruiker kan per kanaal instellen of dempen. Vanaf Android 13 is ook de runtime permissie `POST_NOTIFICATIONS` nodig.

</details>

<details>
<summary>Variatie: waarvoor dienen FileProvider en MediaPlayer?</summary>

`FileProvider` geeft een andere app (bv. de camera) veilig toegang tot een bestand van jouw app via een `content://`-URI. `MediaPlayer` speelt audio af (`prepare`, `start`, `pause`, `release`); `VideoView` speelt video.

</details>

## Hoofdstuk 10 - Services en threads

<details>
<summary>Waarvoor dient een Service? Hoelang blijft een Service operationeel?</summary>

Een **Service** is een component voor **taken op de achtergrond die lang duren en geen UI nodig hebben** (muziek afspelen, downloaden, synchroniseren). Ze blijft draaien als de gebruiker naar een andere app gaat.

Belangrijk: een service **start zelf geen nieuwe thread**; haar code draait op de main thread. Voor zwaar werk maak je dus zelf een worker thread of coroutine. Ze draait ook niet in een apart proces.

**Hoelang:**

- Gestart met `startService`: tot `stopService` of `stopSelf`.
- Gebonden met `bindService`: zolang er minstens een verbinding is (`unbindService`).
- Gestart **en** gebonden: pas weg als beide voorwaarden vervallen.
- Altijd: het systeem kan haar stoppen bij geheugentekort, en ze verdwijnt als het **proces** van de app gestopt wordt. Sinds Android 8 worden achtergrondservices snel beperkt; voor blijvend werk gebruik je een **foreground service** (met zichtbare notificatie) of **WorkManager**.

</details>

<details>
<summary>Waarvoor hebben we een Intent gebruikt in de cursus? Som op met korte uitleg.</summary>

| Gebruik | Uitleg |
| :-- | :-- |
| Activity starten (expliciet) | naar een ander scherm in de eigen app |
| Andere app aanspreken (impliciet) | bellen, webpagina openen, foto nemen, album openen |
| Data doorgeven en terugkrijgen | `putExtra`, `setResult` |
| Broadcast versturen en ontvangen | de actie in de Intent bepaalt welke receivers reageren |
| Service starten, stoppen, binden | `startService`, `stopService`, `bindService` |
| PendingIntent | uitgesteld uitvoeren, bv. bij tikken op een notificatie |
| Intent filter | in het manifest: aangeven welke intents een component aankan (ook de launcher-activity) |

</details>

<details>
<summary>Hoe verloopt de communicatie tussen de worker thread en de main thread? Wat wordt er precies gedaan?</summary>

![Handler, MessageQueue en Looper](./lessen/assets/handler.svg)

Alleen de **main (UI) thread** mag de UI aanpassen. Lang werk op de main thread bevriest de app (**ANR**, Application Not Responding). Dus doet een **worker thread** het werk en geeft het resultaat terug via het asynchrone berichtenmechanisme met vier onderdelen:

- **Message:** het pakketje (`what`, `arg1`, `arg2`, `obj`);
- **Handler:** verstuurt en verwerkt berichten;
- **MessageQueue:** de wachtrij, een per thread;
- **Looper:** haalt in een lus berichten uit de wachtrij en geeft ze aan de handler, een per thread.

Stappen: (1) maak op de main thread een Handler en overschrijf `handleMessage`; (2) de worker maakt een Message en doet `sendMessage`; (3) het bericht komt in de MessageQueue van de main thread; (4) de Looper haalt het eruit en roept `handleMessage` aan, **op de main thread**; (5) daar pas je de UI aan.

```kotlin
private val handler = object : Handler(Looper.getMainLooper()) {
    override fun handleMessage(msg: Message) {
        if (msg.what == UPDATE) textView.text = "Klaar"
    }
}

thread {
    // zwaar werk
    handler.sendMessage(Message.obtain().apply { what = UPDATE })
}
```

Kortere vormen op hetzelfde principe: `runOnUiThread { }`, `handler.post { }`, `AsyncTask` (verouderd) en coroutines.

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: bespreek de lifecycle van een Service.</summary>

```mermaid
flowchart LR
    C[onCreate]:::app --> S[onStartCommand]:::ok --> D[onDestroy]:::let
    C --> B[onBind]:::ok --> U[onUnbind]:::ok --> D
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

Gestart: `onCreate` (enkel de eerste keer), `onStartCommand` (bij **elke** `startService`), `onDestroy`. Gebonden: `onCreate`, `onBind` (geeft een `IBinder` terug), `onUnbind`, `onDestroy`. Er is altijd maar een instantie.

</details>

<details>
<summary>Variatie: waarom mag een worker thread de UI niet aanpassen?</summary>

De UI-toolkit is niet thread-safe: gelijktijdige wijzigingen geven onvoorspelbaar gedrag. Android gooit daarom `CalledFromWrongThreadException`.

</details>

## Hoofdstuk 11 - Netwerk en coroutines

<details>
<summary>Wat is het verschil tussen een coroutine en een thread?</summary>

![Thread tegenover coroutine](./lessen/assets/coroutine.svg)

| | Thread | Coroutine |
| :-- | :-- | :-- |
| Beheerd door | het **besturingssysteem** | de **taal en bibliotheek** (Kotlin) |
| Gewicht | zwaar (eigen stack, veel geheugen) | zeer licht; duizenden op enkele threads |
| Wisselen | door het OS (context switch, duur) | op **suspensiepunten**, goedkoop |
| Wachten | blokkeert de thread | **suspendeert**: de thread is vrij voor ander werk |
| Stoppen | moeilijk | `Job.cancel()`, gestructureerd per scope |

Een coroutine draait **op** een thread; een dispatcher kiest welke (`Dispatchers.Main` voor UI, `Dispatchers.IO` voor netwerk en bestanden, `Dispatchers.Default` voor rekenwerk). Je schrijft asynchrone code die leest als gewone code:

```kotlin
lifecycleScope.launch {
    val tekst = withContext(Dispatchers.IO) { haalOp() }  // niet op de main thread
    textView.text = tekst                                 // terug op de main thread
}
```

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: verschil tussen launch en async, en wat is een suspend function?</summary>

`launch` start een coroutine zonder resultaat (geeft een `Job`). `async` geeft een `Deferred` met een resultaat dat je met `await()` ophaalt. Een `suspend` functie kan pauzeren zonder de thread te blokkeren en mag alleen vanuit een coroutine of andere suspend functie aangeroepen worden.

</details>

<details>
<summary>Variatie: wat is Retrofit, en wat is JSON parsen?</summary>

**Retrofit** is een bibliotheek die een REST-API als een Kotlin-interface voorstelt (`@GET`, `@POST`), bovenop OkHttp. Met een converter (GSON) wordt **JSON automatisch omgezet naar objecten**; handmatig doe je dat met `JSONObject` of GSON.

</details>

<details>
<summary>Variatie: welke permissie heeft een app nodig voor het netwerk?</summary>

`android.permission.INTERNET` in het manifest (bij installatie toegekend). Gewoon `http://` is standaard geblokkeerd sinds Android 9; gebruik HTTPS.

</details>

## Hoofdstuk 13 - Jetpack

<details>
<summary>Waarvoor staat MVVM? Bespreek de componenten.</summary>

![MVVM](./lessen/assets/mvvm.svg)

**Model - View - ViewModel**, een architectuur die verantwoordelijkheden scheidt:

- **Model:** de gegevens en bedrijfslogica (repository, database, netwerk).
- **View:** wat de gebruiker ziet (activity, fragment, layout of composable). Toont data en geeft acties door; bevat geen logica.
- **ViewModel:** de tussenlaag. Houdt de **UI-toestand** bij, haalt data bij het model en biedt ze observeerbaar aan (LiveData of StateFlow). Kent de View niet.

Voordelen: testbaar, overzichtelijk, en de data overleeft het draaien van het scherm.

</details>

<details>
<summary>Wat is de lifetime van een ViewModel in verhouding tot die van een Activity?</summary>

Een ViewModel leeft **langer**. Bij een configuratiewijziging (draaien) wordt de activity vernietigd en opnieuw gemaakt, maar het ViewModel **blijft hetzelfde object**. Het verdwijnt pas als de activity **definitief** weg is (`finish`, terugknop); dan wordt `onCleared()` aangeroepen.

Daarom mag een ViewModel **geen referentie naar de Activity** bijhouden: dat geeft een geheugenlek. Let op: het overleeft niet dat het systeem het **proces** stopt; daarvoor dienen `SavedStateHandle` of persistente opslag.

</details>

<details>
<summary>Waarvoor dient LiveData?</summary>

LiveData is een **observeerbare houder van gegevens** die de lifecycle kent. De View **observeert** ze en wordt automatisch verwittigd bij een wijziging; het ViewModel hoeft de View niet te kennen.

- Enkel **actieve** observers (gestart of hervat) krijgen updates, dus geen crashes op een gestopt scherm.
- Observers worden automatisch opgeruimd, dus geen geheugenlekken.
- `MutableLiveData` is aanpasbaar (binnen het ViewModel), naar buiten geef je `LiveData`. `setValue` op de main thread, `postValue` vanaf een andere thread.

```kotlin
private val _teller = MutableLiveData(0)
val teller: LiveData<Int> get() = _teller
// in de activity:
viewModel.teller.observe(this) { textView.text = it.toString() }
```

</details>

<details>
<summary>Wat is Room?</summary>

```mermaid
flowchart LR
    A[App of ViewModel]:::app --> D[DAO<br/>bewerkingen]:::let --> DB[(SQLite)]:::ok
    E[Entity<br/>tabel]:::ok --- DB
    R[RoomDatabase]:::let -->|levert| D
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
```

De officiele **ORM-bibliotheek** (Object Relational Mapping) van Jetpack bovenop SQLite: je werkt met Kotlin-objecten in plaats van met ruwe SQL en cursors. Drie onderdelen:

- **Entity:** een data class die een tabel voorstelt;
- **DAO:** een interface met de bewerkingen (`@Insert`, `@Query`, `@Update`, `@Delete`);
- **Database:** een abstracte klasse die van `RoomDatabase` erft en de DAO's aanbiedt.

Voordelen: SQL-queries worden **bij het compileren gecontroleerd**, veel minder boilerplate, ondersteuning voor coroutines, Flow en LiveData.

</details>

<details>
<summary>Wat is Jetpack Compose?</summary>

De moderne toolkit om Android-UI te bouwen, **declaratief en volledig in Kotlin**, zonder XML. Je schrijft functies met `@Composable` die beschrijven hoe het scherm eruitziet voor een bepaalde toestand. Verandert de toestand, dan voert Compose de betrokken functies opnieuw uit (**recompositie**). Bij XML pas je zelf de bestaande views aan.

```kotlin
@Composable
fun Teller() {
    var aantal by remember { mutableStateOf(0) }
    Button(onClick = { aantal++ }) { Text("Geklikt: $aantal") }
}
```

</details>

**Mogelijke variaties**

<details>
<summary>Variatie: wat is Jetpack?</summary>

Een verzameling bibliotheken en richtlijnen van Google (grotendeels in AndroidX) om met minder boilerplate robuuste apps te bouwen die ook op oudere versies werken: ViewModel, LiveData, Lifecycle, Room, WorkManager, Navigation, Compose.

</details>

<details>
<summary>Variatie: waarvoor dient WorkManager en wat zijn Lifecycles?</summary>

**WorkManager:** uitgesteld achtergrondwerk dat **gegarandeerd** uitgevoerd wordt, ook na een herstart, eventueel met voorwaarden (wifi, opladen). Niet bedoeld om exact op een tijdstip te lopen. **Lifecycles:** maakt dat een eigen klasse de lifecycle van een activity of fragment kan volgen (`DefaultLifecycleObserver`), zonder code in de activity te zetten.

</details>
