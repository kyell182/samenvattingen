# Les 8: ContentProvider en permissies

Voor snel herhalen is er de [samenvatting van hoofdstuk 8](../samenvattingen/Hoofdstuk%208%20-%20ContentProvider%20en%20permissies%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Waarom niet gewoon elkaars bestanden lezen?

Elke app draait als een aparte Linux-gebruiker in een sandbox. Dat beschermt je data. Delen gebeurt daarom door een **loket**: de ContentProvider.

![Data delen via ContentProvider](./assets/contentprovider.svg)

Een URI ontleed: `content://be.vives.boeken.provider/boek/3` is schema, **authority** (welke app), pad (welke tabel) en id (welke rij).

## Permissies

Toestemmingen die weinig kwaad kunnen, krijg je bij installatie. Gevaarlijke vraagt de app **op het moment dat ze nodig zijn**, zodat de gebruiker begrijpt waarvoor. De gebruiker kan ze later intrekken, dus controleer elke keer opnieuw.

## Contacten lezen

```kotlin
val uri = ContactsContract.CommonDataKinds.Phone.CONTENT_URI
contentResolver.query(uri, null, null, null, null)?.use { cursor ->
    val kolom = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
    while (cursor.moveToNext()) namen.add(cursor.getString(kolom))
}
```

## Test jezelf

<details>
<summary>Welke permissie vraag je runtime?</summary>

- [x] READ_CONTACTS
- [ ] INTERNET
- [ ] RECEIVE_BOOT_COMPLETED

Contacten zijn privegegevens.

</details>

<details>
<summary>Wie gebruikt de ContentResolver?</summary>

- [x] De app die data opvraagt
- [ ] De app die data aanbiedt
- [ ] Het manifest

De aanbieder implementeert de provider.

</details>
