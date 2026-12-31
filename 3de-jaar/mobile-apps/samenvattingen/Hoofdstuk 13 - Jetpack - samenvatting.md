# Hoofdstuk 13: Jetpack

## Jetpack

Bibliotheken en richtlijnen van Google, grotendeels AndroidX, backward compatible.

## MVVM

```mermaid
flowchart LR
    V[View]:::app -->|actie| VM[ViewModel]:::let -->|vraagt| M[Model]:::ok
    M -->|data| VM
    VM -.->|LiveData, geobserveerd| V
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111
    classDef ok fill:#dcfce7,stroke:#16a34a,color:#111
    classDef let fill:#ffedd5,stroke:#ea580c,color:#111
    classDef fout fill:#fee2e2,stroke:#dc2626,color:#111
```

## Componenten

| Onderdeel | Kern |
|---|---|
| ViewModel | overleeft draaien; `onCleared` als de activity echt weg is; geen Activity-referentie |
| Lifecycles | eigen klasse volgt de lifecycle (`DefaultLifecycleObserver`) |
| LiveData | observeerbaar en lifecycle-bewust; `map`, `switchMap` |
| Room | Entity, DAO, Database; ORM boven SQLite; `Migration` bij nieuwe versie |
| WorkManager | gegarandeerd uitgesteld werk, met voorwaarden |
| Compose | declaratieve UI in Kotlin; toestand verandert, UI wordt opnieuw opgebouwd |
