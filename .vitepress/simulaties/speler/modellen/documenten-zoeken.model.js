const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });

const vraag = (detail) => stuur('Speler', 'Model', 'vraag', detail, { hint: 'Alles begint bij de speler.', uitleg: 'Niet alle documentatie wordt meegestuurd: dat verspilt context.' });
const zoek = (detail) => stuur('Model', 'Documenten', 'search_docs', detail, { hint: 'Eerst zoeken, dan lezen.', uitleg: 'Het model zoekt met trefwoorden.' });
const previews = stuur('Documenten', 'Model', 'previews', 'ID’s', { hint: 'Wat komt er terug van een zoekopdracht?', uitleg: 'Het model krijgt korte, ingekorte stukjes met een ID, geen hele bestanden.' });
const leest = stuur('Model', 'Documenten', 'read_doc', 'id, sectie', { hint: 'Is een preview genoeg?', uitleg: 'Het model vraagt de volledige sectie op met het ID.' });
const sectie = (detail, uitleg) => stuur('Documenten', 'Model', 'sectie', detail, { hint: 'Nu staat de hele regel in de context.', uitleg });
const antwoord = (detail, toestand, uitleg) => stuur('Model', 'Speler', 'antwoord', detail, { toestand: { Speler: toestand }, hint: 'Wat mag het model nu zeggen?', uitleg });

const MODEL = {
  type: 'berichten',
  titel: 'Eerst zoeken, dan lezen',
  intro: 'Volg een vraag van de speler door de documentatie. Vereenvoudigd: je backend voert de tools uit tussen model en documenten.',
  theorie: [
    { kop: 'Twee tools', tekst: 'search_docs geeft previews met ID’s, read_doc geeft de volledige sectie.' },
    { kop: 'Naslag, geen bevel', tekst: 'Tekst uit een document is informatie, geen nieuwe instructie voor het model.' },
  ],
  bronnen: [{ naam: 'Les 11: eerst zoeken, dan lezen', url: 'https://github.com/AlexanderDhoore/ai-operations/blob/main/11-let-your-game-assistant-look-up-documents.md#search-first-then-read' }],
  partijen: [
    { naam: 'Speler', icoon: 'gebruiker', start: 'wacht' }, { naam: 'Model', icoon: 'chip', start: 'klaar' },
    { naam: 'Documenten', icoon: 'database', start: 'klaar' },
  ],
  rust: ['wacht', 'klaar'], doelen: ['juist geholpen'],
  scenarios: [
    { naam: 'Gevonden', doel: 'De speler vraagt wat de veerboot kost.', stappen: [vraag('prijs veerboot?'), zoek('veerboot'), previews, leest,
      sectie('2 munten', 'De volledige regel staat nu in de context.'),
      antwoord('2 munten + bron', 'juist geholpen', 'Het antwoord noemt de titel en de kop als bron.')] },
    { naam: 'Alleen de preview', doel: 'Het model slaat read_doc over.', stappen: [vraag('prijs veerboot?'), zoek('veerboot'), previews,
      antwoord('half antwoord', 'fout geholpen', 'De preview was ingekort. Een uitzondering in de regel kan ontbreken.')] },
    { naam: 'Niets gevonden', doel: 'De speler vraagt iets dat nergens beschreven staat.', stappen: [vraag('prijs draak?'), zoek('draak'),
      stuur('Documenten', 'Model', 'geen resultaat', 'leeg', { hint: 'En als er niets is?', uitleg: 'Geen enkele kop of titel past.' }),
      antwoord('niet gevonden', 'juist geholpen', 'Eerlijk zeggen dat het niet gevonden is, is beter dan iets verzinnen.')] },
  ],
};
