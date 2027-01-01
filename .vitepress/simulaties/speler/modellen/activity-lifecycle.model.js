const roept = (naar, uitleg, extra) => ({ naar, uitleg, ...extra });
const doet = (titel, uitleg, extra) => ({ titel, uitleg, gegeven: true, ...extra });

const START = [
  roept('onCreate', 'De activity wordt aangemaakt: hier bouw je het scherm op.'),
  roept('onStart', 'Het scherm wordt zichtbaar.'),
  roept('onResume', 'Het scherm staat vooraan en reageert op tikken.'),
  roept('Running', 'De activity staat bovenaan de stapel en wacht op de gebruiker.', { gegeven: true }),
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
    : { ...BEWAAR, uitleg: 'Android roept dit altijd op bij draaien, ook als jij niets toevoegt. Je code zet hier geen punten in de Bundle, dus ze gaan verloren.' },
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
  // Dezelfde indeling als de tekening in les 3: de kolom omlaag, met de terugwegen opzij.
  breedte: 450, hoogte: 480,
  toestanden: [
    { id: 'onCreate', sub: 'layout laden', soort: 'zij', x: 200, y: 30 },
    { id: 'onStart', sub: 'zichtbaar', soort: 'op', x: 200, y: 90 },
    { id: 'onResume', sub: 'klaar voor invoer', soort: 'op', x: 200, y: 150 },
    { id: 'Running', sub: 'bovenaan de stapel', soort: 'af', x: 200, y: 210 },
    { id: 'onPause', sub: 'andere komt voor', x: 200, y: 270 },
    { id: 'onStop', sub: 'onzichtbaar', x: 200, y: 330 },
    { id: 'onDestroy', sub: 'weg', soort: 'einde', x: 200, y: 450 },
    { id: 'onRestart', sub: 'terug zichtbaar', soort: 'zij', x: 358, y: 210 },
    { id: 'onSaveInstanceState', sub: 'bewaren', soort: 'zij', x: 358, y: 390 },
  ],
  overgangen: [
    ['onCreate', 'onStart'], ['onStart', 'onResume'], ['onResume', 'Running'], ['Running', 'onPause'],
    ['onPause', 'onStop'], ['onStop', 'onDestroy'],
    ['onPause', 'onResume', { via: [[100, 270], [100, 150]] }],
    ['onStop', 'onRestart', { via: [[358, 330]] }], ['onRestart', 'onStart', { via: [[358, 90]] }],
    ['onStop', 'onSaveInstanceState', { via: [[230, 390]], stippel: true }],
    ['onSaveInstanceState', 'onDestroy', { via: [[358, 450]], stippel: true }],
    ['onSaveInstanceState', 'onRestart', { via: [[436, 390], [436, 210]], stippel: true }],
    ['onDestroy', 'onCreate', { via: [[30, 450], [30, 30]], stippel: true }],
  ],
  notities: [
    { x: 86, y: 58, tekst: 'draaien:' }, { x: 86, y: 72, tekst: 'opnieuw onCreate' },
    { x: 66, y: 203, tekst: 'terug' }, { x: 66, y: 217, tekst: 'vooraan' },
  ],
  waarden: { 'Punten op het scherm': '3', 'In de Bundle': 'niets' },
  scenarios: [
    { naam: 'Openen en sluiten', doel: 'De gebruiker opent de app en sluit ze weer af.',
      stappen: [doet('Je opent de app', 'Er bestaat nog geen activity.', { waarden: { 'Punten op het scherm': '0' } }), ...START,
        doet('Je sluit de app', 'De activity mag weg.'), ...WEG, roept('onDestroy', 'De activity wordt opgeruimd.')] },
    { naam: 'Melding ervoor', doel: 'Een dialoogvenster schuift voor de app; ze blijft deels zichtbaar.', start: 'Running',
      stappen: [doet('Er verschijnt een melding', 'De app is nog half zichtbaar.'), WEG[0],
        doet('Je sluit de melding', 'De app komt weer vrij.'), { ...START[2], hint: 'Het scherm was nooit weg.' }, START[3]] },
    { naam: 'Naar huis en terug', doel: 'De gebruiker drukt op Home en keert later terug.', start: 'Running',
      stappen: [doet('Je drukt op Home', 'Het startscherm komt ervoor.'), ...WEG, BEWAAR,
        doet('Je keert terug', 'De activity bestond nog.'),
        roept('onRestart', 'De bestaande activity komt terug.', { hint: 'Het object bestaat nog, dus geen onCreate.' }), ...START.slice(1)] },
    { naam: 'Draaien, punten niet bewaard', doel: 'Het scherm draait en je code zet de punten niet in de Bundle.', start: 'Running', stappen: draaien(false) },
    { naam: 'Draaien, punten wel bewaard', doel: 'Het scherm draait en de app bewaart de punten in de Bundle.', start: 'Running', stappen: draaien(true) },
  ],
};
