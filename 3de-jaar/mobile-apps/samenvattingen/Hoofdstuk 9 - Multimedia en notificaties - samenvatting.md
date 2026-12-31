# Hoofdstuk 9: Multimedia en notificaties

## Notificaties

1. Kanaal (vanaf Android 8): `NotificationChannel(id, naam, belang)`.
2. Bouwen: `NotificationCompat.Builder(this, id)` met `setContentTitle`, `setContentText`, `setSmallIcon`.
3. Tonen: `manager.notify(nummer, notificatie)`.
4. Klikactie: `setContentIntent(pendingIntent)`, `setAutoCancel(true)`.

Vanaf Android 13 runtime permissie `POST_NOTIFICATIONS`.

**PendingIntent:** Intent die later, door een ander, namens jouw app uitgevoerd wordt. `getActivity`, `getService`, `getBroadcast`.

## Camera en album

- Foto: bestand maken, `FileProvider.getUriForFile`, `ActivityResultContracts.TakePicture()`.
- Album: `ActivityResultContracts.PickVisualMedia()` of `GetContent()`.

## Audio en video

`MediaPlayer`: `setDataSource`, `prepare`, `start`, `pause`, `reset`, `release`. `VideoView`: `setVideoURI`, `start`.

Niet te kennen: 9.5 (infix) en 9.6 (Git).
