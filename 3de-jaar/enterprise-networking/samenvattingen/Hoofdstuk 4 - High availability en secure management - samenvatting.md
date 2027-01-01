# Hoofdstuk 4: High availability en secure management

Uitgebreide uitleg staat in [les 4](../lessen/Les%204%20-%20High%20availability%20en%20secure%20management.md).

## 1. Beschikbaarheid

| Begrip | Betekenis |
| --- | --- |
| SPOF | een onderdeel waarvan de uitval alles stillegt |
| failover | een ander onderdeel neemt over |
| RTO | hoe lang herstel mag duren |
| RPO | hoeveel data je mag verliezen, gemeten in tijd |

99,9 % is ongeveer 8 uur 46 minuten uitval per jaar. Redundantie zonder test is een veronderstelling.

## 2. Failovertest

Noteer op voorhand ingreep, verwacht gevolg, meetpunten en stopmoment. Meet de onderbreking en herstel daarna.

## 3. Veilig beheer

```mermaid
flowchart TD
    A[Beheerder] --> B[Jump server met MFA] --> C[SSH naar toestel]
    C --> D[AAA: wie mag wat]
    C --> E[Syslog en NTP: wat gebeurde wanneer]
```

- SSH in plaats van Telnet, beperkt met een ACL op de vty-lijnen.
- **AAA**: authentication, authorization, accounting (TACACS+ of RADIUS), met een lokaal noodaccount.
- **NTP** zorgt dat logs in de juiste volgorde te lezen zijn.
- **Out-of-band** of console als het netwerk zelf stuk is.

## 4. Back-ups en wijzigingen

Bewaar configuraties buiten het toestel, test het terugzetten, en voorzie bij elke wijziging een rollback.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="rto-rpo" />

## Test jezelf

<details><summary>1. Wat is het verschil tussen RTO en RPO?</summary>RTO gaat over hoe lang de dienst weg mag zijn, RPO over hoeveel gegevens verloren mogen gaan.</details>
<details><summary>2. Waarom is een back-up die nooit teruggezet werd onbetrouwbaar?</summary>Je weet niet of ze volledig en bruikbaar is.</details>
<details><summary>3. Waarom is NTP belangrijk bij een incident?</summary>Alleen met gelijke klokken kan je logs van verschillende toestellen op volgorde leggen.</details>
<details><summary>4. Waarom hou je een lokaal account naast TACACS+?</summary>Als de AAA-server onbereikbaar is, kan je anders niet meer aanmelden.</details>
<details><summary>5. Wat is het voordeel van een jump server?</summary>Een enkel bewaakt toegangspunt voor beheer, met MFA en logging.</details>
