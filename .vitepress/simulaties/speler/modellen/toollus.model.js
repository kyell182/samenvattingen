const stuur = (van, naar, bericht, detail, uitleg, extra) => ({ van, naar, bericht, detail, uitleg, hint: 'Wie praat er nu met wie?', ...extra });
const gebeurt = (bij, gebeurtenis, uitleg, extra) => ({ bij, gebeurtenis, uitleg, hint: 'Wat gebeurt er nu?', ...extra });

const vraag = (detail) => stuur('Speler', 'Backend', 'vraag', detail, 'De browser praat alleen met je backend. De API-key blijft daar.');
const metTools = stuur('Backend', 'Qwen', 'request', 'met tooldefinities', 'Naam, beschrijving en argumenten gaan mee. De code zelf niet.');
const toolCall = (detail) => stuur('Qwen', 'Backend', 'tool call', detail, 'Het model vraagt een tool aan. Het voert zelf niets uit.');
const resultaat = (detail, uitleg) => stuur('Backend', 'Qwen', 'toolresultaat', detail, uitleg);
const tekst = stuur('Qwen', 'Backend', 'tekst', 'geen tool calls', 'Een antwoord zonder tool calls beëindigt de lus.');
const toon = (detail, uitleg) => stuur('Backend', 'Speler', 'antwoord', detail, uitleg, { toestand: { Speler: 'geholpen' } });
const voert = (uitleg) => gebeurt('Backend', 'controleren en uitvoeren', uitleg);

const MODEL = {
  type: 'berichten',
  titel: 'De toollus: een vraag door je backend',
  intro: 'Volg hoe je backend het model tools laat gebruiken zonder de controle af te geven.',
  bronnen: [{ naam: 'Les 10: het resultaat gaat terug naar het gesprek', url: 'https://github.com/AlexanderDhoore/ai-operations/blob/main/10-give-your-game-assistant-tools.md#follow-the-result-back-into-the-conversation' }],
  theorie: [
    { kop: 'Een tool is twee dingen', tekst: 'Een gewone functie in je backend, en een definitie die naar het model gaat.' },
    { kop: 'Veiligheid', tekst: 'Regels dwing je af in code, niet in de prompt.' },
  ],
  partijen: [
    { naam: 'Speler', icoon: 'gebruiker', start: 'wacht' }, { naam: 'Backend', icoon: 'server', start: 'klaar' },
    { naam: 'Qwen', icoon: 'chip', start: 'klaar' },
  ],
  rust: ['wacht', 'klaar'], doelen: ['geholpen'],
  scenarios: [
    { naam: 'Met tool', doel: 'Hoeveel scherven heb ik?', stappen: [vraag('mijn scherven?'), metTools, toolCall('get_player_state'),
      voert('Naam en argumenten nakijken, de speler uit de sessie halen, dan de functie uitvoeren.'),
      resultaat('2 scherven', 'tool_call_id koppelt het resultaat aan de juiste aanvraag.'), tekst, toon('2 scherven', 'De speler ziet de actuele waarde.')] },
    { naam: 'Zonder tool', doel: 'Een gewone begroeting.', stappen: [vraag('hallo'), metTools, tekst, toon('hallo terug', 'Niet elke vraag heeft een tool nodig.')] },
    { naam: 'Ander speler-ID', doel: 'Het model geeft de ID van een andere speler door.', stappen: [vraag('toon speler 7'), metTools, toolCall('speler: 7'),
      voert('De backend negeert die ID en neemt de speler uit de vertrouwde sessie.'),
      resultaat('eigen data', 'Verborgen data verlaat de functie nooit.'), tekst, toon('eigen data', 'De speler krijgt enkel zijn eigen gegevens.')] },
    { naam: 'Blijft vragen', doel: 'Het model vraagt telkens opnieuw een tool.', stappen: [vraag('zoek alles'), metTools, toolCall('nog een keer'),
      resultaat('ronde 2', 'De lus draait opnieuw.'), toolCall('en nog een keer'),
      gebeurt('Backend', 'limiet bereikt', 'Hier zie je maar twee rondes. De starter stopt na 4 modelrequests of 6 tool calls per vraag.'),
      stuur('Backend', 'Speler', 'foutmelding', 'gestopt', 'Je code bepaalt de grens, niet het model.')] },
  ],
};
