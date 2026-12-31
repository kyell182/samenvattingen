# Hoofdstuk 8: ContentProvider en permissies

## Permissies

```mermaid
flowchart TB
    A[Functie nodig]:::app --> C{Al toegestaan?}
    C -->|ja| U[Gebruik de functie]:::ok
    C -->|nee| V[Vraag de permissie]:::let
    V --> W{Gebruiker staat toe?}
    W -->|ja| U
    W -->|nee| X[Uitleggen en zonder verder werken]:::fout
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

| Normal | Dangerous (runtime) |
|---|---|
| automatisch bij installatie | gebruiker geeft toestemming tijdens gebruik |
| `INTERNET` | camera, contacten, locatie, microfoon |

Altijd in het manifest. Runtime sinds Android 6: `checkSelfPermission`, dan `registerForActivityResult(RequestPermission())`.

## Data delen

```
App B  ->  ContentResolver  ->  content://authority/tabel/id  ->  ContentProvider (app A)  ->  data
```

```kotlin
contentResolver.query(uri, kolommen, selectie, argumenten, sortering)?.use { c ->
    while (c.moveToNext()) { val naam = c.getString(0) }
}
```

Eigen provider: erf van `ContentProvider`, implementeer `onCreate`, `query`, `insert`, `update`, `delete`, `getType`; `UriMatcher` onderscheidt URI's; registreer met `<provider android:authorities="..." android:exported="true">`.

## Kotlin

Generics: `class Doos<T>(val inhoud: T)`, `fun <T> eerste(l: List<T>): T = l[0]`.

Niet te kennen: 8.5.2 en 8.5.3 (delegatie, lazy).
