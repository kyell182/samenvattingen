# Hoofdstuk 5: VPN-concepten

Uitgebreide uitleg staat in [les 5](../lessen/Les%205%20-%20VPN-concepten.md).

## 1. Wat doet een VPN?

Een versleutelde, geauthenticeerde tunnel over een netwerk dat je niet vertrouwt. Het originele pakket zit in een nieuw pakket (inkapseling).

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="vpn-pakket" />

## 2. Soorten

| Soort | Verbindt |
| --- | --- |
| site-to-site | twee netwerken, via gateways |
| remote access | een toestel met een netwerk |
| mesh (Tailscale) | toestellen onderling, met WireGuard |

## 3. Split en full tunnel

| | Split | Full |
| --- | --- | --- |
| door de tunnel | alleen interne netwerken | alles |
| belasting | laag | hoog |
| centraal filteren | alleen intern | ook internet |

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="split-full-tunnel" />

## 4. Tailscale

| Begrip | Betekenis |
| --- | --- |
| tailnet | jouw privenetwerk van toestellen |
| control plane | verdeelt sleutels en regels |
| subnet router | maakt een netwerk zonder clients bereikbaar |
| exit node | uitgang naar het internet |
| MagicDNS | toestellen bij naam |

Toestellen krijgen een adres uit `100.64.0.0/10`.

## 5. Troubleshooting

Volg de keten: aangemeld, route, DNS, policy, firewall, dienst.

## Test jezelf

<details><summary>1. Verbergt een VPN je pakketten volledig voor het netwerk ertussen?</summary>De inhoud wel, maar adressen van de tunnel, tijdstippen en volume blijven zichtbaar.</details>
<details><summary>2. Wanneer kies je site-to-site in plaats van remote access?</summary>Als twee vaste netwerken elkaar blijvend moeten bereiken, zonder client op elk toestel.</details>
<details><summary>3. Wat is het verschil tussen een subnet router en een exit node?</summary>De subnet router ontsluit privenetwerken, de exit node stuurt internetverkeer.</details>
<details><summary>4. Waarom kies je split tunnel voor een thuiswerker met veel videovergaderingen?</summary>Het internetverkeer loopt dan rechtstreeks en belast de VPN niet.</details>
<details><summary>5. Wat doe je eerst als een naam niet werkt over de VPN?</summary>Test het IP-adres; werkt dat, dan zit het probleem bij DNS.</details>
