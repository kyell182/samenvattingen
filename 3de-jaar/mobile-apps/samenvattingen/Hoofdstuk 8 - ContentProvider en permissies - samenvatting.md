# Hoofdstuk 8: ContentProvider en permissies

> **In gewone woorden:** Elke app woont in een eigen afgesloten kamer. Een ContentProvider is het loket in de muur: de eigenaar beslist wat er door mag, en voor gevoelige zaken moet de gebruiker toestemming geven.

Elke app zit in een **sandbox**. Data delen kan via een **ContentProvider**, die zelf bepaalt wat beschikbaar is.

```mermaid
flowchart LR
    A["Jouw app<br/>ContentResolver"]:::app -->|content URI| P["ContentProvider"]:::sleutel --> D["data van andere app"]:::ok
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef sleutel fill:#f3e8ff,stroke:#9333ea,color:#111
```

## Permissies

```xml
<uses-permission android:name="android.permission.READ_CONTACTS" />
```

**Uitleg**

- **Aankondigen:** elke permissie die je gebruikt staat in het manifest, ook de gevaarlijke.

| | Install-time (normal) | Runtime (dangerous) |
|---|---|---|
| Risico | klein | privacy of kosten |
| Toekenning | bij installatie | dialoog tijdens gebruik (sinds Android 6) |
| Voorbeelden | `INTERNET`, `VIBRATE`, `ACCESS_NETWORK_STATE` | `CAMERA`, `CALL_PHONE`, `READ_CONTACTS`, `ACCESS_FINE_LOCATION`, `RECORD_AUDIO`, `READ_SMS` |
| Intrekbaar | nee | ja, in de instellingen |

### Runtime vragen

```mermaid
flowchart TB
    K["actie"]:::app --> C{"checkSelfPermission"}
    C -->|toegestaan| D["uitvoeren"]:::ok
    C -->|niet| V["dialoog"]:::let
    V -->|ja| D
    V -->|nee| U["uitleggen"]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

```kotlin
private val vraag = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
    if (ok) bel() else toon("Geen toestemming")
}

if (ContextCompat.checkSelfPermission(this, Manifest.permission.CALL_PHONE)
    == PackageManager.PERMISSION_GRANTED) bel()
else vraag.launch(Manifest.permission.CALL_PHONE)

fun bel() = startActivity(Intent(Intent.ACTION_CALL, Uri.parse("tel:050123456")))
```

**Uitleg**

- **Antwoord verwerken:** `vraag` zegt wat er gebeurt na de dialoog; `ok` is true of false.
- **Eerst kijken:** `checkSelfPermission` vraagt of je het al mag.
- **Vragen of doen:** mag het, dan `bel()`, anders `launch`.

Oude manier uit het boek: `requestPermissions` en `onRequestPermissionsResult` met requestCode.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="runtime-permissie" />

## Content URI

`content://be.vives.demo.provider/boek/3`

| Deel | Betekenis |
|---|---|
| `content://` | schema |
| authority | welke provider (uniek) |
| `boek` | tabel |
| `3` | rij |

Wildcards: `#` getal, `*` tekst.

## ContentResolver

```kotlin
val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
contentResolver.query(uri, null, null, null, null)?.use { c ->
    val i = c.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
    while (c.moveToNext()) namen.add(c.getString(i))
}
```

**Uitleg**

- **Loket kiezen:** de `uri` wijst de telefoonnummers aan.
- **Kolom zoeken:** `getColumnIndexOrThrow` geeft het nummer van de naamkolom.
- **Lezen:** rij per rij; `use` sluit de cursor.

| Methode | Parameters |
|---|---|
| `query` | uri, projection, selection, selectionArgs, sortOrder |
| `insert` | uri, values |
| `update` | uri, values, selection, args |
| `delete` | uri, selection, args |

## Eigen provider

```kotlin
class BoekProvider : ContentProvider() {
    private val matcher = UriMatcher(UriMatcher.NO_MATCH).apply {
        addURI("be.vives.demo.provider", "boek", 0)
        addURI("be.vives.demo.provider", "boek/#", 1)
    }
    override fun onCreate(): Boolean = true
    override fun query(...): Cursor? = when (matcher.match(uri)) { 0 -> ...; 1 -> ...; else -> null }
    override fun insert(...): Uri?
    override fun update(...): Int
    override fun delete(...): Int
    override fun getType(uri: Uri): String?
}
```

**Uitleg**

- **Herkennen:** de `UriMatcher` zet "boek" om in 0 en "boek/3" in 1.
- **Antwoorden:** `when` kiest de juiste query; onbekende adressen krijgen `null`.
- **Verplicht:** een provider overschrijft ook `insert`, `update`, `delete` en `getType`. De regels met `...` zijn verkort.

```xml
<provider android:name=".BoekProvider"
          android:authorities="be.vives.demo.provider"
          android:enabled="true"
          android:exported="true" />
```

**Uitleg**

- **Adres:** `authorities` is de unieke naam in de content URI.
- **Openzetten:** `exported="true"` laat andere apps erbij.

`getType`: `vnd.android.cursor.dir/...` (lijst) of `vnd.android.cursor.item/...` (een rij).

## Generics

```kotlin
class Doos<T>(val inhoud: T)
fun <T> laatste(l: List<T>): T = l[l.size - 1]
fun <T : Number> dubbel(x: T) = x.toDouble() * 2    // bovengrens
```

**Uitleg**

- **Vul zelf in:** `T` wordt pas gekozen bij gebruik: `Doos(3)` is een doos met een getal.
- **Begrenzen:** `<T : Number>` laat enkel getallen toe.

Een klasse of functie voor veel types, met controle door de compiler.

Niet te kennen: 8.5.2 en 8.5.3.

## Typische fouten

- Permissie niet in het manifest: stil geweigerd.
- Niet controleren voor elk gebruik.
- `query` kan `null` teruggeven.
