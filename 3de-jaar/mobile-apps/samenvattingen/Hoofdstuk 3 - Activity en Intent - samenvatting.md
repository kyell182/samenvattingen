# Hoofdstuk 3: Activity en Intent

## Activity

Een scherm waarmee de gebruiker werkt. Erft van `AppCompatActivity`, staat in het manifest; de startactivity heeft `MAIN` en `LAUNCHER`.

View binding: `buildFeatures { viewBinding = true }`, dan `binding = ActivityMainBinding.inflate(layoutInflater)` en `setContentView(binding.root)`.

## Intent

| | Expliciet | Impliciet |
|---|---|---|
| Je noemt | de klasse | een actie (en data, categorie) |
| Voorbeeld | `Intent(this, B::class.java)` | `Intent(Intent.ACTION_VIEW, Uri.parse("https://vives.be"))` |
| Wie kiest | jij | het systeem, via intent filters |

Data heen: `putExtra` en `getStringExtra`. Terug: `registerForActivityResult`, in B `setResult` en `finish`.

## Back stack en toestanden

```mermaid
flowchart TB
    S((start)) --> C[onCreate]:::app --> ST[onStart]:::app --> R[onResume]:::app --> RUN([Running]):::ok
    RUN -->|iets komt ervoor| P[onPause]:::let
    P -->|terug vooraan| R
    P -->|onzichtbaar| SP[onStop]:::let
    SP -->|terug| RS[onRestart]:::app --> ST
    SP -->|finish of draaien| D[onDestroy]:::fout
    SP -.->|proces gestopt, later terug| C
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

- Back stack: LIFO-stapel van activities in een task.
- Running (bovenaan), paused (deels zichtbaar), stopped (onzichtbaar), destroyed.
- `onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroy`, plus `onRestart`.
- Draaien: vernietigen en opnieuw maken. Bewaren met `onSaveInstanceState(Bundle)` of ViewModel.

## Launch modes

`standard` (altijd nieuw), `singleTop` (hergebruik als bovenaan), `singleTask` (hergebruik en wis erboven), `singleInstance` (eigen task).

## Standaardfuncties en companion object

`with(obj) { }` en `obj.run { }` geven de laatste regel terug; `obj.apply { }` geeft het object terug.

```kotlin
class B : AppCompatActivity() {
    companion object {                       // "statisch" in Kotlin
        fun start(context: Context, naam: String) {
            context.startActivity(Intent(context, B::class.java).putExtra("naam", naam))
        }
    }
}
```
