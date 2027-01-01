# Hoofdstuk 6: VPN policy en routed access

Uitgebreide uitleg staat in [les 6](../lessen/Les%206%20-%20VPN%20policy%20en%20routed%20access.md).

## 1. Route is geen recht

Een route zegt waarheen, een policy of het mag. **ZTNA**: toegang per identiteit, dienst en poort.

## 2. Tailnet policy

| Sectie | Dient voor |
| --- | --- |
| `groups` | gebruikers bundelen |
| `hosts` | namen voor IP-adressen |
| `tagOwners` | wie welke tag mag geven |
| `acls`, `grants` | netwerktoegang |
| `ssh` | Tailscale SSH |
| `tests` | verwachte allows en denies |

Deny by default geldt pas met een expliciete policy. Toelatingen tellen op; `*:*` maakt smalle regels waardeloos.

**Probeer zelf.** Op de site kan je dit hieronder stap voor stap volgen en daarna zelf naspelen.

<SpelerSimulatie naam="tailnet-policy" />

## 3. Identiteiten

Laptops horen bij een **gebruiker**, servers krijgen een **tag**. Een **auth key** (one-off, reusable, ephemeral, pre-approved, tagged) is een geheim; verlopen verwijdert geen toestel.

## 4. Tailscale SSH

Drie voorwaarden: aanzetten op de server, netwerkregel op TCP 22, en een SSH-regel met toegelaten lokale gebruikers.

## 5. Subnet router

IP forwarding, route adverteren, goedkeuren, door de client accepteren, policy en firewall. Met SNAT ziet het doel de router als bron; zonder SNAT is een terugroute nodig.

## 6. Testen

```mermaid
flowchart TD
    A[tailscale status en ping] --> B[dienst op IP] --> C[DNS] --> D[dienst op naam] --> E[negatieve test]
```

## Test jezelf

<details><summary>1. Waarom geef je een server een tag in plaats van een eigenaar?</summary>De toegang hangt dan aan de rol en blijft bestaan als een medewerker vertrekt.</details>
<details><summary>2. Waarom is tagOwners veiligheidsgevoelig?</summary>Wie een tag mag geven, deelt indirect de rechten van die tag uit.</details>
<details><summary>3. Een smalle regel staat naast een *:* regel: wat geldt?</summary>Alles is toegelaten, want toelatingen tellen op.</details>
<details><summary>4. Welke problemen vindt een policytest niet?</summary>Dat de dienst draait, de route bestaat of het certificaat klopt.</details>
<details><summary>5. Een route is goedgekeurd maar een Linux-client bereikt niets: wat controleer je?</summary>Of de client routes accepteert, en daarna policy en firewall.</details>
