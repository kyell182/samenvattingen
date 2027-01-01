const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const verbonden = gebeurt('Client', 'verbinding staat', {
  toestand: { Client: 'verbonden', Server: 'verbonden' }, hint: 'Zonder verbinding kan er niets gevraagd worden.',
  uitleg: 'Met GAP hebben de toestellen elkaar gevonden en verbonden. Nu begint GATT.' });
const vraag = (bericht, detail, uitleg) => stuur('Client', 'Server', bericht, detail, { hint: 'De client neemt het initiatief.', uitleg });
const antwoord = (bericht, detail, uitleg, extra) => stuur('Server', 'Client', bericht, detail, { hint: 'Op een vraag volgt eerst het antwoord.', uitleg, ...extra });

const MODEL = {
  type: 'berichten',
  titel: 'Data uitwisselen over BLE',
  intro: 'Een smartphone (client) praat met een sensor (server). Volg de berichten en speel ze daarna zelf na.',
  bronnen: [{ naam: 'Bluetooth SIG: introductie tot BLE', url: 'https://www.bluetooth.com/bluetooth-resources/intro-to-bluetooth-low-energy/' }],
  theorie: [
    { kop: 'Wie is wat?', tekst: 'De server bezit de data, de client vraagt ze op. Elke waarde is een attribuut met een handle, een UUID, permissies en de waarde zelf.' },
    { kop: 'Een voor een', tekst: 'ATT werkt strikt na elkaar: geen nieuwe vraag voor het antwoord er is. De server mag wel uit zichzelf melden.' },
  ],
  partijen: [{ naam: 'Client', icoon: 'telefoon', start: 'los' }, { naam: 'Server', icoon: 'chip', start: 'los' }],
  rust: ['los'], doelen: ['verbonden'],
  scenarios: [
    { naam: 'Lezen', doel: 'De smartphone vraagt de temperatuur op.', stappen: [verbonden,
      vraag('Read Request', 'handle temperatuur', 'De client noemt de handle van de karakteristiek die hij wil lezen.'),
      antwoord('Read Response', '21 graden', 'De server stuurt de waarde terug.')] },
    { naam: 'Schrijven', doel: 'De smartphone zet de led aan.', stappen: [verbonden,
      vraag('Write Request', 'handle led, 1', 'De client stuurt de handle en de nieuwe waarde.'),
      gebeurt('Server', 'led gaat aan', { hint: 'De server voert eerst uit.', uitleg: 'De server past de waarde aan, en het bord zet de led aan.' }),
      antwoord('Write Response', 'gelukt', 'De server bevestigt dat het schrijven gelukt is.')] },
    { naam: 'Notify', doel: 'De sensor meldt zelf elke nieuwe waarde.', stappen: [verbonden,
      vraag('Write Request', 'meldingen aan', 'De client zet eerst de meldingen voor deze karakteristiek aan.'),
      antwoord('Write Response', 'gelukt', 'Vanaf nu mag de server uit zichzelf sturen.'),
      gebeurt('Server', 'waarde verandert', { hint: 'Er moet eerst iets nieuws zijn.', uitleg: 'De temperatuur stijgt.' }),
      stuur('Server', 'Client', 'Notify', '22 graden', { hint: 'De client hoeft niets te vragen.', uitleg: 'De server duwt de waarde naar de client, zonder vraag.' })] },
    { naam: 'Niet toegelaten', doel: 'De client probeert een alleen-lezen waarde te overschrijven.', stappen: [verbonden,
      vraag('Write Request', 'temperatuur, 50', 'De client wil schrijven op de temperatuur.'),
      gebeurt('Server', 'kijkt permissies', { hint: 'De server controleert eerst of het mag.', uitleg: 'Bij dit attribuut staat alleen lezen toegelaten.' }),
      antwoord('Error Response', 'write not permitted', 'De server weigert. De waarde blijft wat ze was.')] },
  ],
};
