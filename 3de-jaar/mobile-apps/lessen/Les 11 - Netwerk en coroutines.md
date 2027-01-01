# Les 11: Netwerk en coroutines

Deze les legt hoofdstuk 11 stap voor stap uit. Voor snel herhalen is er de [samenvatting van hoofdstuk 11](../samenvattingen/Hoofdstuk%2011%20-%20Netwerk%20en%20coroutines%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

Blauwe blokken met **Extra** gaan verder dan de cursus. Ze helpen om de rest te begrijpen.

## Na deze les kan je

- een webpagina tonen en een HTTP-verzoek uitvoeren;
- XML en JSON verwerken;
- een REST-API aanspreken met Retrofit;
- uitleggen wat een coroutine is en hoe ze verschilt van een thread.

## De route door deze les

```mermaid
flowchart LR
    A["WebView en HTTP<br/>1 tot 3"]:::app --> B["Data ontleden<br/>4"]:::ok --> C["Retrofit<br/>5 en 6"]:::let --> D["Coroutines<br/>7 en 8"]:::sleutel
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## 1. HTTP in het kort

Een app haalt gegevens op bij een server met een **verzoek** en krijgt een **antwoord**.

```mermaid
sequenceDiagram
    participant A as App
    participant S as Server
    A->>S: GET /users/3
    S-->>A: 200 OK en JSON
    A->>S: POST /users met JSON
    S-->>A: 201 Created
    A->>S: GET /users/999
    S-->>A: 404 Not Found
```

| Methode | Betekenis |
| :-- | :-- |
| GET | ophalen |
| POST | aanmaken |
| PUT | vervangen |
| DELETE | verwijderen |

| Statuscode | Groep |
| :-- | :-- |
| 2xx | gelukt |
| 4xx | fout van de app (404, 401) |
| 5xx | fout van de server |

Elke app die het netwerk gebruikt, heeft dit nodig:

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

Gewoon `http://` is sinds Android 9 geblokkeerd; gebruik `https://`.

## 2. WebView

Wil je enkel een webpagina **tonen**, dan volstaat een WebView.

```kotlin
binding.web.settings.javaScriptEnabled = true
binding.web.webViewClient = WebViewClient()     // links blijven in je app
binding.web.loadUrl("https://www.vives.be")
```

Zonder `webViewClient` opent een link in de browser.

## 3. HttpURLConnection en OkHttp

Wil je de **gegevens** zelf verwerken, dan doe je het verzoek in code. Nooit op de main thread: dat geeft `NetworkOnMainThreadException`.

```mermaid
flowchart LR
    U["URL"]:::app --> C["openConnection"]:::let --> S["timeouts en methode instellen"]:::let --> I["inputStream lezen"]:::ok --> D["disconnect"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
thread {
    val verbinding = URL("https://voorbeeld.be/data").openConnection() as HttpURLConnection
    try {
        verbinding.connectTimeout = 8000
        verbinding.readTimeout = 8000
        val antwoord = verbinding.inputStream.bufferedReader().use { it.readText() }
        runOnUiThread { binding.tekst.text = antwoord }
    } finally {
        verbinding.disconnect()
    }
}
```

**OkHttp** is een bibliotheek die hetzelfde korter doet:

```kotlin
val client = OkHttpClient()
val verzoek = Request.Builder().url("https://voorbeeld.be/data").build()
client.newCall(verzoek).execute().use { antwoord ->
    val tekst = antwoord.body?.string()
}
```

### Callbacks

Het antwoord komt later. Een functie kan het dus niet gewoon teruggeven; je geeft mee wat er daarna moet gebeuren.

```mermaid
sequenceDiagram
    participant M as Main
    participant N as Netwerkthread
    M->>N: haalOp(callback)
    Note over M: gaat meteen verder
    N->>N: wacht op de server
    alt gelukt
      N->>M: callback.onFinish(data)
    else fout
      N->>M: callback.onError(e)
    end
```

```kotlin
interface HttpCallback {
    fun onFinish(antwoord: String)
    fun onError(fout: Exception)
}
```

## 4. Gegevens ontleden: XML en JSON

Een server stuurt tekst. **Parsen** is die tekst omzetten naar iets waarmee je kan rekenen.

```xml
<apps><app><id>1</id><naam>Kaart</naam></app></apps>
```

```json
[{ "id": 1, "naam": "Kaart" }, { "id": 2, "naam": "Chat" }]
```

JSON is korter en het meest gebruikt.

```mermaid
flowchart TB
    X["XML"]:::let --> P["Pull parser<br/>jij vraagt de volgende gebeurtenis"]:::app
    X --> S["SAX parser<br/>de parser roept jouw methoden"]:::ok
    J["JSON"]:::sleutel --> O["JSONObject<br/>veld per veld"]:::app
    J --> G["GSON<br/>rechtstreeks naar klassen"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
// Pull parser
val parser = XmlPullParserFactory.newInstance().newPullParser()
parser.setInput(StringReader(xml))
var gebeurtenis = parser.eventType
while (gebeurtenis != XmlPullParser.END_DOCUMENT) {
    if (gebeurtenis == XmlPullParser.START_TAG && parser.name == "naam") {
        Log.d("xml", parser.nextText())
    }
    gebeurtenis = parser.next()
}
```

Een **SAX parser** werkt omgekeerd: je erft van `DefaultHandler` en vult `startDocument`, `startElement`, `characters`, `endElement` en `endDocument` in.

```kotlin
// JSONObject
val lijst = JSONArray(tekst)
for (i in 0 until lijst.length()) {
    val o = lijst.getJSONObject(i)
    Log.d("json", "${o.getInt("id")} ${o.getString("naam")}")
}

// GSON
data class App(val id: Int, val naam: String)
val type = object : TypeToken<List<App>>() {}.type
val apps: List<App> = Gson().fromJson(tekst, type)
```

GSON koppelt de sleutels aan eigenschappen met dezelfde naam. Heet de sleutel anders, gebruik `@SerializedName("app_name")`.

## 5. Retrofit

Met OkHttp bouw je elke URL zelf en ontleed je elk antwoord. **Retrofit** laat je de API beschrijven als een Kotlin-interface en schrijft de rest.

```mermaid
flowchart LR
    I["interface met<br/>annotaties"]:::app --> R["Retrofit"]:::sleutel --> O["OkHttp<br/>verstuurt"]:::let --> S["server"]:::ok
    S --> G["converter GSON<br/>JSON naar objecten"]:::let --> I
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
interface AppService {
    @GET("apps.json")
    fun alle(): Call<List<App>>
}

val retrofit = Retrofit.Builder()
    .baseUrl("https://voorbeeld.be/")           // eindigt op /
    .addConverterFactory(GsonConverterFactory.create())
    .build()

retrofit.create(AppService::class.java).alle().enqueue(object : Callback<List<App>> {
    override fun onResponse(call: Call<List<App>>, response: Response<List<App>>) {
        val apps = response.body()              // al op de main thread
    }
    override fun onFailure(call: Call<List<App>>, t: Throwable) { t.printStackTrace() }
})
```

`enqueue` doet het verzoek op een andere thread en levert het resultaat op de main thread. `onResponse` betekent enkel dat er een antwoord is: controleer `response.isSuccessful`, want een 404 komt ook daar terecht.

### Ingewikkelde adressen

| Annotatie | Voorbeeld | Resultaat |
| :-- | :-- | :-- |
| `@Path` | `@GET("{pagina}/data.json") fun x(@Path("pagina") p: Int)` | `/2/data.json` |
| `@Query` | `@GET("data.json") fun x(@Query("u") u: String)` | `/data.json?u=an` |
| `@Body` | `@POST("data") fun x(@Body d: App)` | JSON in de body |
| `@Header` | `fun x(@Header("Authorization") t: String)` | header in het verzoek |

### Een builder voor de hele app

```kotlin
object Netwerk {
    private val retrofit = Retrofit.Builder()
        .baseUrl("https://voorbeeld.be/")
        .addConverterFactory(GsonConverterFactory.create())
        .build()

    fun <T> maak(klasse: Class<T>): T = retrofit.create(klasse)
}

// gebruik: een regel per service
val appService = Netwerk.maak(AppService::class.java)
```

<details>
<summary>Een server antwoordt met 500. Waar komt Retrofit terecht?</summary>

- [ ] onFailure
- [ ] nergens
- [x] onResponse, met isSuccessful false

onFailure is voor verbindingsfouten en onleesbare data.

</details>

## 6. Retrofit met coroutines

Met `suspend` heb je geen callback meer:

```kotlin
interface AppService {
    @GET("apps.json")
    suspend fun alle(): List<App>
}

lifecycleScope.launch {
    try {
        toon(api.alle())
    } catch (e: IOException) {
        toonFout("Geen verbinding")
    } catch (e: HttpException) {
        toonFout("Serverfout ${e.code()}")
    }
}
```

## 7. Coroutines

Een **thread** wordt beheerd door het besturingssysteem en kost veel geheugen. Een **coroutine** is een taak die de taal zelf beheert: ze kan **pauzeren** (suspenderen) en later verdergaan, terwijl de thread intussen ander werk doet.

![Thread tegenover coroutine](./assets/coroutine.svg)

```mermaid
flowchart TB
    T1["thread 1"]:::sleutel --> c1["coroutine A"]:::app
    T1 --> c2["coroutine B"]:::app
    T1 --> c3["coroutine C"]:::app
    T2["thread 2"]:::sleutel --> c4["coroutine D"]:::ok
    T2 --> c5["duizenden meer"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

### Bouwers

| Bouwer | Blokkeert de thread | Resultaat | Waarvoor |
| :-- | :-- | :-- | :-- |
| `runBlocking` | ja | waarde | voorbeelden en tests |
| `launch` | nee | `Job` | iets doen |
| `async` | nee | `Deferred`, met `await()` | iets berekenen |
| `withContext` | nee, suspendeert | waarde | van dispatcher wisselen |

```kotlin
fun main() = runBlocking {
    launch {
        delay(1000)              // suspendeert, blokkeert niet
        println("wereld")
    }
    println("dag")
}
// dag, daarna wereld
```

### suspend

Een `suspend` functie mag pauzeren. Je kan ze enkel aanroepen vanuit een coroutine of een andere suspend functie.

```mermaid
sequenceDiagram
    participant T as Main thread
    participant C as Coroutine
    participant IO as IO-thread
    T->>C: launch
    C->>IO: withContext(IO) haalOp
    Note over T: tekent gewoon verder
    IO-->>C: resultaat
    C->>T: hervat op main, toont data
```

### Dispatchers en scopes

| Dispatcher | Voor |
| :-- | :-- |
| `Dispatchers.Main` | de UI |
| `Dispatchers.IO` | netwerk, bestanden, database |
| `Dispatchers.Default` | zwaar rekenwerk |

Een **scope** bepaalt hoe lang coroutines leven. Stopt de scope, dan stoppen ze mee.

```mermaid
flowchart TB
    L["lifecycleScope<br/>activity of fragment"]:::app --> j1["coroutine"]:::ok
    V["viewModelScope<br/>ViewModel"]:::sleutel --> j2["coroutine"]:::ok
    G["GlobalScope<br/>de hele app"]:::fout --> j3["coroutine die niemand stopt"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="coroutine-netwerk" />

**Volg de code.** Op de site loop je hieronder van functie naar functie door een vereenvoudigd voorbeeld.

<SpelerSimulatie naam="android-netwerk" />

## 8. Rekenvoorbeeld: na elkaar of tegelijk

Drie verzoeken van elk 1 seconde:

```mermaid
gantt
    title Na elkaar tegenover async
    dateFormat X
    axisFormat %s s
    section Na elkaar
    verzoek 1 :0, 1
    verzoek 2 :1, 2
    verzoek 3 :2, 3
    section async
    verzoek 1 :active, 0, 1
    verzoek 2 :active, 0, 1
    verzoek 3 :active, 0, 1
```

```kotlin
lifecycleScope.launch {
    val a = async { api.haal(1) }
    val b = async { api.haal(2) }
    val c = async { api.haal(3) }
    toon(a.await() + b.await() + c.await())     // ongeveer 1 s in plaats van 3
}
```

Sectie 11.7.3 moet je niet kennen.

## Test jezelf

<details>
<summary>Welke permissie is nodig voor een HTTP-verzoek?</summary>

- [ ] NETWORK
- [x] INTERNET
- [ ] CALL_PHONE

Een normale permissie in het manifest.

</details>

<details>
<summary>Wat doet delay in een coroutine?</summary>

- [ ] blokkeert de thread
- [ ] stopt de app
- [x] suspendeert de coroutine

De thread blijft vrij.

</details>

<details>
<summary>Welke bouwer geeft een Deferred?</summary>

- [x] async
- [ ] launch
- [ ] runBlocking

Met await haal je de waarde op.

</details>

<details>
<summary>Wat maakt GSON?</summary>

- [ ] een HTTP-verbinding
- [x] objecten uit JSON
- [ ] een XML-layout

En omgekeerd.

</details>
