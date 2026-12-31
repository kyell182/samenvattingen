const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const begin = [
  stuur('Main', 'IO', 'withContext(IO)', 'coroutine pauzeert', {
    toestand: { Main: 'tekent', IO: 'werkt' }, hint: 'Netwerkwerk hoort niet op de main thread.',
    uitleg: 'De coroutine verhuist naar een IO-thread. De main thread blijft het scherm tekenen.' }),
  stuur('IO', 'Server', 'GET /apps.json', 'https', {
    toestand: { IO: 'wacht' }, hint: 'De IO-thread doet nu het verzoek.', uitleg: 'Het verzoek vertrekt. Enkel deze coroutine wacht.' }),
];
const terug = (detail, extra) => stuur('IO', 'Main', 'hervat', detail, { hint: 'De UI mag enkel op de main thread.', ...extra });

const MODEL = {
  type: 'berichten',
  titel: 'Gegevens ophalen met een coroutine',
  intro: 'Volg welke thread wat doet als een app gegevens van een server haalt, ook als het misloopt. Vereenvoudigd: Retrofit kiest de achtergrondthread zelf.',
  bronnen: [
    { naam: 'Android: coroutines', url: 'https://developer.android.com/kotlin/coroutines' },
    { naam: 'Android: netwerkbewerkingen', url: 'https://developer.android.com/develop/connectivity/network-ops/connecting' },
  ],
  theorie: [
    { kop: 'Main thread', tekst: 'Ze tekent het scherm en verwerkt tikken. Blokkeert ze, dan bevriest de app.' },
    { kop: 'suspend', tekst: 'Een suspend-functie pauzeert de coroutine zonder de thread te blokkeren, en gaat later verder.' },
    { kop: 'Fouten', tekst: 'IOException betekent geen verbinding, HttpException dat de server een foutcode gaf.' },
  ],
  partijen: [{ naam: 'Main', icoon: 'telefoon', start: 'tekent' }, { naam: 'IO', icoon: 'chip', start: 'vrij' }, { naam: 'Server', icoon: 'server', start: 'luistert' }],
  rust: ['vrij', 'luistert'], doelen: ['tekent'],
  scenarios: [
    { naam: 'Gelukt', doel: 'De server antwoordt met de lijst.', stappen: [...begin,
      stuur('Server', 'IO', '200 OK', 'JSON', { toestand: { IO: 'werkt' }, hint: 'De server moet antwoorden.', uitleg: 'Het antwoord komt binnen en wordt omgezet naar objecten.' }),
      terug('toon(lijst)', { toestand: { IO: 'vrij' }, uitleg: 'De coroutine gaat op de main thread verder en toont de gegevens.' })] },
    { naam: 'Geen verbinding', doel: 'Het toestel is offline.', stappen: [begin[0], { ...begin[1], verloren: true, uitleg: 'Het verzoek raakt de server nooit.' },
      gebeurt('IO', 'gooit IOException', { toestand: { IO: 'fout' }, hint: 'Zonder verbinding komt er geen antwoord.', uitleg: 'De aanroep mislukt met een IOException.' }),
      terug('toonFout', { toestand: { IO: 'vrij' }, uitleg: 'Het catch-blok toont "Geen verbinding". De app blijft werken.' })] },
    { naam: 'Serverfout', doel: 'De server heeft zelf een probleem.', stappen: [...begin,
      stuur('Server', 'IO', '500', 'foutcode', { toestand: { IO: 'fout' }, hint: 'Er is wel een antwoord, maar geen gegevens.', uitleg: 'De server antwoordt met een 5xx. Retrofit gooit een HttpException.' }),
      terug('toonFout(500)', { toestand: { IO: 'vrij' }, uitleg: 'Het tweede catch-blok toont de foutcode.' })] },
    { naam: 'Op de main thread', doel: 'Iemand doet het verzoek rechtstreeks op de main thread, zonder coroutine.', stappen: [
      gebeurt('Main', 'start netwerkwerk', { toestand: { Main: 'bezet' }, hint: 'Er is geen andere thread gevraagd.', uitleg: 'Zonder coroutine of thread voert de main thread alles zelf uit.' }),
      gebeurt('Main', 'gooit een fout', { toestand: { Main: 'gecrasht' }, hint: 'Android staat dit niet toe.', uitleg: 'Android gooit een NetworkOnMainThreadException en de app crasht.' })] },
  ],
};
