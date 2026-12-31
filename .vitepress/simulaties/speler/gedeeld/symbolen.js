// Vaste schakelsymbolen, zodat elk schema er hetzelfde uitziet.
// Een onderdeel ligt met zijn midden op (x, y) en heeft zijn aansluitingen 40 links en rechts ervan.
// hoek 90 zet het verticaal: het begin ligt dan boven (voeding: plus boven, led: stroom omlaag).
// Uitzonderingen op die twee aansluitingen staan bij het symbool zelf.
const SYMBOLEN = (() => {
const KLEUR = { voeding: '#2563eb', onderdeel: '#ea580c', verbruiker: '#16a34a' };
const STROOM = '#d97706';

const draad = (d, dikte = 2.5) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${dikte}"/>`;
const plaats = (x, y, hoek, inhoud) => `<g transform="translate(${x} ${y}) rotate(${hoek})">${inhoud}</g>`;

// Letters blijven rechtop staan, ook als het symbool gedraaid is.
const letter = (x, y, hoek, teken, maat = 16) =>
  `<text transform="translate(${x} ${y}) rotate(${-hoek})" y="${maat * 0.36}" text-anchor="middle" fill="currentColor" font-size="${maat}" font-weight="700">${teken}</text>`;
const cirkel = (x, y, straal, vol = false) =>
  `<circle cx="${x}" cy="${y}" r="${straal}" fill="${vol ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5"/>`;
// Een tweepool: (x, y) is het midden, `inhoud` tekent tussen -40 en 40.
const tweepool = (inhoud) => (x, y, hoek = 0) => plaats(x, y, hoek, inhoud(hoek));

// Weerstanden
const DOOS = 'M-40 0 H-30 M30 0 H40 M-30 -11 H30 V11 H-30 Z';
const weerstand = tweepool(() => draad(DOOS));
const zekering = tweepool(() => draad('M-40 0 H40 M-24 -9 H24 V9 H-24 Z'));
const ldr = tweepool(() => draad(DOOS) + draad('M-28 -34 L-14 -16 M-22 -18 H-14 V-26 M-10 -34 L4 -16 M-4 -18 H4 V-26'));
const ntc = tweepool((hoek) => draad(DOOS) + draad('M-28 20 H-18 L18 -20') + letter(30, -24, hoek, '-t°', 12));
// De loper van de potentiometer zit op (0, -40).
const potentiometer = tweepool(() => draad(DOOS) + draad('M0 -40 V-13 M-6 -21 L0 -12 L6 -21'));

// Condensator en spoel
const condensator = tweepool(() => draad('M-40 0 H-6 M6 0 H40 M-6 -16 V16 M6 -16 V16'));
const elco = tweepool((hoek) => condensator(0, 0) + letter(-16, -14, hoek, '+'));
const spoel = tweepool(() => draad('M-40 0 H-30 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0 H40'));
// Aansluitingen op (-40, -20), (-40, 20), (40, -20) en (40, 20).
const wikkeling = 'a5 5 0 0 1 0 10 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10';
const transformator = tweepool(() => draad(`M-40 -20 H-12 ${wikkeling} H-40 M40 -20 H12 ${wikkeling.replace(/0 0 1/g, '0 0 0')} H40 M-3 -22 V22 M3 -22 V22`));

// Diodes
const DIODE = 'M-40 0 H-14 M14 0 H40 M-14 -16 L14 0 L-14 16 Z';
const diode = tweepool(() => draad(`${DIODE} M14 -16 V16`));
const zener = tweepool(() => draad(`${DIODE} M8 -16 H14 V16 H20`));
const led = tweepool(() => diode(0, 0) + draad('M-2 -20 L10 -36 M2 -36 H10 V-28 M12 -16 L24 -32 M16 -32 H24 V-24'));
const fotodiode = tweepool(() => diode(0, 0) + draad('M10 -36 L-2 -20 M-2 -28 V-20 H6 M24 -32 L12 -16 M12 -24 V-16 H20'));

// Schakelaars
const contacten = cirkel(-20, 0, 4, true) + cirkel(20, 0, 4, true) + draad('M-40 0 H-20 M20 0 H40');
const schakelaar = (x, y, open, hoek = 0) => plaats(x, y, hoek, contacten + draad(`M-20 0 L${open ? '16 -18' : '20 0'}`));
const drukknop = (x, y, open, hoek = 0) => plaats(x, y, hoek, contacten
  + draad(open ? 'M-22 -14 H22 M0 -14 V-28 M-9 -28 H9' : 'M-22 -4 H22 M0 -4 V-18 M-9 -18 H9'));
const relaisspoel = tweepool(() => draad('M-40 0 H-22 M22 0 H40 M-22 -14 H22 V14 H-22 Z M-8 14 L8 -14'));

// Bronnen
const voeding = tweepool(() => draad('M-40 0 H-7 M7 0 H40 M-7 -20 V20') + draad('M7 -10 V10', 6));
const batterij = tweepool(() => draad('M-40 0 H-18 M18 0 H40 M-18 -20 V20 M6 -20 V20') + draad('M-6 -10 V10 M18 -10 V10', 6)
  + '<path d="M-6 0 H6" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 3"/>');
const rond = draad('M-40 0 H-18 M18 0 H40') + cirkel(0, 0, 18);
const wisselbron = tweepool(() => rond + draad('M-10 0 Q-5 -10 0 0 T10 0'));
// De stroom loopt van het begin naar het einde.
const stroombron = tweepool(() => rond + draad('M-10 0 H10 M4 -6 L11 0 L4 6'));

// Verbruikers en meters
const lamp = tweepool(() => rond + draad('M-13 -13 L13 13 M-13 13 L13 -13'));
const motor = tweepool((hoek) => rond + letter(0, 0, hoek, 'M'));
const voltmeter = tweepool((hoek) => rond + letter(0, 0, hoek, 'V'));
const ampèremeter = tweepool((hoek) => rond + letter(0, 0, hoek, 'A'));
const buzzer = tweepool(() => draad('M-18 8 A18 18 0 0 1 18 8 Z M-40 0 H-28 V22 H-9 V8 M40 0 H28 V22 H9 V8'));
const luidspreker = tweepool(() => draad('M-40 0 H-12 M12 0 H40 M-12 -10 H12 V10 H-12 Z M-12 -10 L-24 -28 H24 L12 -10'));

// Transistoren: basis of gate op (-40, 0), collector/drain op (20, -40), emitter/source op (20, 40).
const bipolair = (pijl) => tweepool(() => cirkel(4, 0, 27) + draad('M-40 0 H-8 M-8 -18 V18 M-8 -8 L20 -26 V-40 M-8 8 L20 26 V40') + draad(pijl));
const npn = bipolair('M6 24 L17 24 L13 13');
const pnp = bipolair('M2 9 L-4 11 L0 20 M-4 11 L7 10');
const mosfet = (pijl) => tweepool(() => draad('M-40 0 H-12 M-12 -18 V18 M-4 -22 V-10 M-4 -6 V6 M-4 10 V22')
  + draad('M-4 -16 H20 V-40 M-4 16 H20 V40 M-4 0 H20 V16') + draad(pijl));
const nmos = mosfet('M5 -6 L-3 0 L5 6');
const pmos = mosfet('M11 -6 L19 0 L11 6');

// Opamp: ingangen op (-40, -16) is min en (-40, 16) is plus, uitgang op (40, 0).
const opamp = tweepool((hoek) => draad('M-22 -32 L26 0 L-22 32 Z M-40 -16 H-22 M-40 16 H-22 M26 0 H40')
  + letter(-13, -16, hoek, '−') + letter(-13, 16, hoek, '+'));

// Poorten volgens IEC: ingangen op (-40, -12) en (-40, 12), uitgang op (40, 0). NIET heeft een ingang op (-40, 0).
const poort = (teken, { omgekeerd = false, ingangen = 'M-40 -12 H-20 M-40 12 H-20' } = {}) => tweepool((hoek) =>
  draad(`${ingangen} M-20 -24 H20 V24 H-20 Z M${omgekeerd ? 30 : 20} 0 H40`)
  + (omgekeerd ? cirkel(25, 0, 5) : '') + letter(0, 0, hoek, teken, 15));
const en = poort('&amp;');
const nen = poort('&amp;', { omgekeerd: true });
const of = poort('≥1');
const nof = poort('≥1', { omgekeerd: true });
const xof = poort('=1');
const niet = poort('1', { omgekeerd: true, ingangen: 'M-40 0 H-20' });

// Een chip met naam en pinnen om de 30. Linkse pinnen eindigen op x - 70, rechtse op x + 70.
function chip(x, y, naam, links, rechts = []) {
  const hoogte = Math.max(links.length, rechts.length) * 30 + 30;
  const pinnen = (namen, kant) => namen.map((pin, i) => draad(`M${x + kant * 50} ${y - hoogte / 2 + 40 + i * 30} h${kant * 20}`)
    + tekst(x + kant * 44, y - hoogte / 2 + 45 + i * 30, pin, kant < 0 ? 'start' : 'end')).join('');
  return draad(`M${x - 50} ${y - hoogte / 2} h100 v${hoogte} h-100 Z`) + tekst(x, y - hoogte / 2 + 18, naam)
    + pinnen(links, -1) + pinnen(rechts, 1);
}

// Aansluitpunten. De massa hangt onder (x, y), de voedingspijl staat erboven.
const massa = (x, y) => plaats(x, y, 0, draad('M0 0 V14 M-16 14 H16 M-10 21 H10 M-4 28 H4'));
const vcc = (x, y, naam = 'VCC') => draad(`M${x} ${y} v-18 M${x - 8} ${y - 10} L${x} ${y - 20} L${x + 8} ${y - 10}`) + tekst(x, y - 26, naam);
const knoop = (x, y) => cirkel(x, y, 4, true);

const tekst = (x, y, inhoud, anker = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anker}" fill="currentColor" font-size="16" font-weight="700">${inhoud}</text>`;

// Licht vlak achter een onderdeel; `nu` geeft het een rand.
const vlak = ([x, y, breedte, hoogte], soort, nu = false) =>
  `<rect x="${x}" y="${y}" width="${breedte}" height="${hoogte}" rx="10" fill="${KLEUR[soort]}" fill-opacity=".16" stroke="${nu ? KLEUR[soort] : 'none'}" stroke-width="2.5"/>`;

// Amberkleurige stippellijn met een pijlpunt aan het einde.
function stroom([x1, y1], [x2, y2]) {
  const hoek = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${STROOM}" stroke-width="3" stroke-dasharray="7 4"/>`
    + plaats(x2, y2, hoek, `<path d="M4 0 L-10 -7 V7 Z" fill="${STROOM}"/>`);
}

return {
  draad, knoop, massa, vcc, stroom, vlak, tekst,
  weerstand, potentiometer, ldr, ntc, zekering,
  condensator, elco, spoel, transformator,
  diode, zener, led, fotodiode,
  schakelaar, drukknop, relaisspoel,
  voeding, batterij, wisselbron, stroombron,
  lamp, motor, buzzer, luidspreker, voltmeter, ampèremeter,
  npn, pnp, nmos, pmos, opamp,
  en, of, niet, nen, nof, xof, chip,
};
})();
