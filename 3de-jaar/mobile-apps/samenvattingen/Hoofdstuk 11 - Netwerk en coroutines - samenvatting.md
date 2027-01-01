# Hoofdstuk 11: Netwerk en coroutines

> **In gewone woorden:** Een server vragen om gegevens is zoals iets bestellen: je wacht niet aan de deur tot het geleverd is. Een coroutine legt de taak even weg terwijl ze wacht, zodat de thread intussen iets anders doet.

Altijd nodig: `<uses-permission android:name="android.permission.INTERNET" />`. Netwerk **nooit op de main thread** (`NetworkOnMainThreadException`). Gewoon `http://` is standaard geblokkeerd.

## HTTP

| Methode | Doel | | Status | Betekenis |
|---|---|---|---|---|
| GET | ophalen | | 2xx | gelukt |
| POST | aanmaken | | 4xx | fout van de app |
| PUT | vervangen | | 5xx | fout van de server |
| DELETE | wissen | | | |

## WebView

```kotlin
web.settings.javaScriptEnabled = true
web.webViewClient = WebViewClient()      // anders opent de browser
web.loadUrl("https://www.vives.be")
```

**Uitleg**

- **Script toelaten:** veel pagina's werken niet zonder JavaScript.
- **Binnen blijven:** `webViewClient` opent links in je eigen app.

## HttpURLConnection en OkHttp

```kotlin
thread {
    val c = URL(adres).openConnection() as HttpURLConnection
    try {
        c.connectTimeout = 8000
        val tekst = c.inputStream.bufferedReader().use { it.readText() }
        runOnUiThread { toon(tekst) }
    } finally { c.disconnect() }
}

// OkHttp
val antwoord = OkHttpClient().newCall(Request.Builder().url(adres).build()).execute()
val tekst = antwoord.body?.string()
```

**Uitleg**

- **Van de main thread af:** alles staat in `thread { }`.
- **Niet eeuwig wachten:** `connectTimeout`.
- **Lezen en tonen:** de tekst inlezen en via `runOnUiThread` op het scherm zetten.
- **OkHttp:** hetzelfde verzoek in twee regels; `execute` moet ook buiten de main thread.

**Callback:** een interface met `onFinish` en `onError`, omdat het resultaat later komt.

## Parsen

| Formaat | Manier | Kenmerk |
|---|---|---|
| XML | Pull parser | jij vraagt met `next()` de volgende gebeurtenis |
| XML | SAX | jij overschrijft `startElement`, `characters`, `endElement` in `DefaultHandler` |
| JSON | `JSONObject`, `JSONArray` | veld per veld |
| JSON | GSON | rechtstreeks naar data classes |

```kotlin
val lijst = JSONArray(tekst)
val naam = lijst.getJSONObject(0).getString("naam")

data class App(val id: Int, @SerializedName("app_name") val naam: String)
val apps: List<App> = Gson().fromJson(tekst, object : TypeToken<List<App>>() {}.type)
```

**Uitleg**

- **Veld per veld:** neem het eerste object uit de array en daaruit `naam`.
- **In een keer:** GSON vult de data class; `@SerializedName` koppelt een afwijkende sleutel.

## Retrofit

```mermaid
flowchart LR
    I["interface"]:::app --> R["Retrofit"]:::sleutel --> S["server"]:::ok --> G["GSON converter"]:::let --> O["objecten"]:::app
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

```kotlin
interface Api {
    @GET("apps.json") fun alle(): Call<List<App>>
    @GET("{p}/apps.json") fun pagina(@Path("p") p: Int): Call<List<App>>
    @GET("zoek") fun zoek(@Query("q") q: String): Call<List<App>>
    @POST("apps") fun nieuw(@Body app: App): Call<App>
}

val api = Retrofit.Builder()
    .baseUrl("https://voorbeeld.be/")          // eindigt op /
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(Api::class.java)

api.alle().enqueue(object : Callback<List<App>> {
    override fun onResponse(call: Call<List<App>>, r: Response<List<App>>) {
        if (r.isSuccessful) toon(r.body())     // op de main thread
    }
    override fun onFailure(call: Call<List<App>>, t: Throwable) { }
})
```

**Uitleg**

- **Beschrijven:** de interface zegt welk adres en welke parameters; `@Path` komt in het pad, `@Query` achter `?`.
- **Bouwen:** basisadres en converter, een keer voor de hele app.
- **Uitvoeren:** `enqueue` werkt op de achtergrond; controleer `isSuccessful`.

Een 404 komt in `onResponse`; `onFailure` is voor verbinding en onleesbare data.

## Coroutines

Lichte taken die kunnen **suspenderen** zonder hun thread te blokkeren.

| | Thread | Coroutine |
|---|---|---|
| Beheer | besturingssysteem | Kotlin |
| Kost | veel geheugen | heel weinig, duizenden kan |
| Wachten | thread blokkeert | suspendeert, thread doet ander werk |
| Stoppen | lastig | via `Job` of scope |

| Bouwer | Blokkeert | Geeft |
|---|---|---|
| `runBlocking` | ja | waarde |
| `launch` | nee | `Job` |
| `async` | nee | `Deferred`, `await()` |
| `withContext` | nee | waarde, op andere dispatcher |

| Dispatcher | Voor |
|---|---|
| `Main` | UI |
| `IO` | netwerk, bestanden, database |
| `Default` | rekenwerk |

| Scope | Stopt wanneer |
|---|---|
| `lifecycleScope` | activity of fragment weg |
| `viewModelScope` | ViewModel weg |
| `GlobalScope` | nooit: vermijden |

```kotlin
lifecycleScope.launch {
    try {
        val a = async { api.haal(1) }
        val b = async { api.haal(2) }
        toon(a.await() + b.await())        // tegelijk
    } catch (e: IOException) { fout() }
}

suspend fun lees() = withContext(Dispatchers.IO) { bestand.readText() }
```

**Uitleg**

- **Starten:** `launch` in `lifecycleScope`, dat stopt als het scherm weg is.
- **Tegelijk:** twee keer `async`, daarna beide met `await` ophalen.
- **Fouten:** gewoon `try` en `catch`.
- **Wisselen:** `withContext(Dispatchers.IO)` leest het bestand buiten de main thread.

`delay()` suspendeert; `Thread.sleep()` blokkeert. Retrofit: `@GET suspend fun alle(): List<App>`.

Niet te kennen: 11.7.3.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="coroutine-netwerk" />

**Volg de code.** Op de site loop je hieronder van functie naar functie door een vereenvoudigd voorbeeld.

<SpelerSimulatie naam="android-netwerk" />

## Typische fouten

- INTERNET vergeten.
- `baseUrl` zonder `/`.
- `suspend` functie buiten een coroutine aanroepen.
