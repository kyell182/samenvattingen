# Hoofdstuk 3: Security architecture

Uitgebreide uitleg staat in [les 3](../lessen/Les%203%20-%20Security%20architecture.md).

## 1. Uitgangspunten

| Principe | Betekenis |
| --- | --- |
| CIA | vertrouwelijkheid, integriteit, beschikbaarheid |
| least privilege | alleen wat nodig is |
| defense in depth | meerdere lagen, geen enkele is perfect |
| zero trust | vertrouw niets op basis van de plaats alleen |
| fail-closed | bij twijfel of storing geen toegang |

## 2. Zones en DMZ

Groepeer systemen met hetzelfde vertrouwen. Wat van internet bereikbaar is, staat in de **DMZ**; van daaruit mag alleen het strikt nodige naar binnen.

```mermaid
flowchart TD
    A[Internet] -->|443| B[DMZ: webserver] -->|alleen databasepoort| C[Intern]
```

## 3. Firewalls

| Type | Kijkt naar |
| --- | --- |
| stateless (ACL) | elk pakket apart |
| stateful | de sessie: antwoorden mogen terug |
| next-generation | ook toepassing en gebruiker |

Regels: specifiek voor algemeen, standaard weigeren, elke regel met reden en eigenaar.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="firewall-regels" />

## 4. Laag 2 en eindtoestellen

Port security, DHCP snooping, Dynamic ARP Inspection, 802.1X en ongebruikte poorten uit.

## 5. Beheerzone

Beheer komt alleen uit een aparte zone, via een beveiligd protocol, met eigen accounts en logging.

## Test jezelf

<details><summary>1. Waarom is een DMZ nodig voor een publieke webserver?</summary>Wordt hij gehackt, dan staat de aanvaller niet meteen in het interne netwerk.</details>
<details><summary>2. Wat doet een stateful firewall met een antwoordpakket?</summary>Het past bij een bekende sessie en mag terug zonder eigen regel.</details>
<details><summary>3. Waarom staat een brede permit nooit bovenaan?</summary>De eerste match telt, dus alle regels eronder komen niet meer aan bod.</details>
<details><summary>4. Wat bedoelt men met defense in depth?</summary>Meerdere onafhankelijke maatregelen, zodat een fout niet alles opent.</details>
<details><summary>5. Welke laag 2-maatregel stopt een valse DHCP-server?</summary>DHCP snooping.</details>
