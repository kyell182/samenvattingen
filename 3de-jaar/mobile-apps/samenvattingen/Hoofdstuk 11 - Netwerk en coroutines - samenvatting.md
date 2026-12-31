# Hoofdstuk 11: Netwerk en coroutines

## Netwerk

- Permissie `INTERNET`; bij voorkeur HTTPS.
- `WebView`: webpagina in de app.
- HTTP: `HttpURLConnection`, **OkHttp**, **Retrofit**. Nooit op de main thread.
- Parsen: XML met Pull of SAX parser; JSON met `JSONObject` of **GSON**.

```kotlin
interface GebruikerApi {
    @GET("users/{id}")
    suspend fun haalOp(@Path("id") id: Int): Gebruiker
}
val api = Retrofit.Builder()
    .baseUrl("https://voorbeeld.be/")
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(GebruikerApi::class.java)
```

## Coroutines

- Lichte "thread" op taalniveau; suspendeert zonder te blokkeren.
- `launch` (Job), `async` en `await` (resultaat), `runBlocking` (blokkeert, voor tests).
- `suspend`, `withContext(Dispatchers.IO)`.
- Scopes: `lifecycleScope`, `viewModelScope`; vermijd `GlobalScope`.

Niet te kennen: 11.7.3.
