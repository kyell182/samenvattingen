# Hoofdstuk 9: Identity providers en Authentik

Uitgebreide uitleg staat in [les 9](../lessen/Les%209%20-%20Identity%20providers%20en%20Authentik.md).

## 1. Basis

**Authenticatie** is wie je bent, **autorisatie** wat je mag. Een **IdP** meldt centraal aan; met **SSO** hergebruik je die sessie. IdP-sessie en appsessie zijn verschillend.

## 2. Toegang en lifecycle

Groepen en **bindings** bepalen wie een app mag openen. Joiner, mover, leaver: bij vertrek ook sessies en tokens intrekken.

## 3. MFA

Twee verschillende soorten factoren. TOTP is eenvoudig maar te phishen; passkeys niet. Registreren is niet afdwingen.

## 4. Protocollen

| Protocol | Doel |
| --- | --- |
| LDAP | directory bevragen |
| SAML | browser-SSO met XML |
| OAuth 2.0 | toegang tot een API |
| OIDC | identiteit bovenop OAuth |

## 5. OIDC code flow

```mermaid
flowchart TD
    A[redirect naar IdP] --> B[login en MFA] --> C[code terug via de browser] --> D[app wisselt code voor tokens] --> E[eigen sessie]
```

De app controleert issuer, audience, handtekening, geldigheid, state en nonce. Redirect URI exact; client secret nooit in code of browser.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="oidc-login" />

## 6. Authentik

**Application**: welke app en wie mag erin. **Provider**: protocol en technische instellingen.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="authentik-toegang" />

## Test jezelf

<details><summary>1. Waarom ontvangt een applicatie bij SSO je wachtwoord niet?</summary>Alleen de identity provider controleert het; de app krijgt een ondertekend resultaat.</details>
<details><summary>2. Waarom is OAuth 2.0 op zich geen login?</summary>Het geeft toegang tot een API en zegt niet betrouwbaar wie de gebruiker is.</details>
<details><summary>3. Wat is het verschil tussen een JWT decoderen en valideren?</summary>Decoderen maakt leesbaar; valideren controleert of je het mag vertrouwen.</details>
<details><summary>4. Waarom gaat de code via de browser en het token niet?</summary>De code is kort en eenmalig; de tokens blijven tussen de servers.</details>
<details><summary>5. Wat moet er gebeuren bij een leaver behalve het account uitschakelen?</summary>Sessies, tokens en app-wachtwoorden intrekken en eigenaarschap overdragen.</details>
