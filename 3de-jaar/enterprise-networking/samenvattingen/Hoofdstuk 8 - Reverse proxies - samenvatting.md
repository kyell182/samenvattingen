# Hoofdstuk 8: Reverse proxies

Uitgebreide uitleg staat in [les 8](../lessen/Les%208%20-%20Reverse%20proxies.md).

## 1. Rol

Een **reverse proxy** werkt namens applicaties: een ingang, centraal TLS en logging. Een forward proxy werkt namens clients.

## 2. Requestpad

```mermaid
flowchart TD
    A[DNS wijst naar de proxy] --> B[entrypoint] --> C[router matcht Host of pad] --> D[middleware] --> E[service] --> F[backend]
```

**Host-based** routing is meestal eenvoudiger dan **path-based**, omdat de app dan geen subpad moet kennen.

**Probeer zelf.** Op de site volg je dit hieronder stap voor stap, en speel je het daarna zelf na.

<SpelerSimulatie naam="reverse-proxy" />

## 3. Traefik

| Configuratie | Bevat |
| --- | --- |
| static | entrypoints, providers, logging |
| dynamic | routers, services, middleware |

## 4. TLS

| Model | Kenmerk |
| --- | --- |
| termination | proxy ontsleutelt, intern mogelijk HTTP |
| re-encryption | opnieuw TLS naar de backend |
| passthrough | proxy ziet de inhoud niet |

## 5. Afschermen

Proxy in de DMZ, alleen nodige backendpoorten, backends zonder eigen publieke poort. `X-Forwarded-*` alleen vertrouwen van de eigen proxy.

## 6. Statuscodes

404 geen route, 403 geweigerd, 429 limiet, 502 fout naar de backend, 503 geen backend, 504 te traag.

## Test jezelf

<details><summary>1. Wat bepaalt welke applicatie gekozen wordt bij host-based routing?</summary>De Host-header in het verzoek.</details>
<details><summary>2. Waarom geef je een backend geen eigen gepubliceerde poort?</summary>Anders is de proxy te omzeilen, met haar logging en beveiliging.</details>
<details><summary>3. Wat is het nadeel van TLS termination met HTTP erachter?</summary>Het verkeer tussen proxy en backend is niet versleuteld.</details>
<details><summary>4. Je krijgt 502 op een enkele app: waar zoek je?</summary>Bij naam, poort en protocol van die backend.</details>
<details><summary>5. Waarom is de proxy zelf een risico voor de beschikbaarheid?</summary>Valt ze uit, dan zijn alle apps erachter onbereikbaar; voorzie redundantie.</details>
