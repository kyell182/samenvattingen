# Les 9: Multimedia en notificaties

Voor snel herhalen is er de [samenvatting van hoofdstuk 9](../samenvattingen/Hoofdstuk%209%20-%20Multimedia%20en%20notificaties%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Notificaties

```kotlin
val manager = getSystemService(NotificationManager::class.java)
manager.createNotificationChannel(
    NotificationChannel("meldingen", "Meldingen", NotificationManager.IMPORTANCE_DEFAULT))

val melding = NotificationCompat.Builder(this, "meldingen")
    .setSmallIcon(R.drawable.ic_launcher_foreground)
    .setContentTitle("Klaar")
    .setContentText("Je download is binnen")
    .setContentIntent(pendingIntent)
    .setAutoCancel(true)
    .build()
manager.notify(1, melding)
```

## Waarom een PendingIntent?

Wanneer de gebruiker op de melding tikt, draait je app misschien niet meer. Het systeem moet de opdracht dus **bewaren en zelf uitvoeren**.

![PendingIntent](./assets/pendingintent.svg)

`FLAG_IMMUTABLE` zorgt dat de ontvanger je intent niet kan aanpassen.

## Camera, album, media

De camera-app kan niet in jouw privemap schrijven. Met een `FileProvider` geef je ze tijdelijk toegang tot een bestand via een `content://`-URI.

## Test jezelf

<details>
<summary>Wat is sinds Android 8 verplicht voor een melding?</summary>

- [x] Een notification channel
- [ ] Een Service
- [ ] Een ContentProvider

Anders verschijnt ze niet.

</details>

<details>
<summary>Wanneer wordt een PendingIntent uitgevoerd?</summary>

- [x] Later, bij een gebeurtenis
- [ ] Meteen bij het aanmaken
- [ ] Nooit op de main thread

Bijvoorbeeld bij een tik op de melding.

</details>
