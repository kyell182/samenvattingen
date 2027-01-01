const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const start = (modus, uitleg) => gebeurt('Laptop', `VPN aan, ${modus}`, { toestand: { Laptop: modus }, uitleg, hint: 'Eerst staat de VPN aan.' });
const split = start('split', 'Alleen het bedrijfsnetwerk gaat door de tunnel.');
const full = start('full', 'De default route gaat door de tunnel: alles loopt via het bedrijf.');
const intranet = stuur('Laptop', 'Gateway', 'intranet', 'in de tunnel', { hint: 'Het intranet zit achter de gateway.', uitleg: 'Het verkeer is versleuteld tot aan de gateway van het bedrijf.' });
const viaBedrijf = stuur('Laptop', 'Gateway', 'video', 'in de tunnel', { hint: 'Bij full tunnel gaat ook internet eerst naar het bedrijf.', uitleg: 'Ook gewoon internetverkeer gaat eerst naar het bedrijf.' });

const MODEL = {
  type: 'berichten',
  titel: 'Full tunnel of split tunnel',
  intro: 'Volg welke weg het verkeer van een laptop neemt, en wat er gebeurt als de uitgang van het bedrijf wegvalt.',
  bronnen: [{ naam: 'Wikipedia: split tunneling', url: 'https://en.wikipedia.org/wiki/Split_tunneling' }],
  theorie: [
    { kop: 'Default route', tekst: '0.0.0.0/0 vangt alles wat nergens anders past, vooral internet. Gaat die door de VPN, dan is het full tunnel.' },
    { kop: 'Afweging', tekst: 'Full tunnel geeft centrale controle maar een omweg. Split tunnel is korter, maar het bedrijf filtert je internet niet.' },
  ],
  partijen: [{ naam: 'Laptop', icoon: 'laptop', start: 'geen VPN' }, { naam: 'Gateway', icoon: 'router', start: 'online' }, { naam: 'Website', icoon: 'globe', start: 'online' }],
  rust: ['geen VPN', 'online'], doelen: ['split', 'full'],
  scenarios: [
    { naam: 'Split', doel: 'Intranet en een videogesprek tegelijk.', stappen: [split, intranet,
      stuur('Laptop', 'Website', 'video', 'eigen lijn', { hint: 'Bij split gaat internet niet door de tunnel.', uitleg: 'Het videogesprek gaat rechtstreeks over de lokale internetlijn.' })] },
    { naam: 'Full', doel: 'Hetzelfde videogesprek bij full tunnel.', stappen: [full, viaBedrijf,
      stuur('Gateway', 'Website', 'video', 'adres bedrijf', { hint: 'De gateway stuurt het verder.', uitleg: 'De website ziet het publieke adres van het bedrijf, niet dat van je lijn.' })] },
    { naam: 'Full, uitgang weg', doel: 'De internetlijn van het bedrijf valt uit.', stappen: [full, viaBedrijf,
      stuur('Gateway', 'Website', 'video', 'lijn stuk', { verloren: true, hint: 'De gateway probeert het nog door te sturen.', uitleg: 'De gateway raakt niet meer naar buiten.' }),
      gebeurt('Laptop', 'surfen lukt niet', { toestand: { Laptop: 'geen web' }, hint: 'Alle internet liep langs die uitgang.', uitleg: 'Ook gewoon surfen werkt niet meer.' })] },
    { naam: 'Split, uitgang weg', doel: 'Dezelfde storing bij split tunnel.', stappen: [split,
      gebeurt('Gateway', 'lijn valt uit', { toestand: { Gateway: 'offline' }, hint: 'De storing zit bij het bedrijf.', uitleg: 'Het intranet is nu onbereikbaar van buiten.' }),
      stuur('Laptop', 'Website', 'surfen', 'eigen lijn', { hint: 'Internet loopt niet via het bedrijf.', uitleg: 'Gewoon surfen blijft werken over je eigen lijn.' })] },
  ],
};
