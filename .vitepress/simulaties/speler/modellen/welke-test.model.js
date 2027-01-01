const stuur = (van, naar, bericht, detail, uitleg, extra) => ({ van, naar, bericht, detail, uitleg, hint: 'Wie praat er nu met wie?', ...extra });
const gebeurt = (bij, gebeurtenis, uitleg, extra) => ({ bij, gebeurtenis, uitleg, hint: 'Wat gebeurt er nu?', ...extra });

const LAGEN = ['Unit', 'Integratie', 'API', 'Browser'];
const groen = (laag, uitleg) => gebeurt(laag, 'groen', uitleg, { toestand: { [laag]: 'groen' } });
const rood = (laag, uitleg) => gebeurt(laag, 'rood', uitleg, { toestand: { [laag]: 'rood' } });
const herstel = (laag) => gebeurt(laag, 'fix gevonden', 'De laagste rode test wijst aan waar je moet zoeken.');

const MODEL = {
  type: 'berichten',
  titel: 'Welke test vindt de fout?',
  intro: 'Een ongeldige actie moet geweigerd worden en de state mag niet veranderen. Loop door de lagen tot er een rood wordt.',
  bronnen: [{ naam: 'De cursus AI Operations', url: 'https://github.com/AlexanderDhoore/ai-operations' }],
  theorie: [
    { kop: 'Vier lagen', tekst: 'Unit: een module. Integratie: echte modules samen. API: de draaiende backend. Browser: wat de speler ziet.' },
    { kop: 'Veel kleine tests', tekst: 'Onderaan staan er meer omdat kleine tests goedkoop zijn. Het is geen quotum.' },
  ],
  partijen: LAGEN.map((naam) => ({ naam, icoon: naam === 'Browser' ? 'laptop' : 'chip', start: 'wacht' })),
  rust: ['wacht'], doelen: ['groen'],
  scenarios: [
    { naam: 'Regel is fout', doel: 'De grenswaarde wordt verkeerd beoordeeld.', stappen: [rood('Unit', 'De regel geeft niet "geweigerd" terug op de grenswaarde.'), herstel('Unit')] },
    { naam: 'Weigering genegeerd', doel: 'De handler past de state toch aan.', stappen: [
      groen('Unit', 'De regel zelf zegt correct "geweigerd".'), rood('Integratie', 'Handler en regel samen: de state is toch veranderd.'), herstel('Integratie')] },
    { naam: 'Foute routing', doel: 'Het request komt verkeerd aan.', stappen: [
      groen('Unit', 'De regel klopt.'), groen('Integratie', 'De handler klopt.'),
      rood('API', 'Antwoord en teruggelezen state kloppen niet: de fout zit in routing of decoding.'), herstel('API')] },
    { naam: 'Scherm liegt', doel: 'De frontend toont een fout als succes.', stappen: [
      groen('Unit', 'De regel klopt.'), groen('Integratie', 'De handler klopt.'), groen('API', 'De backend weigert correct.'),
      rood('Browser', 'Alleen hier zie je wat de speler te zien krijgt.')] },
  ],
};
