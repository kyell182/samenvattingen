const roept = (naar, uitleg, extra) => ({ naar, uitleg, ...extra });
const doet = (titel, uitleg, extra) => ({ titel, uitleg, gegeven: true, ...extra });
const teller = (creates, starts) => ({ 'onCreate gelopen': `${creates} x`, 'onStartCommand gelopen': `${starts} x` });

const gestart = [
  doet('Je roept startService aan', 'De service bestaat nog niet.'),
  roept('onCreate', 'De service wordt een keer aangemaakt.', { waarden: teller(1, 0), hint: 'Ze moet eerst bestaan.' }),
  roept('onStartCommand', 'Hier begint de opdracht.', { waarden: teller(1, 1), hint: 'Er werd gestart, niet gebonden.' }),
  roept('draait', 'De service blijft leven tot iemand haar stopt.'),
];
const nogEens = (keer) => [
  doet(`Je roept startService voor de ${keer}e keer aan`, 'De service bestaat al.'),
  roept('onStartCommand', 'Enkel onStartCommand loopt opnieuw.', { waarden: { 'onStartCommand gelopen': `${keer} x` }, hint: 'Er is maar een instantie.' }),
  roept('draait', 'Nog steeds dezelfde service.'),
];
const opruimen = roept('onDestroy', 'De service wordt opgeruimd.', { hint: 'Niemand heeft haar nog nodig.' });

const MODEL = {
  type: 'toestanden',
  titel: 'De lifecycle van een service',
  intro: 'Kies hoe de app de service gebruikt, volg de callbacks en speel het daarna zelf na.',
  bronnen: [{ naam: 'Android: services', url: 'https://developer.android.com/develop/background-work/services' }],
  theorie: [
    { kop: 'Gestart', tekst: 'startService geeft een opdracht. De service stopt pas na stopService of stopSelf.' },
    { kop: 'Gebonden', tekst: 'bindService geeft een verbinding om de service aan te sturen. Ze verdwijnt na de laatste unbind.' },
    { kop: 'Allebei', tekst: 'Een service die gestart en gebonden is, verdwijnt pas na stoppen en unbinden.' },
  ],
  breedte: 420, hoogte: 310,
  toestanden: [
    { id: 'niet', naam: 'Bestaat niet', x: 210, y: 30 }, { id: 'onCreate', soort: 'op', x: 210, y: 95 },
    { id: 'onStartCommand', soort: 'op', x: 70, y: 150 }, { id: 'onBind', soort: 'zij', x: 350, y: 150 },
    { id: 'draait', naam: 'Draait', soort: 'op', x: 210, y: 200 },
    { id: 'onDestroy', soort: 'einde', x: 210, y: 278 }, { id: 'onUnbind', soort: 'af', x: 350, y: 250 },
  ],
  overgangen: [
    ['niet', 'onCreate'], ['onCreate', 'onStartCommand'], ['onCreate', 'onBind'],
    ['onStartCommand', 'draait', { verschuif: 8 }], ['draait', 'onStartCommand', { verschuif: 8, stippel: true }],
    ['onBind', 'draait', { verschuif: 8 }], ['draait', 'onBind', { verschuif: 8, stippel: true }],
    ['draait', 'onUnbind', { verschuif: 8 }], ['onUnbind', 'draait', { verschuif: 8, stippel: true }],
    ['draait', 'onDestroy'], ['onUnbind', 'onDestroy'],
  ],
  waarden: teller(0, 0),
  scenarios: [
    { naam: 'Starten en stoppen', doel: 'De app start een download; de service stopt zichzelf.', start: 'niet', stappen: [
      ...gestart, doet('De service roept stopSelf aan', 'Het werk is klaar.'), opruimen] },
    { naam: 'Drie keer starten', doel: 'Wat gebeurt er als je een draaiende service nog eens start?', start: 'niet', stappen: [
      ...gestart, ...nogEens(2), ...nogEens(3), doet('Je roept stopService aan', 'Een keer stoppen volstaat.'), opruimen] },
    { naam: 'Gebonden', doel: 'Een activity bindt om de service aan te sturen.', start: 'niet', stappen: [
      doet('Je roept bindService aan', 'De service bestaat nog niet.'),
      roept('onCreate', 'De service wordt aangemaakt.', { waarden: teller(1, 0) }),
      roept('onBind', 'De service geeft een IBinder terug.', { hint: 'Er werd gebonden, niet gestart.' }),
      roept('draait', 'De activity kan nu methodes van de service aanroepen.'),
      doet('Je roept unbindService aan', 'De laatste verbinding valt weg.'),
      roept('onUnbind', 'Niemand is nog verbonden.'), opruimen] },
    { naam: 'Gestart en gebonden', doel: 'Waarom blijft de service leven na unbind?', start: 'niet', stappen: [
      ...gestart, doet('Je roept bindService aan', 'De service draait al.'),
      roept('onBind', 'Geen nieuwe onCreate: enkel onBind.', { hint: 'Ze bestaat al.' }), roept('draait', 'Gestart en gebonden.'),
      doet('Je roept unbindService aan', 'De activity laat los.'), roept('onUnbind', 'De verbinding is weg.'),
      roept('draait', 'Ze is ook gestart, dus blijft ze leven.', { hint: 'startService is nog niet ongedaan gemaakt.' }),
      doet('Je roept stopService aan', 'Nu is er geen reden meer om te blijven.'), opruimen] },
  ],
};
