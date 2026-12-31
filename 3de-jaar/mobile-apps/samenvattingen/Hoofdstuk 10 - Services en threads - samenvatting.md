# Hoofdstuk 10: Services en threads

## Service

Component voor lang werk zonder UI. Draait **standaard op de main thread** en in het proces van de app.

| | Gestart | Gebonden |
|---|---|---|
| Aanroep | `startService` | `bindService` |
| Callbacks | `onCreate`, `onStartCommand`, `onDestroy` | `onCreate`, `onBind`, `onUnbind`, `onDestroy` |
| Stopt | `stopService`, `stopSelf` | laatste `unbindService` |

- **Foreground service:** met zichtbare notificatie (`startForeground`), wordt niet zomaar gestopt.
- **IntentService:** eigen worker thread, stopt zichzelf (verouderd; nu WorkManager of coroutines).

## Threads

```mermaid
sequenceDiagram
    participant W as Worker thread
    participant Q as MessageQueue
    participant L as Looper
    participant H as Handler
    W->>Q: sendMessage
    L->>Q: haalt het volgende bericht
    L->>H: handleMessage op de main thread
    H->>H: UI aanpassen
```

Alleen de main thread past de UI aan. Lang werk daar geeft ANR.

`thread { }` start een worker. Terug naar de UI: **Handler, Message, MessageQueue, Looper**, of `runOnUiThread { }`. `AsyncTask` (`onPreExecute`, `doInBackground`, `onProgressUpdate`, `onPostExecute`) is verouderd.

Niet te kennen: 10.6 (generics gevorderd).
