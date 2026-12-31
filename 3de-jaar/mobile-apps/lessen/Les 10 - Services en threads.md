# Les 10: Services en threads

Voor snel herhalen is er de [samenvatting van hoofdstuk 10](../samenvattingen/Hoofdstuk%2010%20-%20Services%20en%20threads%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Twee verschillende vragen

- **Service:** mag dit werk doorgaan als de gebruiker weg is?
- **Thread:** blokkeert dit werk het scherm?

Een service beantwoordt alleen de eerste. Haar code draait op de main thread.

Rekenvoorbeeld: een scherm van 60 Hz tekent elke 1000 / 60 = 16,7 ms. Blokkeer je de main thread 2 seconden, dan gaan 120 beelden verloren. Na ongeveer 5 seconden zonder reactie op invoer toont Android een ANR-dialoog.

## Terug naar de main thread

![Handler, MessageQueue en Looper](./assets/handler.svg)

## Een service

```kotlin
class DownloadService : Service() {
    override fun onBind(intent: Intent): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        thread {
            // zwaar werk
            stopSelf()
        }
        return super.onStartCommand(intent, flags, startId)
    }
}
```

Vergeet `<service android:name=".DownloadService" />` in het manifest niet.

Gebonden service: `onBind` geeft een `Binder` terug waarmee de activity rechtstreeks methodes van de service aanroept, via een `ServiceConnection`.

## Test jezelf

<details>
<summary>Op welke thread draait onStartCommand?</summary>

- [x] De main thread
- [ ] Een nieuwe worker thread
- [ ] Een eigen proces

Zwaar werk zet je zelf in een thread of coroutine.

</details>

<details>
<summary>Wie haalt berichten uit de MessageQueue?</summary>

- [x] Looper
- [ ] Handler
- [ ] Message

De Handler verstuurt en verwerkt ze.

</details>

<details>
<summary>Welke callback loopt bij elke startService?</summary>

- [x] onStartCommand
- [ ] onCreate
- [ ] onBind

onCreate enkel de eerste keer.

</details>
