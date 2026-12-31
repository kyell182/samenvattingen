# Hoofdstuk 6: Broadcasts

## Broadcasts

Berichten (Intent met actie) van systeem of apps; ontvangen met `BroadcastReceiver.onReceive`.

| | Normaal | Geordend |
|---|---|---|
| Verzending | `sendBroadcast` | `sendOrderedBroadcast` |
| Aflevering | tegelijk, asynchroon | na elkaar volgens prioriteit |
| Tegenhouden | nee | `abortBroadcast()` |

| | Dynamisch | Statisch |
|---|---|---|
| Registreren | `registerReceiver` in code | `<receiver>` in manifest |
| Actief | zolang de app draait | ook zonder draaiende app |
| Beperking | zelf `unregisterReceiver` | geen impliciete broadcasts sinds Android 8 (uitz. `BOOT_COMPLETED`) |

`onReceive` draait op de main thread: kort houden, geen threads starten.

Eigen broadcast: `sendBroadcast(Intent("com.example.MIJN_ACTIE").setPackage(packageName))`.

## Force logout (best practice)

Alle activities bijhouden in een lijst, een `BaseActivity` registreert in `onResume` een receiver en meldt ze af in `onPause`; bij de broadcast: dialoog, alles `finish()`, loginscherm starten.

## Higher-order functions

```kotlin
fun bereken(a: Int, b: Int, op: (Int, Int) -> Int) = op(a, b)
bereken(1, 2, ::plus)
bereken(1, 2) { x, y -> x + y }
```

`inline`: code van de lambda wordt op de plaats van aanroep ingevoegd.

Niet te kennen: 6.5.3 (noinline, crossinline) en 6.6 (Git).
