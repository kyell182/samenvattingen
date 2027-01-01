# Hoofdstuk 7: VPN security en NAT traversal

Uitgebreide uitleg staat in [les 7](../lessen/Les%207%20-%20VPN%20security%20en%20NAT%20traversal.md).

## 1. Vier eigenschappen

| Eigenschap | Vraag |
| --- | --- |
| encryptie | kan iemand meelezen? |
| integriteit | kan iemand ongemerkt wijzigen? |
| authenticatie | is dit de juiste peer? |
| autorisatie | mag die peer dit? |

## 2. WireGuard

UDP, sleutelparen, **cryptokey routing** (adressen horen bij een publieke sleutel) en regelmatig nieuwe sessiesleutels. De control plane regelt, de data plane vervoert.

## 3. NAT en firewall

NAT vertaalt, de firewall beslist. Een mapping ontstaat door uitgaand verkeer en vervalt; keepalives houden ze open.

## 4. NAT traversal

```mermaid
flowchart TD
    A[STUN: je publieke adres leren] --> B[adressen uitwisselen] --> C[hole punching] --> D{Gelukt?}
    D -->|ja| E[direct]
    D -->|nee| F[peer relay of DERP]
```

Lastig: hard NAT, CGNAT, geblokkeerd UDP. `tailscale ping`, `status` en `netcheck` tonen het pad.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="nat-traversal" />

## 5. Zichtbaarheid

Onderweg zie je adressen, tijd en volume, niet de inhoud. De VPN-beheerder ziet toestellen, gebruikers en policy. Een VPN maakt niet anoniem.

## 6. Performance

Direct is sneller dan relay. Open poorten alleen voor vaste, beheerde toestellen, klein en gemeten. Let op de **MTU**.

## Test jezelf

<details><summary>1. Is een relayverbinding onveilig?</summary>Nee, de inhoud blijft versleuteld; ze is vooral trager en de relay ziet metadata.</details>
<details><summary>2. Waarom stuurt een VPN keepalives?</summary>Om de NAT- en firewallstate niet te laten vervallen.</details>
<details><summary>3. Waarom helpt port forwarding niet achter CGNAT?</summary>De NAT bij de provider blijft, en die kan je niet instellen.</details>
<details><summary>4. Kleine pings werken maar grote overdrachten hangen: wat is verdacht?</summary>De MTU, door de extra overhead van de tunnel.</details>
<details><summary>5. Wat zie je op de fysieke netwerkkaart bij een VPN?</summary>Versleutelde pakketten naar de peer of relay, niet de inhoud.</details>
