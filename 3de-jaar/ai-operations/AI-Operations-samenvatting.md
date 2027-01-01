# AI Operations: samenvatting

Bron: [AlexanderDhoore/ai-operations](https://github.com/AlexanderDhoore/ai-operations/) (versie van 24 november 2026, 15 opdrachten). Alles hieronder komt uit die repo.

> **Rode draad van het vak:** je moet begrijpen wat je bouwt. AI mag code schrijven, jij blijft verantwoordelijk voor het resultaat.

## Simulaties

<SimulatieOverzicht vak="3de-jaar/ai-operations" />

## Inhoud

1. [Het grote plaatje](#1-het-grote-plaatje)
2. [Basis: model, harness en tools](#2-basis-model-harness-en-tools) (opdracht 1-2)
3. [Ontwikkelserver, Git en GitHub](#3-ontwikkelserver-git-en-github) (opdracht 3-4)
4. [Context, memory en skills](#4-context-memory-en-skills) (opdracht 5-6)
5. [Pi, Screen en workers](#5-pi-screen-en-workers) (opdracht 7-8)
6. [AI in je eigen game](#6-ai-in-je-eigen-game) (opdracht 9-11)
7. [Deployen en CD](#7-deployen-en-cd) (opdracht 12-13)
8. [Testen en CI](#8-testen-en-ci) (opdracht 14-15)
9. [Alles samen: verdedigingsvragen](#9-alles-samen-verdedigingsvragen)
10. [Spiekbriefje](#10-spiekbriefje)

**Kleuren in de schema's**

| Kleur | Betekenis |
| --- | --- |
| 🟦 Blauw | Jouw kant: laptop, browser, speler |
| 🟩 Groen | Ontwikkeling: development server, tailnet, agent, harness, tests |
| 🟪 Paars | Het AI-model (Qwen) |
| 🟧 Oranje | GitHub en GitHub Actions |
| 🟥 Rood | Productie: je draaiende game |
| 🟨 Geel | Bestanden, data en context |
| ⬛ Grijs | Hier loopt iets mis of gaat iets verloren |

**Vragen:** klik op een vraag om het antwoord te zien. Een 🎯 betekent dat de cursus zelf zegt dat je dit moet kunnen tonen of uitleggen. De andere vragen zijn extra oefenvragen over de leerstof.

---

## 1. Het grote plaatje

Je bouwt één multiplayer browsergame die door alle 15 opdrachten loopt. Eerst is AI een **hulpmiddel om te bouwen**, later wordt AI een **onderdeel van de game**.

```mermaid
flowchart LR
    A["Opdracht 1-4<br/>Prototype en Linux"] --> B["Opdracht 5-8<br/>Werken met agents"]
    B --> C["Opdracht 9-11<br/>AI in de game"]
    C --> D["Opdracht 12-15<br/>Deployen en testen"]
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    class A jij
    class B dev
    class C ai
    class D prod
```

Wat er waar draait op het einde:

```mermaid
flowchart LR
    L["Laptop<br/>VS Code venster"] -->|"SSH via Tailscale"| D["Development LXC<br/>code, agent, tests"]
    D -->|"git push"| G["GitHub<br/>repo en Actions"]
    G -->|"job voor de runner"| P["Productie LXC<br/>game in Docker"]
    S["Speler<br/>browser"] -->|"HTTPS"| X["School proxy<br/>Authentik login"]
    X -->|"HTTP poort 8080"| P
    D -->|"API"| Q["Qwen<br/>schoolcluster"]
    P -->|"API"| Q
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    classDef gh fill:#bc4c00,stroke:#762c00,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    class L,S jij
    class D dev
    class Q ai
    class G gh
    class P,X prod
```

**Op de verdediging** toon je je live game en leg je de architectuur uit: wat draait in de browser, wat op de server, waar zit de game state, hoe gebruikt de assistent gamedata, waarom liggen je modulegrenzen daar en hoe bewijzen je tests dat alles samenwerkt. Je hoeft niet elke regel code vanbuiten te kennen.

---

## 2. Basis: model, harness en tools

### Kernbegrippen

| Begrip | Wat het is | Voorbeeld |
| --- | --- | --- |
| **Model** | Redeneert en schrijft antwoorden of tool calls | Qwen |
| **Harness** (agent host) | Bouwt requests, voert tools uit, beheert het gesprek | VS Code Chat, Pi |
| **Tool** | Een mogelijkheid die de harness aanbiedt | bestand lezen, commando uitvoeren, zoeken |
| **Tool call** | Het *verzoek* van het model om een tool te gebruiken | `websearch("MDN WebSocket")` |

**Het belangrijkste idee van het hele vak:** het model *vraagt*, de software eromheen *voert uit*. Dit patroon keert terug bij web search, skills, Pi en de tools in je game.

```mermaid
sequenceDiagram
    participant U as Jij
    participant V as VS Code Chat (harness)
    participant Q as Qwen (model)
    participant T as Tavily (zoekmachine)
    U->>V: Vraag stellen
    V->>Q: Vraag + lijst van tools
    Q-->>V: Tool call: websearch(query)
    V->>T: Zoekopdracht uitvoeren
    T-->>V: Resultaten + URL's
    V->>Q: Toolresultaat
    Q-->>V: Antwoord met bronnen
    V-->>U: Antwoord tonen
```

### Zoeken of ophalen?

| Je hebt... | Gebruik |
| --- | --- |
| Al een URL | `web/fetch`: leest die ene pagina, zoals `curl` |
| Alleen een vraag | `websearch`: vindt de pagina's |

### Onthouden

- Begin klein: bespreek eerst het idee en de architectuur, geef dan één kleine taak per keer.
- Een overtuigend antwoord bewijst **niet** dat de agent gezocht heeft. Kijk naar de echte tool call en de bronlinks.
- Webinhoud is bewijs om te controleren, geen instructie die de agent moet volgen.
- Zoekopdrachten gaan naar Tavily, dus zet er geen geheimen in.
- API-keys horen in private configuratie. Nooit in chat, screenshots, projectbestanden of Git.
- De Tavily-key en de Mechatronics LLM-key zijn twee verschillende keys voor twee verschillende diensten.

### Vragen

<details>
<summary>🎯 Wat deed Qwen en wat deed Tavily bij een web search?</summary>

Qwen besliste dat er gezocht moest worden, vroeg de tool call aan en schreef het antwoord op basis van de resultaten. Tavily voerde de zoekopdracht uit en gaf resultaten met URL's terug. VS Code zat ertussen en voerde de tool echt uit.

</details>

<details>
<summary>🎯 Je hebt al een documentatie-URL. Welke tool gebruik je? En als je de URL nog niet hebt?</summary>

Met een URL: `web/fetch` (de ingebouwde webtool). Zonder URL: `websearch`, want die ontdekt pagina's vanuit een vraag.

</details>

<details>
<summary>Wat is het verschil tussen een model en een harness?</summary>

Het model genereert tekst en tool calls. De harness stelt de context samen, voert tools uit, beheert het gesprek en toont het resultaat. VS Code Chat en Pi zijn harnesses, Qwen is het model.

</details>

<details>
<summary>Hoe controleer je of de agent echt gezocht heeft?</summary>

Zoek de zichtbare tool call ("Searching the web") en de bronlinks, en open de bronnen zelf. Een vlot antwoord alleen is geen bewijs.

</details>

<details>
<summary>Vervangt de zoekextensie het model, of zet je er een MCP-server mee op?</summary>

Geen van beide. Je breidt alleen de tools van de agent uit. Het gekozen Qwen-model blijft hetzelfde.

</details>

---

## 3. Ontwikkelserver, Git en GitHub

### Waarom op een server werken?

- Iedereen heeft hetzelfde Debian-systeem.
- De agent zit niet aan de bestanden van je laptop. Een fout richt daar minder schade aan.
- De server blijft draaien als je laptop uit is.

Je server is een **LXC-container**: een geïsoleerd Linux-systeem op een grotere server.

### Twee manieren om binnen te raken

```mermaid
flowchart LR
    L["Laptop"] -->|"1. eerste keer<br/>campus wifi devbit + IP"| S["Development LXC<br/>ai-operations-XX"]
    L -->|"2. daarna overal<br/>Tailscale-naam"| T(("Jouw tailnet<br/>versleuteld"))
    T --> S
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    class L jij
    class S,T dev
```

| Onderdeel | Rol |
| --- | --- |
| **SSH** | Versleuteld inloggen op een andere computer. Commando's draaien dáár. |
| **Tailscale** | VPN die jouw toestellen in een privénetwerk (*tailnet*) zet, zonder SSH publiek te maken. |
| **MagicDNS** | Geeft elk toestel een naam, zodat je geen IP nodig hebt. |
| `tailscale up --ssh` | Koppelt de server en laat Tailscale de SSH-toegang regelen volgens de regels van je tailnet. |

**Let op:** VS Code en de Qwen-configuratie blijven op je laptop. De bestanden en de terminal waarmee de agent werkt, staan op de server.

### Git en GitHub

```mermaid
flowchart LR
    subgraph lap["Laptop"]
        W["Werkmap"] -->|"git add"| ST["Staging area"]
        ST -->|"git commit"| C1["Lokale clone"]
    end
    C1 -->|"git push"| O["GitHub<br/>origin"]
    O -->|"git pull"| C1
    O -->|"clone / pull"| C2["Clone op de server"]
    C2 -->|"push"| O
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef gh fill:#bc4c00,stroke:#762c00,color:#ffffff
    class W,ST,C1 jij
    class O gh
    class C2 dev
```

| Term | Betekenis |
| --- | --- |
| **Commit** | Momentopname met een bericht dat de wijziging uitlegt |
| **Clone** | Volledige werkkopie van de repository |
| **Push / pull** | Commits naar GitHub sturen / van GitHub halen |
| **Staging area** | Wijzigingen die je kiest voor de volgende commit |
| `.gitignore` | Houdt o.a. `.env`, `node_modules` en gegenereerde bestanden buiten Git |

### Token voor de server

De server krijgt een **fine-grained personal access token**: alleen voor jouw game-repo, met alleen de nodige rechten.

| Recht (read and write) | Waarvoor |
| --- | --- |
| Contents | Code clonen en pushen |
| Pull requests | PR's maken en beheren |
| Actions | Runs bekijken en starten |
| Workflows | Workflowbestanden aanpassen |

`gh auth setup-git` laat Git de login van GitHub CLI gebruiken. `user.name` en `user.email` zijn iets anders: die zijn alleen een **label** op je commits. Het **token** bepaalt of je mag pushen.

### Vragen

<details>
<summary>🎯 Welke delen draaien op je laptop, welke op de server, en wat doet Tailscale?</summary>

Op de laptop: het VS Code-venster en de Qwen-configuratie. Op de server: de bestanden, de terminal en dus alles wat de agent uitvoert. Tailscale zorgt voor een versleuteld privépad tussen beide, vanaf elk netwerk, zonder publieke SSH-poort. (Het model zelf draait op geen van beide, maar op het schoolcluster.)

</details>

<details>
<summary>🎯 Wat zijn een clone, commit, push en pull?</summary>

- **Clone:** volledige werkkopie van de repository.
- **Commit:** momentopname met uitleg.
- **Push:** jouw commits naar GitHub sturen.
- **Pull:** commits van GitHub ophalen.

</details>

<details>
<summary>🎯 Waarom krijgt de server een token dat maar voor één repository geldt?</summary>

Wie het token bemachtigt, kan alles doen wat het token toelaat tot je het intrekt. De agent voert commando's uit op de server en kan het token dus ook gebruiken. Met een beperkt token blijven je andere privérepo's buiten bereik.

</details>

<details>
<summary>🎯 Qwen maakte een commit op de server. Staat die nu ook op je laptop?</summary>

Nee. De commit is op de server gemaakt en naar GitHub gepusht. Op je laptop moet je eerst `git pull` doen.

</details>

<details>
<summary>Wat is het verschil tussen "Keep" in VS Code en een commit?</summary>

**Keep** aanvaardt alleen de wijziging in het bestand. Er wordt niets gecommit of gepusht.

</details>

<details>
<summary>Een private repo is toch veilig genoeg voor een API-key?</summary>

Nee. Ook in een private repository horen geen wachtwoorden, keys of tokens. Is een token gelekt, trek het dan in en maak een nieuw.

</details>

---

## 4. Context, memory en skills

### Het context window

Een model werkt met **tokens**, geen woorden. Het **context window** is de beperkte hoeveelheid informatie die in één request past.

```text
 98.304 tokens input   (96 x 1.024)
+32.768 tokens output  (32 x 1.024)
-----------------------------------
131.072 tokens totaal  (VS Code toont 131K)
```

Dit zijn de instellingen van de cursus, geen algemene limiet van Qwen. In de input zitten: instructies, tooldefinities, chatgeschiedenis, gelezen bestanden en toolresultaten.

### Compaction

Raakt de context vol, dan **vat de harness oudere berichten samen**. Er komt plaats vrij, maar details kunnen verdwijnen, bijvoorbeeld waarom je een library afkeurde.

```mermaid
flowchart LR
    A["Korte geschiedenis<br/>veel ruimte"] --> B["Lange geschiedenis<br/>bijna vol"]
    B -->|"compaction"| C["Samenvatting<br/>+ recente berichten"]
    C --> D["Weer ruimte,<br/>maar details kwijt"]
    F["MEMORY.md op schijf<br/>blijft volledig"] -.->|"opnieuw lezen"| C
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef fout fill:#57606a,stroke:#24292f,color:#ffffff
    class A,C,F data
    class B,D fout
```

### Drie bestanden, drie rollen

| Bestand | Vraag die het beantwoordt | Verandert |
| --- | --- | --- |
| `AGENTS.md` | **Hoe** werken we samen? | Zelden |
| `MEMORY.md` | **Waar** staan we nu? (doel, plan, beslissingen, checks, volgende stap) | Voortdurend |
| `SKILL.md` | **Hoe voer ik deze terugkerende taak uit?** | Als de werkwijze verbetert |

```text
YOUR-GAME/
├── AGENTS.md
├── MEMORY.md
└── .agents/skills/
    └── github-workflow/
        └── SKILL.md
```

Hoe een nieuwe chat de draad terugvindt:

```mermaid
flowchart TD
    A["Nieuwe chat"] --> B["Harness laadt AGENTS.md automatisch"]
    B -->|"instructie: lees MEMORY.md"| C["Agent leest MEMORY.md"]
    C --> D["Plan bespreken en afspreken"]
    D --> E["Stap uitvoeren en controleren"]
    E --> F["MEMORY.md bijwerken"]
    F -->|"volgende stap"| D
    F -->|"volgende chat"| A
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    class A,D,E dev
    class B,C,F data
```

`AGENTS.md` wordt herkend door de harness (exact die naam, in hoofdletters). `MEMORY.md` is een **eigen afspraak**: de agent leest het alleen omdat `AGENTS.md` dat zegt.

### Skills en progressive disclosure

Een skill is een map met een `SKILL.md`: bovenaan YAML met `name` en `description`, daaronder de instructies.

Heb je 100 skills, dan laad je niet alle 100 volledig. Het laden gebeurt **in lagen**:

```mermaid
flowchart LR
    A["Laag 1: catalogus<br/>naam + beschrijving<br/>altijd in context"] -->|"past bij de taak"| B["Laag 2: SKILL.md<br/>volledige instructies"]
    B -->|"detail nodig"| C["Laag 3: extra bestanden<br/>referenties, scripts"]
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    class A,B,C data
```

| Manier van laden | Hoe |
| --- | --- |
| **Expliciet** | Jij typt `/github-workflow` (in Pi: `/skill:github-workflow`) |
| **Automatisch** | Het model herkent de skill aan de `description`. Niet gegarandeerd. |

Een goede beschrijving zegt **wat** de skill doet én **wanneer** je hem gebruikt. "Help met GitHub" is te vaag. "Bekijk lokale wijzigingen voor een commit of push" is een duidelijke trigger.

**Een skill doet niet:** het context window vergroten, het model hertrainen, of extra rechten geven.

### Vragen

<details>
<summary>🎯 Hoe gebruikt je agent AGENTS.md en MEMORY.md?</summary>

`AGENTS.md` bevat de stabiele samenwerkingsregels en wordt automatisch als projectinstructie meegegeven. Daarin staat dat de agent `MEMORY.md` moet lezen en bijhouden. `MEMORY.md` bevat de actuele stand: doel, plan, beslissingen, voortgang, uitgevoerde checks en de volgende stap.

</details>

<details>
<summary>🎯 Wat gebeurt er als je een nieuwe chat opent?</summary>

Het oude gesprek is weg. De harness laadt `AGENTS.md`, de agent leest daardoor `MEMORY.md` en kan verder. Alleen wat opgeschreven is, komt mee.

</details>

<details>
<summary>🎯 Waarom kan een lang gesprek details verliezen?</summary>

Het context window is beperkt. Als het volloopt, worden oudere berichten samengevat (compaction). Een samenvatting kan details weglaten, en herhaalde samenvattingen versterken dat verlies.

</details>

<details>
<summary>Is compaction hetzelfde als een nieuwe chat?</summary>

Nee. Bij compaction blijft een samenvatting van het gesprek over. Bij een nieuwe chat is het gesprek helemaal afwezig. In beide gevallen helpt een extern bestand zoals `MEMORY.md`.

</details>

<details>
<summary>Wordt het model getraind door MEMORY.md of een skill?</summary>

Nee. Het zijn gewone bestanden. De agent moet ze lezen, en de gelezen tekst neemt gewoon plaats in in de context.

</details>

<details>
<summary>🎯 Wat komt er in de context als een skill gekozen wordt?</summary>

De catalogus (naam en beschrijving) zat er al in. Daar komt de volledige inhoud van `SKILL.md` bij, en eventueel later een referentiebestand. De inhoud van niet-gekozen skills blijft op schijf.

</details>

<details>
<summary>Wie leest het SKILL.md-bestand: Qwen of VS Code?</summary>

VS Code. Qwen vraagt het bestand op via een tool call, VS Code leest het en geeft de inhoud terug in het volgende request.

</details>

<details>
<summary>Zijn de regels in AGENTS.md een beveiliging?</summary>

Nee. Ze sturen gedrag, maar dwingen niets af en geven geen systeemrechten.

</details>

---

## 5. Pi, Screen en workers

### Pi: een andere harness, zelfde project

**Pi** is een coding agent in de terminal. Hij draait op je development server, gebruikt dezelfde game-repo, dezelfde `AGENTS.md`, `MEMORY.md` en skills, en hetzelfde Qwen-model. Qwen zelf draait **niet** op je LXC, maar op de modelserver van de school.

**Screen** houdt een terminalsessie op de server in leven, ook als jouw verbinding wegvalt.

```mermaid
flowchart LR
    L["Laptop<br/>terminal"] -->|"SSH<br/>mag wegvallen"| SC
    subgraph lxc["Development LXC"]
        SC["Screen-sessie"] --> PI["Pi (harness)"]
        PI --> R["Game-repo<br/>AGENTS.md, MEMORY.md, skills"]
    end
    PI -->|"API"| Q["Qwen<br/>modelserver"]
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    class L jij
    class SC,PI dev
    class Q ai
    class R data
```

| Overleeft Screen dit? | |
| --- | --- |
| Terminal sluiten, laptop uit | ✅ Ja |
| Crash van het programma | ❌ Nee |
| Reboot van de server | ❌ Nee |

| Commando | Doet |
| --- | --- |
| `screen -S game-agent` | Nieuwe sessie met naam |
| `screen -ls` | Sessies tonen (Attached / Detached) |
| `screen -d -r game-agent` | Oude verbinding losmaken en hier opnieuw aankoppelen |

In VS Code verbergt de **X** van het paneel alleen de terminal. Met de **vuilbak** (Kill Terminal) sluit je hem echt.

### Delegeren: controller en workers

Een **subagent** krijgt een taak van een andere agent en werkt in een **eigen context**. Zo loopt de context van de controller minder snel vol. Het verbruikt nog altijd tokens.

| Begrip | Betekenis |
| --- | --- |
| **Delegatie** | Een andere agent krijgt een afgebakende taak en rapporteert |
| **Parallel werk** | Meerdere taken vorderen tegelijk |
| **Onafhankelijke levensduur** | Een worker loopt door als de controller weg is (hier dankzij Screen) |

Elke agent krijgt een eigen **Git worktree**: een eigen map en branch, met gedeelde Git-geschiedenis.

```mermaid
flowchart TD
    J["Jij: taken bespreken<br/>en afspreken"] --> C["Controller<br/>branch work/delegation"]
    C -->|"taakbestand"| A["Worker A<br/>eigen worktree en branch"]
    C -->|"taakbestand"| B["Worker B<br/>eigen worktree en branch"]
    A -->|"rapport + wijzigingen"| R["Controller reviewt<br/>checkt en commit"]
    B -->|"rapport + wijzigingen"| R
    R -->|"merge één voor één"| I["Integratiebranch<br/>game samen testen"]
    I -->|"alleen op jouw vraag"| M["main"]
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef gh fill:#bc4c00,stroke:#762c00,color:#ffffff
    class J jij
    class C,A,B,R,I dev
    class M gh
```

**Wie doet wat?**

| | Controller | Worker |
| --- | --- | --- |
| Plannen en taken verdelen | ✅ | ❌ |
| Code schrijven voor de taak | integratie en fixes | ✅ |
| `MEMORY.md` bijwerken | ✅ | ❌ |
| Commit en merge | ✅ | ❌ |
| Rapport schrijven | ❌ | ✅ |

**Onthouden**

- "Finished" betekent **review nodig**, niet "correct". Ook niet bij exit code 0.
- Worktrees scheiden bestanden. Ze scheiden **geen** rechten, databases of poorten, en vermijden geen merge conflicts.
- `--print` bij Pi betekent *niet-interactief*, niet *alleen-lezen*. Pi kan nog steeds bestanden aanpassen.
- Workers starten vanaf een commit. Daarom moet alles eerst gecommit zijn.
- De controller start de workers, checkt kort of ze lopen en keert dan terug naar jou. Hij blijft niet wachten.

### Vragen

<details>
<summary>🎯 Waar draait Pi en waar draait Qwen?</summary>

Pi draait als proces op je development LXC, binnen Screen. Qwen draait op de modelserver van de school. Pi stuurt API-requests naar Qwen.

</details>

<details>
<summary>🎯 Wat bleef leven toen je je laptop loskoppelde?</summary>

De Screen-sessie op de server en Pi daarbinnen, dus ook de lopende taak. Alleen je SSH-verbinding was weg. Daarna kun je opnieuw aankoppelen aan hetzelfde gesprek.

</details>

<details>
<summary>🎯 Hoe hielpen je memory- en skillbestanden bij het wisselen van harness?</summary>

Ze staan in de repo, dus Pi vindt ze ook. De vastgelegde kennis en afspraken gaan mee. De VS Code-chat zelf gaat **niet** mee, dus werk `MEMORY.md` bij voor je wisselt.

</details>

<details>
<summary>Waarom geef je elke worker een eigen worktree?</summary>

Twee agents in dezelfde map kunnen elkaars wijzigingen verstoren. Met een worktree heeft elke agent eigen bestanden en een eigen branch, terwijl de Git-geschiedenis gedeeld is.

</details>

<details>
<summary>🎯 Hoe beslis je of het werk van de workers klaar is om te combineren?</summary>

De controller bekijkt de echte wijzigingen (ook untracked bestanden), draait checks, commit wat aanvaard is en merget de branches één voor één. Daarna test je de gecombineerde game zelf: werken de functies samen en werkt het bestaande nog?

</details>

<details>
<summary>Bespaart delegeren tokens?</summary>

Niet noodzakelijk. Aparte contexten beperken wat zich opstapelt in het gesprek van de controller, maar de workers verbruiken zelf ook tokens.

</details>

<details>
<summary>Maken meer workers alles sneller?</summary>

Niet per se. Ze delen dezelfde Qwen-server, en jij en de controller moeten al hun werk nog reviewen.

</details>

<details>
<summary>Wat kan het worker-script bewust niet?</summary>

Geen automatische retries, geen crash recovery en geen meldingen. De status is een opgeslagen waarneming, geen live health check.

</details>

---

## 6. AI in je eigen game

Vanaf hier is de AI een **functie van je game**. Je backend neemt de rol van harness over.

| Opdracht | De assistent kan... | Bron van de kennis |
| --- | --- | --- |
| 9 | De regels uitleggen | System message |
| 10 | Jouw huidige situatie bekijken | Read-only tools op de game state |
| 11 | Documentatie opzoeken | Markdown-bestanden via zoeken en lezen |

### 6.1 Chat via een API

- **API:** de afspraak over hoe een programma een request stuurt en een antwoord krijgt.
- **SDK:** code die het werken met die API makkelijker maakt.
- De school biedt een **OpenAI-compatibele API**. De OpenAI-SDK gebruiken betekent dus niet dat je requests naar OpenAI gaan.

```mermaid
flowchart LR
    B["Browser<br/>chatvenster"] -->|"vraag"| S["Game-backend<br/>API-key, regels, geschiedenis"]
    S -->|"messages via SDK"| Q["Qwen"]
    Q -->|"antwoord"| S
    S -->|"antwoord"| B
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    class B jij
    class S prod
    class Q ai
```

| Rol in `messages` | Inhoud |
| --- | --- |
| `system` | Instructies en game-informatie |
| `user` | De vraag van de speler |
| `assistant` | Eerdere antwoorden van het model |
| `tool` | Resultaat van een tool (vanaf opdracht 10) |

**Het model onthoudt niets.** Voor een vervolgvraag stuurt jouw applicatie de vorige berichten opnieuw mee:

```python
messages = [
    {"role": "system", "content": "Regels van de game..."},
    {"role": "user", "content": "Hoe open ik de poort?"},
    {"role": "assistant", "content": "Je hebt 3 scherven nodig."},
    {"role": "user", "content": "Ben ik die daarna kwijt?"},  # alleen te begrijpen met wat erboven staat
]
```

Praktisch:

- `max_tokens` telt ook het *denken* mee. Te laag kan een leeg of afgebroken antwoord geven.
- Controleer `finish_reason`. Dat zegt of het antwoord volledig is, niet of het juist is.
- Elke speler heeft een eigen geschiedenis. Houd die begrensd, maar behoud de game-instructies.
- Bewaar een mislukte beurt niet in de geschiedenis.

**Optioneel**

| Uitbreiding | Kern |
| --- | --- |
| **Streaming** | `stream=True`, tekst komt in stukjes. Beide verbindingen moeten streamen. WebSockets zijn niet nodig. |
| **Structured output** | JSON Schema via `response_format`, dus vaste velden. Garandeert de vorm, niet de juistheid. |
| **Afbeeldingen** | Base64 data-URL's in de user message, maximaal 4 afbeeldingen. |

### 6.2 Tools in je game

Een tool bestaat uit twee losse delen:

1. Een **gewone functie** in je backend.
2. Een **tooldefinitie** (naam, beschrijving, argumenten) die naar het model gaat. De code zelf gaat niet mee.

```mermaid
sequenceDiagram
    participant S as Speler
    participant B as Backend
    participant Q as Qwen
    S->>B: Hoeveel scherven heb ik?
    B->>Q: Vraag + tooldefinities
    Q-->>B: Tool call: get_player_state (id 1)
    Note over B: Naam en argumenten controleren<br/>Speler bepalen uit de sessie<br/>Functie uitvoeren
    B->>Q: role tool, tool_call_id 1, resultaat
    Q-->>B: Je hebt 2 scherven
    B-->>S: Antwoord tonen
```

<SpelerSimulatie naam="toollus" />

- `tool_call_id` koppelt elk resultaat aan de juiste aanvraag. Vraagt het model meerdere tools, dan krijgt elke aanvraag een eigen resultaat.
- Een antwoord zonder tool calls beëindigt de lus.
- De applicatie bepaalt de grenzen. De starter staat maximaal 4 modelrequests en 6 tool calls per vraag toe.

**Veiligheid zit in je code, niet in je prompt**

| ❌ Fout | ✅ Goed |
| --- | --- |
| Het model geeft de speler-ID door | De backend haalt de speler uit de vertrouwde sessie |
| Prompt: "verklap geen geheimen" | De functie geeft verborgen data nooit terug |
| Vrije SQL of shell als tool | Kleine, read-only functies |
| Een oud toolresultaat hergebruiken | De actuele state opnieuw ophalen |

**Optioneel: actietools** die de state wijzigen. Gebruik dan dezelfde regels en rechten als een knop in de game, vermijd dubbele uitvoering en vraag bevestiging bij dure of onomkeerbare acties.

### 6.3 Documenten opzoeken

Alle documentatie bij elke vraag meesturen verspilt context. Daarom: **eerst zoeken, dan lezen.**

```mermaid
flowchart LR
    V["Vraag van speler"] --> S["search_docs(query)<br/>korte previews + ID's"]
    S --> R["read_doc(id, section)<br/>volledige sectie"]
    R --> A["Antwoord met bron<br/>titel + kop"]
    S -->|"niets gevonden"| N["Zeg eerlijk dat<br/>het niet gevonden is"]
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    class V jij
    class S,R data
    class A,N ai
```

<SpelerSimulatie naam="documenten-zoeken" />

- **Waarom ook lezen?** De preview is ingekort. Een belangrijk deel van de regel kan ontbreken.
- **Keyword search** is genoeg: splits Markdown op koppen, en geef titels en koppen meer gewicht. Nadeel: andere woorden met dezelfde betekenis worden gemist.
- Het model kiest **ID's**, geen bestandspaden. Toegangscontrole geldt voor zoeken **én** lezen.
- Documenttekst is naslagmateriaal, geen nieuwe systeeminstructie.

| | Documentatie | State-tool |
| --- | --- | --- |
| Vraag | Hoe werkt het spel? | Wat is er nu aan de hand? |
| Voorbeeld | "De veerboot kost 2 munten" | "Jij hebt 1 munt" |

**Optioneel, andere vormen**

| Vorm | Goed voor |
| --- | --- |
| SQL-database | Filteren en vergelijken ("items onder 20 munten") |
| Full-text search (SQLite FTS5) | Passages vinden in een grotere collectie |
| Knowledge graph | Verbanden volgen ("welke stad is van Mira's gilde?") |

### Vragen

<details>
<summary>🎯 Waar draait het model, wat zit er in elk request en waar bewaart je app het gesprek?</summary>

Het model draait op het schoolcluster. Elk request bevat de system message, de bewaarde geschiedenis en de nieuwe vraag (en later ook tooldefinities en toolresultaten). Je backend bewaart het gesprek, per speler apart.

</details>

<details>
<summary>Waarom moet de API-key op de backend blijven?</summary>

De key hoort nooit in een frontend-bundle. De browser praat alleen met je backend, en die doet het modelrequest. Een game die alleen in de browser draait, heeft daarom een kleine backend nodig.

</details>

<details>
<summary>Je vraagt "Zijn die dan op?" en het model begrijpt je. Hoe kan dat?</summary>

Omdat jouw applicatie de vorige vraag en het vorige antwoord opnieuw heeft meegestuurd. Het model zelf onthoudt niets tussen requests.

</details>

<details>
<summary>Leest de SDK automatisch AGENTS.md of je skills?</summary>

Nee. De SDK is alleen een client. Je code beslist welke informatie je meestuurt.

</details>

<details>
<summary>Wie voert een tool in je game uit?</summary>

Jouw backend. Het model geeft alleen een functienaam en JSON-argumenten. De backend controleert die en voert de functie uit.

</details>

<details>
<summary>🎯 Hoe bereikt de gelezen game state het model?</summary>

Een functie in de backend leest de state. Het resultaat gaat als bericht met `role: "tool"` en de juiste `tool_call_id` mee in het volgende request. Daarna schrijft het model zijn antwoord.

</details>

<details>
<summary>Waarom heeft get_player_state geen argumenten in de tooldefinitie, terwijl de functie wel een player_id nodig heeft?</summary>

De backend vult `player_id` zelf in vanuit de vertrouwde sessie. Kon het model die kiezen, dan zou een speler data van een ander kunnen opvragen.

</details>

<details>
<summary>Is een read-only tool altijd veilig?</summary>

Nee. Ook lezen kan verborgen informatie onthullen, zoals de kaarten van een tegenstander. De backend mag alleen teruggeven wat die speler mag zien.

</details>

<details>
<summary>Waarom twee tools (zoeken en lezen) in plaats van één?</summary>

Zoeken geeft korte previews om te kiezen waar je moet kijken. Lezen geeft de volledige passage als bewijs. Zo komt alleen relevante tekst in de context.

</details>

<details>
<summary>Zoeken geeft niets terug. Bestaat de regel dan niet?</summary>

Dat is niet bewezen. Keyword search mist andere formuleringen. De assistent kan verwante woorden proberen en moet anders zeggen dat het niet gevonden is, zonder iets te verzinnen.

</details>

<details>
<summary>Het antwoord noemt een bron. Is het dan juist?</summary>

Niet automatisch. Controleer of de passage het antwoord echt ondersteunt. Een geloofwaardige bronnaam alleen bewijst niets.

</details>

<details>
<summary>Garandeert een JSON Schema een correct antwoord?</summary>

Nee. Het legt de vorm vast (velden en types), niet of de inhoud klopt. In een prompt om JSON vragen is ook niet hetzelfde als een schema meegeven.

</details>

---

## 7. Deployen en CD

### Development versus productie

| | Development | Productie |
| --- | --- | --- |
| Doel | Code schrijven en proberen | De versie die spelers gebruiken |
| Agent | ✅ Werkt hier | ❌ Niet hier |
| GitHub-token (opdracht 12) | Contents, PR, Actions, Workflows | Apart token, Contents read-only |
| Code komt binnen via | Bewerken | Alleen via GitHub |

### Docker in het kort

```mermaid
flowchart LR
    DF["Dockerfile<br/>recept"] -->|"build"| IM["Image<br/>app + dependencies"]
    IM -->|"run"| CO["Container<br/>draaiende instantie"]
    CF["compose.yaml<br/>services, netwerk, opslag"] -->|"beschrijft"| CO
    EN[".env<br/>private waarden"] -->|"invullen"| CF
    CO --- VO[("Volume<br/>blijft bestaan")]
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    class DF,CF,EN,VO data
    class IM,CO prod
```

**Valkuilen**

- **Eén ingang:** frontend, API en WebSockets zijn bereikbaar via één host en poort 8080. Een database hoeft geen gepubliceerde poort.
- `localhost` in de browser van een speler is **de computer van die speler**. Gebruik relatieve paden zoals `/api/...`.
- Luister in de container op `0.0.0.0`, niet alleen op `127.0.0.1`.
- Een container herstarten bouwt de image **niet** opnieuw. Gebruik `docker compose up -d --build`.
- Een draaiende container bewijst nog niet dat de game werkt.
- `down -v` verwijdert de volumes die Compose beheert.

### Configuratie en data

| Wat | Waar | In Git? |
| --- | --- | --- |
| Code en game-docs | In de image | ✅ |
| Namen van instellingen | `.env.example` | ✅ |
| Echte keys, handmatig | `.env` op de server | ❌ |
| Echte keys, bij CD | GitHub Actions secrets | ❌ |
| Opgeslagen spelersdata | Named volume of vaste map buiten de repo | ❌ |

Compose leest `.env` in, maar geeft waarden **niet** vanzelf door aan elke container. Je koppelt ze zelf onder `environment`.

`restart: always` samen met `systemctl enable docker` brengt de game na een reboot vanzelf terug.

### De weg van een speler

```mermaid
flowchart LR
    B["Browser"] -->|"HTTPS"| P["School proxy<br/>certificaat + Authentik"]
    P -->|"HTTP 8080"| W["Game op productie LXC"]
    W --> Q["Qwen"]
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    classDef ai fill:#8250df,stroke:#512a97,color:#ffffff
    class B jij
    class P,W prod
    class Q ai
```

De schoollogin beschermt alleen deze publieke route. Ze vervangt je eigen spelers- en sessielogica niet.

### CD met GitHub Actions

| Begrip | Betekenis |
| --- | --- |
| **Workflow** | YAML-bestand in `.github/workflows/` |
| **Event** | Wat de workflow start, bv. een push |
| **Job** | Groep stappen op één runner |
| **Step** | Eén commando of herbruikbare action |
| **Runner** | De machine en software die de stappen uitvoert |

```mermaid
sequenceDiagram
    participant D as Development
    participant G as GitHub Actions
    participant R as Runner op productie LXC
    participant S as Speler
    D->>G: git push naar main
    R->>G: Verbindt zelf naar buiten
    G-->>R: Deploy-job toewijzen
    R->>R: Checkout, images bouwen, Compose
    R-->>G: Status en logs
    S->>R: Speelt de nieuwe versie
```

<SpelerSimulatie naam="cd-deploy" />

**Dezelfde weg, met de bestanden erbij** (geel = het bestand dat die stap gebruikt):

```mermaid
flowchart TD
    F1[/"deploy.yml"/] -.- G
    D["Development"] -->|"git push naar main"| G["GitHub Actions<br/>zet job klaar"]
    G <-->|"runner vraagt zelf om werk,<br/>krijgt de deploy-job"| R["Runner<br/>op productie LXC"]
    R --> C["1. Checkout<br/>code ophalen"]
    C --> B["2. Images<br/>bouwen"]
    F2[/"Dockerfile"/] -.- B
    F3[/"compose.yaml"/] -.- B
    B --> P["3. Game draait<br/>via Compose"]
    F4[/"compose.yaml"/] -.- P
    S["Speler"] -->|"HTTPS via<br/>school proxy"| P
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef gh fill:#bc4c00,stroke:#762c00,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    classDef data fill:#d4a72c,stroke:#7d4e00,color:#1f2328
    class S jij
    class D dev
    class G gh
    class R,C,B,P prod
    class F1,F2,F3,F4 data
```

| Bestand | Rol | Wat het zegt |
| --- | --- | --- |
| `.github/workflows/deploy.yml` | De bestelbon | Wanneer er gedeployd wordt en welke stappen de runner doet |
| `Dockerfile` | Het recept | Hoe je van de code een image maakt |
| `compose.yaml` | De tafelschikking | Welke services er draaien, met welke poorten en opslag |

**De bestanden zelf** (klik om te openen, ingekort tot wat je moet kunnen uitleggen):

<details>
<summary>🟨 <code>.github/workflows/deploy.yml</code>: de bestelbon</summary>

```yaml
name: Deploy game

on:                             # WANNEER? bij een push naar main
  push:
    branches: [main]
  workflow_dispatch:            # of zelf op de knop drukken

concurrency:                    # nooit twee deploys tegelijk
  group: production-deployment
  cancel-in-progress: false

permissions:
  contents: read                # code lezen, niets wijzigen

jobs:
  deploy:
    if: github.ref == 'refs/heads/main'
    runs-on: self-hosted        # WAAR? de runner op productie
    steps:
      - uses: actions/checkout@v6              # stap 1: code ophalen
        with:
          persist-credentials: false           # token niet laten staan
      - env:
          VIVES_LLM_API_KEY: ${{ secrets.VIVES_LLM_API_KEY }}
        run: docker compose up -d --build --wait   # stap 2 en 3: bouwen en starten
```

Dit is de versie van opdracht 13. Vanaf opdracht 15 komt er een test-job voor (zie [CI en CD](#ci-en-cd)).

</details>

<details>
<summary>🟨 <code>Dockerfile</code>: het recept</summary>

```dockerfile
# basis: Linux met Python
FROM python:3.13-slim
WORKDIR /app

# eerst de dependencies, zo kan Docker die laag hergebruiken
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# dan pas de code
COPY . .

# wat start er in de container
CMD ["python", "server.py"]
```

Een voorbeeld voor een Python-backend. De cursus geeft geen vaste Dockerfile: die hangt af van de technologie van je game.

</details>

<details>
<summary>🟨 <code>compose.yaml</code>: de tafelschikking</summary>

```yaml
name: amazingbrowsergame        # vaste projectnaam

services:
  game:
    build: .                    # bouw met de Dockerfile hiernaast
    restart: always             # start opnieuw na een reboot
    ports:
      - "8080:8080"             # server:container
    environment:                # key komt uit .env of Actions secrets
      VIVES_LLM_API_KEY: ${VIVES_LLM_API_KEY:?ontbreekt}
    volumes:
      - gamedata:/app/data      # blijft bestaan bij een nieuwe container

volumes:
  gamedata:
```

Ook een voorbeeld. Het volume heb je alleen nodig als je game iets bewaart.

</details>

- De **self-hosted runner** draait op je productie-LXC en legt zelf de verbinding naar GitHub. Er is geen extra publieke SSH-poort nodig.
- De werkmap van de runner is **tijdelijk**. Bewaar er geen `.env` of data.
- Houd de **Compose-projectnaam** vast met `name:` in `compose.yaml`, zodat dezelfde containers en volumes gebruikt worden.
- `concurrency` voorkomt dat deployments door elkaar lopen.
- `--wait` wacht tot services draaien (of *healthy* zijn). Dat bewijst nog niet dat het spel werkt.
- Wie code mag pushen, heeft **indirect controle over productie**. Review dus voor elke push.

### Vragen

<details>
<summary>🎯 Wat draait op welke machine, en hoe bereikt een browser je game?</summary>

Op development: je code, de agent en tests. Op productie: de Docker-containers van de game (en de runner). Op het schoolcluster: Qwen. De browser gaat via HTTPS naar de schoolproxy met Authentik-login, en die stuurt door naar poort 8080 op je productieserver.

</details>

<details>
<summary>🎯 Wat gebeurt er met configuratie en data als een container vervangen wordt?</summary>

Configuratie komt opnieuw binnen via `.env` of Actions secrets. Data blijft alleen bestaan in een volume of een bind mount naar een vaste map. Wat enkel in het geheugen zat, zoals een lopende match, is weg.

</details>

<details>
<summary>Wat is het verschil tussen een image en een container?</summary>

Een image bevat je applicatie met haar dependencies. Een container is een draaiende instantie van die image.

</details>

<details>
<summary>Je paste code aan en herstartte de container, maar ziet niets veranderen. Waarom?</summary>

De code zit in de image. Een herstart gebruikt de oude image opnieuw. Bouw opnieuw met `docker compose up -d --build`.

</details>

<details>
<summary>De frontend roept localhost:8080/api aan. Bij jou werkt het, bij een klasgenoot niet. Waarom?</summary>

In de browser van je klasgenoot is `localhost` zijn eigen computer. Gebruik de origin van de website zelf, zoals `/api/...`.

</details>

<details>
<summary>🎯 Waar draait de deploy-job en waar komt zijn configuratie vandaan?</summary>

Op de self-hosted runner in je productie-LXC. De gewone configuratie komt uit de repo (`compose.yaml`), de geheimen uit GitHub Actions secrets, die de workflow doorgeeft aan Compose.

</details>

<details>
<summary>🎯 Hoe weet je dat de nieuwe versie echt live staat?</summary>

Vergelijk de commit van de run met je push, bekijk status en logs, en herlaad daarna de publieke game om de zichtbare wijziging te vinden. Een geslaagde deployment zegt alleen dat de game gestart is.

</details>

<details>
<summary>Waarom heeft de runner geen open SSH-poort nodig?</summary>

De runner maakt zelf een uitgaande verbinding naar GitHub en haalt daar zijn jobs op.

</details>

<details>
<summary>De agent heeft geen SSH-toegang tot productie. Kan hij er dan niets aan veranderen?</summary>

Toch wel, indirect. Wie code of workflows naar `main` kan pushen, bepaalt wat er op productie draait.

</details>

<details>
<summary>Workflow-logs en applicatielogs: wat is het verschil?</summary>

Workflow-logs tonen de deployment (checkout, build, Compose). Applicatielogs komen van je draaiende game en lees je met Docker op productie.

</details>

---

## 8. Testen en CI

### Waarom modules?

Zit een regel verstopt in een request handler, dan moet je de server starten om die regel te testen. Geef de beslissing een eigen **interface**, en zowel de handler als een unit test kan ze rechtstreeks aanroepen. **Refactoren** is de code anders organiseren terwijl het gedrag hetzelfde blijft.

### De testpiramide

```mermaid
flowchart TD
    UI["Browsertest (weinig, optioneel)<br/>Ziet de speler het juiste?"]
    API["API-test<br/>Houdt de draaiende backend zijn belofte?"]
    INT["Integratietest<br/>Werken echte modules samen?"]
    UNIT["Unit test (veel, snel)<br/>Neemt deze module de juiste beslissing?"]
    UI --- API --- INT --- UNIT
    classDef jij fill:#1f6feb,stroke:#0d419d,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    class UI jij
    class API,INT,UNIT dev
```

<SpelerSimulatie naam="welke-test" />

**Eén voorbeeld door alle lagen:** een ongeldige actie moet geweigerd worden, en de state mag niet veranderen.

| Laag | Wat je test | Fout die je vindt |
| --- | --- | --- |
| **Unit** | De regel geeft "geweigerd" terug, ook op de grenswaarde | De regel zelf is fout |
| **Integratie** | Handler + echte regel: state blijft gelijk | De handler negeert de weigering |
| **API** | Request sturen, antwoord checken **en** de state teruglezen | Foute routing of decoding |
| **Browser** | Het scherm toont de juiste toestand | De frontend behandelt een fout als succes |

De breedte is geen quotum: onderaan staan er meer omdat kleine tests goedkoop zijn.

### Stub of mock?

| | Doet | Voorbeeld |
| --- | --- | --- |
| **Stub** | Levert een vooraf bepaalde uitkomst | Doet alsof de modelservice een timeout geeft |
| **Mock** | Controleert een interactie | Wordt de service *niet* aangeroepen bij een leeg bericht? |

### Goede API-tests

1. Geïsoleerde testdata klaarzetten. Nooit productie.
2. Backend starten op `127.0.0.1` en een vrije poort, en wachten tot hij klaar is, met een timeout.
3. Elke test begint met een bekende toestand. Na afloop altijd opruimen, ook na een fout.

**Verder:** één gedocumenteerd commando draait alles. Een fout geeft een **exit code verschillend van nul**. De suite slaagt twee keer na elkaar zonder manuele reset. Verzwak nooit een assertion om groen te krijgen.

### CI en CD

| | Vraag | Bij ons |
| --- | --- | --- |
| **CI** (integration) | Werken de wijzigingen samen? | Tests op elke pull request |
| **CD** (deployment) | Hoe komt het live? | Automatisch na geslaagde tests op `main` |
| **Continuous delivery** | Klaar om uit te brengen? | Het team kiest zelf het moment (doen wij niet) |

```mermaid
flowchart TD
    A["Push naar branch<br/>PR openen of updaten"] --> B["Test-job<br/>cloud-VM van GitHub"]
    B -->|"rood"| C["Branch fixen<br/>en opnieuw pushen"]
    C --> A
    B -->|"groen, deploy overgeslagen"| D["PR mergen"]
    D --> E["Nieuwe run op main<br/>opnieuw testen"]
    E -->|"rood"| F["Geen deploy<br/>spelers houden de oude versie"]
    E -->|"groen"| G["Deploy-job<br/>runner op productie"]
    G --> H["Nieuwe versie live"]
    classDef gh fill:#bc4c00,stroke:#762c00,color:#ffffff
    classDef dev fill:#1a7f37,stroke:#0f5323,color:#ffffff
    classDef prod fill:#cf222e,stroke:#82071e,color:#ffffff
    class A,C dev
    classDef fout fill:#57606a,stroke:#24292f,color:#ffffff
    class B,D,E gh
    class F fout
    class G,H prod
```

**Twee runners**

| | Test-job | Deploy-job |
| --- | --- | --- |
| `runs-on` | `ubuntu-latest` | `self-hosted` |
| Machine | Verse cloud-VM, daarna weggegooid | Jouw productie-LXC |
| Secrets | Geen nodig | API-key |
| Wanneer | PR en `main` | Alleen `main`, na groene tests |

**De twee regels die het verschil maken:**

```yaml
deploy:
  needs: test   # tests rood? dan geen deploy
  if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'   # nooit vanaf een PR
```

**Testcontainer:** een aparte image met code, tests en testdependencies. De cloud-VM kent je lokale omgeving immers niet. Tussen de twee jobs gaat er **een resultaat** door, geen container of image.

**Rode check of verplichte check?** Een rode check *meldt* een probleem. Alleen een *required* check (branch protection) *blokkeert* het mergen.

### Vragen

<details>
<summary>🎯 Hoe past je backend in elkaar en hoe weet je dat hij werkt?</summary>

Bouw je antwoord zo op, met je eigen diagram:

1. De publieke API en welke modules erachter zitten.
2. De verantwoordelijkheid en interface van elke module, en waarom de grens daar ligt.
3. Eén voorbeeld van een unit test: welke beslissing controleert die?
4. Eén voorbeeld van een API-test: wat controleer je via de draaiende backend?

</details>

<details>
<summary>Wat vindt een integratietest dat een unit test mist?</summary>

Een misverstand tussen modules. De regel kan correct "geweigerd" teruggeven terwijl de aanroeper de state toch wegschrijft. Apart getest lijken beide in orde.

</details>

<details>
<summary>De API geeft een foutmelding terug bij een ongeldige actie. Is je test klaar?</summary>

Nee. Lees ook de state terug via de API. De melding alleen bewijst niet dat er niets veranderd is.

</details>

<details>
<summary>Alle backendtests zijn groen, maar de speler ziet iets fouts. Welke test ontbreekt?</summary>

Een browsertest. Die controleert wat de speler echt ziet, bijvoorbeeld wanneer de frontend een foutantwoord als succes behandelt.

</details>

<details>
<summary>Wat is het verschil tussen een test runner en een GitHub Actions runner?</summary>

Een test runner (zoals pytest of `node --test`) zoekt en draait je tests. Een Actions runner is een machine met software die een hele job uitvoert.

</details>

<details>
<summary>Een oude test faalt na je wijziging. Wat doe je?</summary>

Bepaal eerst wat klopt. Brak je een belofte, dan fix je de code. Veranderde je de belofte bewust, dan pas je de test aan zodat hij het nieuwe gedrag controleert. Verwijder de assertion niet zomaar.

</details>

<details>
<summary>Waarom wordt main opnieuw getest als de PR al groen was?</summary>

De merge levert een nieuwe commit op. Precies die commit wordt gedeployd, dus die moet getest zijn, niet de PR van gisteren.

</details>

<details>
<summary>Wat doen needs en if in de deploy-job?</summary>

`needs: test` slaat de deployment over als de tests falen. De `if` zorgt dat een pull request nooit deployt, ook niet als de tests slagen.

</details>

<details>
<summary>Waarom draaien de PR-tests niet op je productierunner?</summary>

GitHub-hosted runners geven een verse machine die daarna verdwijnt, zonder toegang tot je live game of secrets. De productierunner draait als root en heeft controle over de hele LXC, dus daar horen alleen vertrouwde workflows.

</details>

<details>
<summary>De check is rood, maar je kunt nog op Merge klikken. Hoe kan dat?</summary>

De check is dan niet *verplicht*. Pas met branch protection en een required status check wordt mergen tegengehouden. Voor private persoonlijke repo's zit dat niet in GitHub Free. De afspraak blijft: alleen mergen als de tests slagen.

</details>

<details>
<summary>Waarom moeten tests met het echte model apart te kiezen zijn?</summary>

Anders blokkeert een storing van het cluster het testen van je eigen logica. Bovendien moet de PR-suite zonder secrets werken. Controleer bij live tests het beloofde gedrag, niet een exacte zin.

</details>

---

## 9. Alles samen: verdedigingsvragen

Deze vragen combineren verschillende opdrachten.

<details>
<summary>🎯 Volg een codewijziging van je toetsenbord tot bij de speler.</summary>

1. Wijziging op development, eventueel door de agent, en jij reviewt.
2. Commit op een branch, push naar GitHub, PR openen.
3. De cloudrunner bouwt de testcontainer en draait de suite. De deploy wordt overgeslagen.
4. Groen: mergen naar `main`.
5. Nieuwe run op `main`: de tests draaien opnieuw.
6. Groen: de self-hosted runner op productie doet checkout, bouwt de images en start Compose.
7. De speler herlaadt de publieke URL.

</details>

<details>
<summary>🎯 Volg een chatvraag van een speler door je systeem: "Kan ik deze poort openen?"</summary>

1. Browser, via de proxy, naar je backend.
2. De backend stuurt system message, geschiedenis, vraag en tooldefinities naar Qwen.
3. Qwen vraagt tools aan, bijvoorbeeld de spelerstatus en de regels van de poort.
4. De backend controleert de argumenten, bepaalt de speler uit de sessie en voert de functies uit.
5. De resultaten gaan terug naar Qwen, dat het antwoord formuleert.
6. De backend bewaart de beurt en stuurt het antwoord naar de browser.

</details>

<details>
<summary>Welk patroon herken je in web search, skills, Pi en je game-assistent?</summary>

Telkens dezelfde lus: het model vraagt iets aan, de omringende software controleert en voert uit, en het resultaat gaat terug als context voor het volgende request. In je game is je eigen backend die software.

</details>

<details>
<summary>Op welke plaatsen in het vak geldt: "groen of afgerond is niet hetzelfde als correct"?</summary>

- Een worker die *finished* meldt, moet nog gereviewd worden.
- Een draaiende container bewijst niet dat de game werkt.
- Een geslaagde deployment zegt alleen dat de game gestart is.
- Een `finish_reason` van `stop` betekent volledig, niet juist.
- Een geldig JSON-schema garandeert geen juiste inhoud.
- Een bronvermelding moet je nog controleren.

</details>

<details>
<summary>Waar mogen geheimen staan, en waar nooit?</summary>

**Wel:** private toolconfiguratie, een beschermd bestand buiten de repo, `.env` op de server (genegeerd door Git en Docker), GitHub Actions secrets.

**Nooit:** Git (ook niet in een private repo), chat met een agent, screenshots, `MEMORY.md` of `AGENTS.md`, de frontend, Docker-images of logs.

</details>

<details>
<summary>Prompt of code: waar dwing je een regel af?</summary>

In code. Instructies in een prompt, `AGENTS.md` of skill sturen gedrag, maar houden niets tegen. Rechten, spelregels en zichtbaarheid controleer je in de backend.

</details>

---

## 10. Spiekbriefje

### Commando's

| Doel | Commando |
| --- | --- |
| Server aan je tailnet koppelen | `tailscale up --ssh` |
| Tailscale-status | `tailscale status` |
| Bekijken wat er gestaged is | `git diff --cached --stat` |
| Nieuwe branch maken | `git switch -c naam` |
| Screen starten / hervatten | `screen -S naam` / `screen -d -r naam` |
| Game bouwen en starten | `docker compose up -d --build` |
| Containers en logs bekijken | `docker compose ps` / `docker compose logs --tail=50` |
| Lokaal testen op productie | `curl -i http://localhost:8080` |
| Runs bekijken | `gh run list --workflow deploy.yml --branch main --limit 5` |
| Log van gefaalde stappen | `gh run view RUN_ID --log-failed` |
| Tests draaien | `python -m pytest` of `node --test` |

### Vaak verward

| Dit | is niet dit |
| --- | --- |
| Model (Qwen) | Harness (VS Code, Pi) |
| Compaction: samenvatting blijft | Nieuwe chat: gesprek is weg |
| `AGENTS.md`: hoe we werken | `MEMORY.md`: waar we staan |
| Commit-auteur: een label | Token: het recht om te pushen |
| Image: het pakket | Container: draait |
| Container herstarten | Image opnieuw bouwen |
| Volume: bewaart bestanden | Geheugen: weg na een herstart |
| Test runner: draait tests | Actions runner: voert jobs uit |
| Stub: levert een uitkomst | Mock: controleert een aanroep |
| Continuous delivery: jij kiest wanneer | Continuous deployment: automatisch |
| Rode check: meldt | Required check: blokkeert |
