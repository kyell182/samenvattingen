const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const open = (wie) => stuur('Gebruiker', 'Portaal', 'opent', wie, { toestand: { Gebruiker: 'wacht' }, hint: 'Alles begint bij de gebruiker.', uitleg: 'De gebruiker opent de applicatie en heeft nog geen sessie.' });
const naarIdp = stuur('Portaal', 'Authentik', 'doorsturen', 'wie is dit?', { hint: 'De app controleert zelf geen wachtwoorden.', uitleg: 'De app laat het aanmelden over aan de identity provider.' });
const login = stuur('Gebruiker', 'Authentik', 'aanmelden', 'wachtwoord en MFA', { hint: 'Het wachtwoord gaat alleen naar Authentik.', uitleg: 'De gebruiker bewijst wie die is. Dat is authenticatie.' });
const kijkt = (uitslag, uitleg) => gebeurt('Authentik', uitslag, { hint: 'Na het aanmelden volgt de vraag of het mag.', uitleg });
const binnen = (uitleg) => stuur('Authentik', 'Portaal', 'toegelaten', 'code', { toestand: { Gebruiker: 'binnen' }, hint: 'Met een binding die past, mag de gebruiker door.', uitleg });
const geweigerd = (uitleg) => stuur('Authentik', 'Gebruiker', 'geweigerd', 'geen toegang', { toestand: { Gebruiker: 'geweigerd' }, hint: 'De app krijgt niets te zien.', uitleg });

const MODEL = {
  type: 'scene',
  titel: 'Wie mag in het portaal?',
  intro: 'De applicatie Portaal is gebonden aan de groep vdl-employees. Volg wie binnenraakt. Vereenvoudigd: de stappen van OIDC staan bij de flow zelf.',
  bronnen: [{ naam: 'Authentik: bindings', url: 'https://docs.goauthentik.io/add-secure-apps/bindings-overview/' }],
  theorie: [
    { kop: 'Twee vragen', tekst: 'Authenticatie: wie ben je? Autorisatie: mag je in deze applicatie?' },
    { kop: 'Binding', tekst: 'Een groep geeft pas toegang met een binding. Zonder binding mag standaard elke aangemelde gebruiker erin.' },
  ],
  partijen: [{ naam: 'Gebruiker', icoon: 'gebruiker', start: 'buiten' }, { naam: 'Authentik', figuur: 'server', icoon: 'database', start: 'klaar' }, { naam: 'Portaal', icoon: 'server', start: 'klaar' }],
  rust: ['buiten', 'klaar'], doelen: ['binnen'],
  scenarios: [
    { naam: 'Sam', doel: 'Sam zit in vdl-employees.', stappen: [open('Sam'), naarIdp, login,
      kijkt('groep past', 'Sam is lid van de gebonden groep.'), binnen('Authentik stuurt Sam met een code terug naar de app.')] },
    { naam: 'Noa', doel: 'Noa is extern en zit enkel in vdl-partners.', stappen: [open('Noa'), naarIdp, login,
      kijkt('groep past niet', 'Noa is aangemeld, maar geen lid van de gebonden groep.'), geweigerd('Aanmelden lukte, toegang niet.')] },
    { naam: 'Sam uitgeschakeld', doel: 'Het account van Sam is uitgeschakeld.', stappen: [open('Sam'), naarIdp, login,
      kijkt('account uit', 'Sam staat nog in de groep, maar het account is uitgeschakeld.'), geweigerd('Een uitgeschakeld account kan niet aanmelden.')] },
    { naam: 'Binding vergeten', doel: 'Niemand heeft de groep aan het portaal gebonden.', stappen: [open('Noa'), naarIdp, login,
      kijkt('geen binding', 'Er is geen regel om te controleren.'), binnen('Noa raakt binnen. Daarom test je altijd iemand die geweigerd moet worden.')] },
  ],
};
