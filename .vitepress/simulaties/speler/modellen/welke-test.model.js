const veilig = (tekst) => tekst.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (regels) => `<pre>${veilig(regels.join('\n'))}</pre>`;

const LAGEN = ['Unittest op de regel', 'Integratietest: handler + regel', 'API-test op POST /zet', 'Browsertest'];

const laagVraag = (regel, uitleg) => ({
  titel: 'Goedkoopste test die de fout vangt', vraag: 'Welke goedkoopste test vangt deze fout?',
  regel, fouten: LAGEN.filter((laag) => laag !== regel), uitleg,
  hint: 'Welke code moet de test echt uitvoeren om de foute regel te raken? Neem niet meer dan dat.',
});

const MODEL = {
  type: 'rekenen',
  start: 'proberen',
  titel: 'Welke test vindt de fout?',
  intro: 'In elke situatie zit een fout in de code van een spel. Kies de goedkoopste test die ze vangt en wat die test moet nakijken.',
  bronnen: [{ naam: 'Les 14: de testpiramide', url: 'https://github.com/AlexanderDhoore/ai-operations/blob/main/14-test-your-backend.md#understand-the-test-pyramid' }],
  theorie: [
    { kop: 'Goedkoop eerst', tekst: 'Een unittest is sneller en wijst preciezer dan een browsertest. Ga pas een laag hoger als de fout in code zit die de lagere laag niet uitvoert.' },
    { kop: 'Controleer ook wat niet mag veranderen', tekst: 'Bij een geweigerde actie is het antwoord maar de helft: de toestand moet gelijk blijven. Een test die enkel het antwoord leest, kan groen zijn terwijl het bord toch is aangepast.' },
  ],
  scenarios: [
    {
      naam: 'Rand van het bord', doel: 'De geldige posities zijn 0 tot en met BREEDTE - 1.',
      gegevens: [code(['function isBinnenBord(x) {', '  return x >= 0 && x <= BREEDTE;', '}'])],
      stappen: [
        laagVraag(LAGEN[0], 'De fout zit in de regel zelf. Daarvoor is geen server of browser nodig.'),
        {
          titel: 'Invoer die de fout toont', vraag: 'Met welke invoer wordt die test rood?',
          regel: 'isBinnenBord(BREEDTE) moet false geven',
          fouten: ['isBinnenBord(0) moet true geven', 'isBinnenBord(BREEDTE - 1) moet true geven', 'isBinnenBord(-5) moet false geven'],
          uitleg: 'Alleen precies op de grens geeft <= een ander antwoord dan <. De andere drie testen zijn ook met de fout groen.',
          hint: 'Bij welke waarde geven < en <= een verschillend antwoord?',
        },
      ],
    },
    {
      naam: 'Bezet vak', doel: 'Deze test is groen: assert.equal(verwerkZet(state, zetOpBezetVak), "geweigerd")',
      gegevens: [code(['function verwerkZet(state, zet) {', '  const mag = magZetten(state, zet);', '  state.bord[zet.x] = zet.speler;', '  return mag ? "ok" : "geweigerd";', '}'])],
      stappen: [
        laagVraag(LAGEN[1], 'De regel magZetten klopt, dus haar unittest blijft groen. De handler doet er niets mee: je moet handler en regel samen uitvoeren.'),
        {
          titel: 'Wat de groene test mist', vraag: 'De test hierboven is groen. Welke controle ontbreekt?',
          regel: 'state.bord is na de zet gelijk aan ervoor',
          fouten: ['magZetten geeft false voor een bezet vak', 'het antwoord is van het type string', 'verwerkZet gooit geen fout'],
          uitleg: 'Het antwoord "geweigerd" klopt, maar de steen van de andere speler is al overschreven. Alleen de toestand verraadt dat.',
          hint: 'Wat gebeurt er op de derde regel, ook als de zet niet mag?',
        },
      ],
    },
    {
      naam: 'Verkeerd veld', doel: 'De client stuurt { x, y, speler }. Regel en handler zijn juist.',
      gegevens: [code(['app.post("/zet", (req, res) => {', '  const zet = { x: req.body.y, speler: req.body.speler };', '  res.json(verwerkZet(state, zet));', '});'])],
      stappen: [
        laagVraag(LAGEN[2], 'De fout zit in het uitlezen van het request. Alleen een test die echt een request stuurt, komt daar langs.'),
        {
          titel: 'Hoe je ze zeker ziet', vraag: 'Welk request maakt de fout zichtbaar?',
          regel: 'x = 2 en y = 5 sturen, dan nakijken dat vak 2 bezet is',
          fouten: ['x = 3 en y = 3 sturen, dan nakijken dat vak 3 bezet is', 'x = 2 en y = 5 sturen, dan status 200 nakijken', 'een leeg request sturen en een fout verwachten'],
          uitleg: 'Met x gelijk aan y valt de verwisseling niet op, en de status is ook bij het verkeerde vak 200. Kies verschillende waarden en lees de toestand terug.',
          hint: 'Bij welke waarden levert x en y verwisselen geen verschil op?',
        },
      ],
    },
    {
      naam: 'Scherm liegt', doel: 'De server weigert de zet correct met status 409.',
      gegevens: [code(['const antwoord = await fetch("/zet", opties);', 'tekenSteen(zet);'])],
      stappen: [
        laagVraag(LAGEN[3], 'De server doet alles goed, dus elke test aan de serverkant is groen. De fout bestaat alleen in wat de speler ziet.'),
        {
          titel: 'Wat de test nakijkt', vraag: 'Wat moet de browsertest nakijken na een zet op een bezet vak?',
          regel: 'er verschijnt geen nieuwe steen en de speler ziet de weigering',
          fouten: ['de server antwoordt met status 409', 'de pagina geeft geen fout in de console', 'de knop is aangeklikt'],
          uitleg: 'fetch geeft bij status 409 gewoon een antwoord en gooit niets. Zonder controle op antwoord.ok tekent de client de steen toch.',
          hint: 'Wat de server antwoordt, is al getest. Wat kan alleen de browser tonen?',
        },
      ],
    },
  ],
};
