const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const verzoek = (host, uitleg) => stuur('Client', 'Proxy', 'GET /', `Host: ${host}`, { toestand: { Client: 'wacht' }, hint: 'De client praat alleen met de proxy.', uitleg });
const kiest = (gebeurtenis, uitleg) => gebeurt('Proxy', gebeurtenis, { hint: 'De proxy moet eerst een route kiezen.', uitleg });
const antwoord = (code, detail, toestand, uitleg) => stuur('Proxy', 'Client', code, detail, { toestand: { Client: toestand }, hint: 'De client krijgt altijd antwoord van de proxy.', uitleg });
const door = (detail, extra) => stuur('Proxy', 'Backend', 'GET /', detail, { hint: 'De proxy opent een eigen verbinding naar de backend.', ...extra });

const tlsHint = 'Voor er een verzoek kan reizen, moet de verbinding versleuteld zijn.';
const beveiligen = [
  stuur('Client', 'Proxy', 'ClientHello', 'SNI: helpdesk', { extra: true, hint: tlsHint, uitleg: 'De client begint TLS en noemt de naam die hij zoekt (SNI), zodat de proxy het juiste certificaat kiest.' }),
  stuur('Proxy', 'Client', 'certificaat', 'TLS', { extra: true, hint: tlsHint, uitleg: 'De client controleert of het certificaat bij de naam hoort en van een vertrouwde uitgever komt. TLS eindigt bij de proxy.' }),
];

const MODEL = {
  type: 'scene',
  titel: 'Wat doet een reverse proxy met een verzoek?',
  intro: 'Volg een verzoek via de proxy, ook als het misloopt, en speel het daarna zelf na.',
  bronnen: [{ naam: 'Traefik: routers', url: 'https://doc.traefik.io/traefik/routing/routers/' }],
  theorie: [
    { kop: 'Host-header', tekst: 'Alle namen wijzen naar de proxy. De Host-header zegt welke applicatie bedoeld is.' },
    { kop: '404 of 502', tekst: '404 van de proxy: geen route past. 502: de route past, maar de backend geeft geen geldig antwoord.' },
    { kop: 'TLS', tekst: 'De proxy heeft het certificaat. Achter de proxy kan het verkeer gewoon HTTP zijn, op een intern netwerk. De handshake is vereenvoudigd.' },
    { kop: 'Afschermen', tekst: 'De backend hoort niet rechtstreeks bereikbaar te zijn.' },
  ],
  partijen: [{ naam: 'Client', icoon: 'laptop', start: 'klaar' }, { naam: 'Proxy', figuur: 'server', icoon: 'router', start: 'luistert' }, { naam: 'Backend', icoon: 'server', start: 'poort 80' }],
  rust: ['klaar', 'luistert', 'poort 80'], doelen: ['pagina'],
  scenarios: [
    { naam: 'Juiste naam', doel: 'De gebruiker vraagt de helpdesk via HTTPS.', stappen: [
      ...beveiligen,
      verzoek('helpdesk', 'DNS bracht de client bij de proxy. De naam zit in de Host-header.'),
      kiest('route gevonden', 'De regel voor helpdesk past.'),
      door('X-Forwarded-For', { uitleg: 'De proxy geeft het adres van de echte client mee.' }),
      stuur('Backend', 'Proxy', '200 OK', 'helpdesk', { hint: 'Eerst antwoordt de backend.', uitleg: 'De backend antwoordt aan de proxy.' }),
      antwoord('200 OK', 'helpdesk', 'pagina', 'De proxy geeft het antwoord door.')] },
    { naam: 'Onbekende naam', doel: 'Iemand vraagt een naam waarvoor geen route bestaat.', stappen: [
      verzoek('geheim', 'De client stuurt zelf een naam mee.'),
      kiest('geen route', 'Geen enkele regel past, en er is geen catch-all naar een interne app.'),
      antwoord('404', 'geen route', 'fout', 'Het verzoek raakt geen enkele backend.')] },
    { naam: 'Verkeerde poort', doel: 'De proxy is ingesteld op poort 8088, de app luistert op 80.', stappen: [
      verzoek('helpdesk', 'Het verzoek komt goed bij de proxy aan.'),
      kiest('route gevonden', 'Naam en route kloppen.'),
      door('naar poort 8088', { verloren: true, uitleg: 'Op die poort luistert niemand.' }),
      antwoord('502', 'Bad Gateway', 'fout', 'De proxy krijgt geen geldig antwoord van de backend.')] },
    { naam: 'Omweg dicht', doel: 'Iemand probeert de proxy over te slaan.', stappen: [
      stuur('Client', 'Backend', 'GET /', 'rechtstreeks', { verloren: true, toestand: { Client: 'wacht' }, hint: 'De proxy wordt hier overgeslagen.', uitleg: 'De backend heeft geen gepubliceerde poort en de firewall laat dit niet door.' }),
      gebeurt('Client', 'geen verbinding', { toestand: { Client: 'fout' }, hint: 'Het verzoek kwam nooit aan.', uitleg: 'Zo hoort het: de negatieve test slaagt.' })] },
  ],
};
