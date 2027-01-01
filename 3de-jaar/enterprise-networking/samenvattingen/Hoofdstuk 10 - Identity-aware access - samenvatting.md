# Hoofdstuk 10: Identity-aware access

Uitgebreide uitleg staat in [les 10](../lessen/Les%2010%20-%20Identity-aware%20access.md).

## 1. Drie vragen

Kan je het bereiken, wie ben je, mag je deze app openen. Een IP-adres is geen identiteit.

## 2. Onderdelen

| Onderdeel | Rol |
| --- | --- |
| Traefik | proxyt het verzoek |
| proxy provider | configuratie van de controle |
| outpost | voert de controle uit |
| application | de app met haar bindings |

## 3. Forward auth

```mermaid
flowchart TD
    A[verzoek] --> B[Traefik vraagt de outpost] --> C{Oordeel}
    C -->|geen sessie| D[login]
    C -->|deny| E[stop]
    C -->|allow| F[backend met identity-headers]
```

Het pad `/outpost.goauthentik.io/` krijgt een eigen route, met voorrang en zonder forward auth.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="forward-auth" />

## 4. Beleid

Single-application als doelgroep of MFA per app verschilt; domain-level als alles hetzelfde beleid heeft. **Step-up MFA** zit in de authorization flow.

## 5. Vertrouwen en storingen

Headers zijn alleen betrouwbaar als de backend niet rechtstreeks bereikbaar is. Zonder beslissing gaat een beschermde app dicht (**fail-closed**). Test allow, deny, valse header, directe poort en uitval.

## 6. VPN of niet

Identity-aware access dient voor webapps; een VPN geeft een netwerkpad voor onder meer SSH en RDP. Ze vullen elkaar aan.

## Test jezelf

<details><summary>1. Wat is het verschil tussen de proxy provider en de outpost?</summary>De provider is opgeslagen configuratie; de outpost is het proces dat ze uitvoert.</details>
<details><summary>2. Wat veroorzaakt forward auth op het outpostpad?</summary>Een redirectloop, want aanmelden vereist dan al een aanmelding.</details>
<details><summary>3. Waarom test je zowel een valse header als de directe backendpoort?</summary>De eerste test de proxy, de tweede of er een omweg rond de proxy bestaat.</details>
<details><summary>4. Wanneer volstaat domain-level forward auth niet?</summary>Als apps een andere doelgroep of MFA-eis hebben.</details>
<details><summary>5. Waarom kiest men fail-closed?</summary>Fail-open zou de toegangscontrole uitschakelen net wanneer de authenticatiedienst faalt.</details>
