const roept = (naar, uitleg, extra) => ({ naar, uitleg, ...extra });
const doet = (titel, uitleg, extra) => ({ titel, uitleg, gegeven: true, ...extra });

const START = [
  roept('onCreate', 'De activity wordt aangemaakt: hier bouw je het scherm op.'),
  roept('onStart', 'Het scherm wordt zichtbaar.'),
  roept('onResume', 'Het scherm staat vooraan en reageert op tikken.'),
];
const WEG = [
  roept('onPause', 'Iets neemt de voorgrond. Doe hier enkel kort werk.'),
  roept('onStop', 'Het scherm is niet meer zichtbaar.', { hint: 'Na onPause verdwijnt het scherm ook uit beeld.' }),
];
const BEWAAR = roept('onSaveInstanceState', 'Android vraagt je om te bewaren wat je later terug wil.',
  { hint: 'Android weet niet of het scherm terugkomt, en vraagt je eerst iets te doen.' });
const WEG_DOOR_DRAAIEN = roept('onDestroy', 'De oude activity wordt vernietigd.',
  { hint: 'Bij draaien blijft het oude object niet bestaan.', waarden: { 'Punten op het scherm': '-' } });

const draaien = (bewaard) => [
  doet('Je draait het scherm', 'Android maakt daarvoor een nieuwe activity.'),
  ...WEG,
  bewaard ? { ...BEWAAR, uitleg: 'Je stopt de 3 punten in de Bundle.', waarden: { 'In de Bundle': '3' } }
    : { ...BEWAAR, uitleg: 'Je bewaart zelf niets in de Bundle.' },
  WEG_DOOR_DRAAIEN,
  { ...START[0], waarden: { 'Punten op het scherm': bewaard ? '3' : '0' },
    uitleg: bewaard ? 'Een nieuwe activity. Ze leest de 3 punten uit de Bundle.' : 'Een nieuwe activity: de variabele begint weer op 0.' },
  ...START.slice(1),
];

const MODEL = {
  type: 'toestanden',
  titel: 'De lifecycle van een activity',
  intro: 'Een app telt punten. Kies wat de gebruiker doet, volg welke methodes Android oproept en doe het daarna zelf.',
  bronnen: [{ naam: 'Android: de lifecycle van een activity', url: 'https://developer.android.com/guide/components/activities/activity-lifecycle' }],
  theorie: [
    { kop: 'Wat is de lifecycle?', tekst: 'Jij maakt een activity niet zelf aan en gooit ze niet zelf weg: Android doet dat en roept telkens een methode van je activity op.' },
    { kop: 'Drie paren', tekst: 'onCreate en onDestroy omvatten het bestaan, onStart en onStop de zichtbaarheid, onResume en onPause of de gebruiker ermee kan werken.' },
    { kop: 'Gegevens bewaren', tekst: 'Een gewone variabele verdwijnt met de activity. Wat je in de Bundle stopt, krijgt de nieuwe activity terug.' },
  ],
  breedte: 420, hoogte: 262,
  toestanden: [
    { id: 'onCreate', soort: 'op', x: 62, y: 55 }, { id: 'onSaveInstanceState', soort: 'zij', x: 210, y: 55 }, { id: 'onDestroy', soort: 'einde', x: 358, y: 55 },
    { id: 'onStart', soort: 'op', x: 62, y: 140 }, { id: 'onRestart', soort: 'zij', x: 210, y: 140 }, { id: 'onStop', soort: 'af', x: 358, y: 140 },
    { id: 'onResume', soort: 'op', x: 62, y: 225 }, { id: 'onPause', soort: 'af', x: 358, y: 225 },
  ],
  overgangen: [
    ['onCreate', 'onStart'], ['onStart', 'onResume'],
    ['onResume', 'onPause', { verschuif: -9 }], ['onPause', 'onResume', { verschuif: 9, stippel: true }],
    ['onPause', 'onStop'], ['onStop', 'onDestroy'], ['onRestart', 'onStart', { stippel: true }],
    ['onStop', 'onSaveInstanceState', { stippel: true }], ['onSaveInstanceState', 'onDestroy', { stippel: true }],
    ['onSaveInstanceState', 'onRestart', { stippel: true }], ['onDestroy', 'onCreate', { boog: -34, stippel: true }],
  ],
  notities: [
    { x: 210, y: 27, tekst: 'opnieuw' }, { x: 108, y: 185, tekst: 'opstarten' }, { x: 312, y: 185, tekst: 'afsluiten' },
    { x: 210, y: 205, tekst: 'iets komt ervoor' }, { x: 210, y: 248, tekst: 'weer vrij' },
  ],
  waarden: { 'Punten op het scherm': '3', 'In de Bundle': 'niets' },
  scenarios: [
    { naam: 'Openen en sluiten', doel: 'De gebruiker opent de app en sluit ze weer af.',
      stappen: [doet('Je opent de app', 'Er bestaat nog geen activity.', { waarden: { 'Punten op het scherm': '0' } }), ...START,
        doet('Je sluit de app', 'De activity mag weg.'), ...WEG, roept('onDestroy', 'De activity wordt opgeruimd.')] },
    { naam: 'Melding ervoor', doel: 'Een dialoogvenster schuift voor de app; ze blijft deels zichtbaar.', start: 'onResume',
      stappen: [doet('Er verschijnt een melding', 'De app is nog half zichtbaar.'), WEG[0],
        doet('Je sluit de melding', 'De app komt weer vrij.'), { ...START[2], hint: 'Het scherm was nooit weg.' }] },
    { naam: 'Naar huis en terug', doel: 'De gebruiker drukt op Home en keert later terug.', start: 'onResume',
      stappen: [doet('Je drukt op Home', 'Het startscherm komt ervoor.'), ...WEG, BEWAAR,
        doet('Je keert terug', 'De activity bestond nog.'),
        roept('onRestart', 'De bestaande activity komt terug.', { hint: 'Het object bestaat nog, dus geen onCreate.' }), ...START.slice(1)] },
    { naam: 'Draaien, niets bewaard', doel: 'Het scherm draait en de app bewaart niets.', start: 'onResume', stappen: draaien(false) },
    { naam: 'Draaien, wel bewaard', doel: 'Het scherm draait en de app bewaart de punten in de Bundle.', start: 'onResume', stappen: draaien(true) },
  ],
};
