# Hoofdstuk 1: Enterprise baseline en design

Uitgebreide uitleg staat in [les 1](../lessen/Les%201%20-%20Enterprise%20baseline%20en%20design.md).

## 1. Van wens naar ontwerp

Vaststelling, risico, eis, ontwerpkeuze, test, advies. Een eis die je niet kan testen, is geen eis.

| Begrip | Betekenis |
| --- | --- |
| baseline | hoe het netwerk **nu** echt werkt, met bewijs |
| functionele eis | wat moet kunnen |
| niet-functionele eis | hoe goed: veiligheid, beschikbaarheid, beheer |

## 2. Lagen en zones

| Laag | Taak |
| --- | --- |
| access | toestellen aansluiten, VLAN's |
| distribution | routing tussen VLAN's, regels |
| core | snel doorsturen |

In kleine netwerken vallen distribution en core samen (collapsed core). Elke **zone** (Staff, IT, Servers, Guests, Management) krijgt een eigen VLAN en subnet. Een VLAN scheidt op laag 2; zodra er gerouteerd wordt heb je een **ACL of firewall** nodig.

## 3. Adresplan

`/24` = 256 adressen, 254 bruikbaar. Zet het VLAN-nummer in het derde octet (VLAN 50 is 172.16.50.0/24) en reserveer ruimte voor groei.

## 4. Verkeer beperken

```mermaid
flowchart TD
    A[Toegangsmatrix] --> B[ACL dicht bij de bron] --> C[Positieve en negatieve test]
```

- Een ACL wordt van boven naar onder gelezen, de eerste match telt.
- Onderaan staat een onzichtbare `deny any`.
- Ze moet op de juiste interface en richting **toegepast** zijn.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<SpelerSimulatie naam="gastennetwerk-test" />

## 5. Testen en documenteren

Test wat moet lukken **en** wat moet mislukken. Leg per test verwachting, resultaat en bewijs vast. Documenteer topologie, adresplan, matrix en open risico's.

## Test jezelf

<details><summary>1. Waarom start je met een baseline?</summary>Zonder kennis van de huidige toestand kan je niet aantonen dat een wijziging iets verbetert.</details>
<details><summary>2. Wat is het verschil tussen een VLAN en een beveiliging?</summary>Een VLAN scheidt op laag 2; zonder ACL of firewall kan gerouteerd verkeer er toch bij.</details>
<details><summary>3. Waar plaats je bij voorkeur een extended ACL voor gasten?</summary>Zo dicht mogelijk bij de bron, inkomend op de gastinterface.</details>
<details><summary>4. Hoeveel bruikbare hosts heeft een /26?</summary>64 adressen min netwerk en broadcast: 62.</details>
<details><summary>5. Waarom is een geslaagde ping geen volledig testplan?</summary>Ze bewijst niet dat ongewenst verkeer geblokkeerd wordt of dat de dienst zelf werkt.</details>
