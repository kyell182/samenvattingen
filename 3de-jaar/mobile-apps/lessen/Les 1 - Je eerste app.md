# Les 1: Je eerste app

Voor snel herhalen is er de [samenvatting van hoofdstuk 1](../samenvattingen/Hoofdstuk%201%20-%20Eerste%20app%20-%20samenvatting.md). De voorbeeldvragen van de docent staan bij [examenvragen met modelantwoord](../Examenvragen%20met%20modelantwoord.md).

## Welk probleem lost een app-platform op?

Er zijn twee grote besturingssystemen, Android en iOS. Wil een bedrijf beide bereiken, dan zijn er twee wegen. **Native** betekent twee apps in twee talen: beste prestaties, dubbel werk. **Hybride** betekent een web-app in een native schil: een codebase, maar een extra laag (de webview) tussen je code en het toestel, en dat voel je bij animaties.

Rekenvoorbeeld: kost een scherm native 3 dagen per platform, dan zijn 20 schermen 2 x 60 = 120 dagen. Hybride is dat ongeveer 60 dagen plus wat werk voor plugins.

## Van broncode tot toestel

![Van broncode naar APK](./assets/bouwen.svg)

Waarom die tussenstap met bytecode? Toestellen hebben verschillende processoren. Met DEX-bytecode volstaat een APK voor allemaal; ART op het toestel maakt er machinecode van.

## Drie SDK-versies

`minSdk` gaat over **wie de app kan installeren**, `targetSdk` over **welk gedrag Android toepast**, `compileSdk` over **wat jij mag schrijven**. Een lage `minSdk` bereikt meer toestellen maar vraagt meer versiecontroles in de code.

**AndroidX** lost een deel daarvan op: de bibliotheek zit in je app, niet in het besturingssysteem, en brengt nieuwe functies naar oude toestellen.

## Het manifest

Het systeem leest het manifest **voor** het ook maar een regel van je code uitvoert. Daarom moet het daar de componenten, permissies en het startpunt vinden.

## Test jezelf

<details>
<summary>Wat zit er in een APK om uit te voeren?</summary>

- [x] DEX-bytecode
- [ ] Kotlin-broncode
- [ ] Alleen machinecode

ART vertaalt de bytecode op het toestel.

</details>

<details>
<summary>Welke instelling bepaalt op welke oudste toestellen de app installeert?</summary>

- [x] minSdk
- [ ] targetSdk
- [ ] compileSdk

Oudere toestellen weigeren de installatie.

</details>

<details>
<summary>Een hybride app draait hoofdzakelijk in</summary>

- [x] een webview
- [ ] de Linux kernel
- [ ] een ContentProvider

Plugins geven toegang tot toestelfuncties.

</details>
