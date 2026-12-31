# Hoofdstuk 5: Fragment

## Wat

Herbruikbaar UI-blok met eigen layout en lifecycle binnen een activity. Nuttig voor tablets.

- Statisch: `FragmentContainerView` met `android:name`.
- Dynamisch: `supportFragmentManager.beginTransaction().replace(R.id.container, X()).addToBackStack(null).commit()`.

## Lifecycle

```mermaid
flowchart TB
    A[onAttach]:::let --> B[onCreate]:::app --> C[onCreateView]:::let --> D[onViewCreated]:::let --> E[onStart, onResume]:::ok
    E --> F[onPause, onStop]:::app --> G[onDestroyView]:::let --> H[onDestroy]:::fout --> I[onDetach]:::let
    G -.->|terug uit de back stack| C
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

`onAttach`, `onCreate`, `onCreateView`, `onViewCreated`, `onStart`, `onResume`, `onPause`, `onStop`, `onDestroyView`, `onDestroy`, `onDetach`.

`onActivityCreated` is deprecated: gebruik `onViewCreated`.

## Layout per schermgrootte

`res/layout/` en `res/layout-sw600dp/` (kleinste breedte vanaf 600 dp).

## Extension en operator

```kotlin
fun String.aantalLetters() = count { it.isLetter() }

data class Geld(val euro: Int) {
    operator fun plus(ander: Geld) = Geld(euro + ander.euro)
}
```

| Operator | Functie |
|---|---|
| `a + b` | `plus` |
| `a - b` | `minus` |
| `a * b` | `times` |
| `a[i]` | `get` |
| `a in b` | `b.contains(a)` |
