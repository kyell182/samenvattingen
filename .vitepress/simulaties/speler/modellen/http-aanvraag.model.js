const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const vraag = (bericht, detail, uitleg) => stuur('Browser', 'Server', bericht, detail, { toestand: { Browser: 'wacht' }, hint: 'De browser vraagt, de server antwoordt.', uitleg });
const antwoord = (bericht, detail, uitleg, extra) => stuur('Server', 'Browser', bericht, detail, { toestand: { Browser: 'toont' }, hint: 'Op elk verzoek komt een antwoord.', uitleg, ...extra });

const DNS_HINT = 'De browser kent alleen de naam. Wat heeft hij nodig om te verbinden?';
const TCP_HINT = 'HTTP reist over een TCP-verbinding. Is die er al?';
const verbinden = [
  stuur('Browser', 'DNS', 'bord?', 'A-record', { extra: true, toestand: { Browser: 'zoekt' }, hint: DNS_HINT, uitleg: 'Een verbinding maak je met een IP-adres, niet met een naam. De browser vraagt het eerst aan DNS.' }),
  stuur('DNS', 'Browser', '192.168.0.10', 'TTL 300 s', { extra: true, hint: DNS_HINT, uitleg: 'Het antwoord mag 300 seconden onthouden worden, zodat niet elk verzoek opnieuw naar DNS gaat.' }),
  stuur('Browser', 'Server', 'SYN', 'poort 80', { extra: true, hint: TCP_HINT, uitleg: 'Begin van de TCP-handshake: de browser stelt zijn volgnummer voor.' }),
  stuur('Server', 'Browser', 'SYN-ACK', 'akkoord', { extra: true, hint: TCP_HINT, uitleg: 'De server bevestigt dat nummer en stuurt zijn eigen volgnummer mee.' }),
  stuur('Browser', 'Server', 'ACK', 'verbonden', { extra: true, hint: TCP_HINT, uitleg: 'Nu weten beide kanten dat de andere kan zenden en ontvangen. Pas hierna reist HTTP.' }),
];

const MODEL = {
  type: 'scene',
  titel: 'Vragen en antwoorden met HTTP',
  intro: 'Volg wat de browser vraagt en wat de server antwoordt, en speel het daarna zelf na.',
  bronnen: [{ naam: 'MDN: overzicht van HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' }],
  theorie: [
    { kop: 'Verzoek', tekst: 'Een soort (GET, POST), een URL, headers en soms een inhoud.' },
    { kop: 'Antwoord', tekst: 'Een resultaatcode, headers, een lege regel en de body.' },
    { kop: 'GET of POST', tekst: 'Bij GET staan gegevens in de URL, bij POST in de body.' },
  ],
  partijen: [{ naam: 'Browser', icoon: 'laptop', start: 'klaar' }, { naam: 'DNS', icoon: 'database', start: 'klaar' }, { naam: 'Server', icoon: 'server', start: 'luistert' }],
  rust: ['klaar', 'luistert'], doelen: ['toont'],
  scenarios: [
    { naam: 'Pagina laden', doel: 'Een pagina met opmaak. Complexer: ook de naam opzoeken en verbinden.', stappen: [
      ...verbinden,
      vraag('GET /index.html', 'Host: bord', 'De browser vraagt de pagina zelf.'),
      antwoord('200 OK', 'HTML', 'De HTML verwijst naar een stijlblad.'),
      vraag('GET /styles.css', 'Host: bord', 'Elk bestand is een apart verzoek. De TCP-verbinding blijft open (keep-alive), dus geen nieuwe handshake.'),
      antwoord('200 OK', 'CSS', 'Nu ziet de pagina er juist uit.')] },
    { naam: 'Formulier met GET', doel: 'Een naam versturen via de URL.', stappen: [
      vraag('GET /form?naam=Jan', 'zichtbaar in de URL', 'De gegevens staan achter het vraagteken, ook in de adresbalk.'),
      antwoord('200 OK', 'nieuwe pagina', 'De server leest de naam uit de URL.')] },
    { naam: 'Formulier met POST', doel: 'Een foto versturen.', stappen: [
      vraag('POST /form', 'body: de foto', 'Een bestand past niet in een URL, dus gaat het in de body.'),
      antwoord('200 OK', 'nieuwe pagina', 'De server leest de gegevens uit de body.')] },
    { naam: 'Bestaat niet', doel: 'Een tikfout in het adres.', stappen: [
      vraag('GET /indx.html', 'Host: bord', 'De browser vraagt precies wat er getikt is.'),
      antwoord('404 Not Found', 'foutpagina', 'De server antwoordt wel, maar heeft dit bestand niet.', { toestand: { Browser: 'fout' } })] },
  ],
};
