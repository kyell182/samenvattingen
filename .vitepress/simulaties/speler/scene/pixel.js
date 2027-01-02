// De 8-bit stijl: pixelfiguren, grote pixeltitel en een druk decor.
const PIXELSTIJL = (() => {
const { KLEUR, sprite, opschrift } = PIXELS;
const MAAT = { laptop: 5, router: 4, server: 4 };
const SCHERM = { klaar: KLEUR.n, bezig: KLEUR.y, rust: KLEUR.b };
// De pixelstijl heeft drie figuren: andere toestellen krijgen de dichtstbijzijnde.
const figuurVan = (f) => (f in MAAT ? f : ['telefoon', 'gebruiker'].includes(f) ? 'laptop' : 'server');
const TITELKLEUR = { fout: '#ff6b5e', goed: '#63e27a', gewoon: KLEUR.y };

return {
  achtergrond: ({ zones = [] }) => DECOR.alles(zones),
  kabelpad: (punten) => `M${punten.join('L')}`,
  toestel: (figuur, x, y, soort) => sprite(figuurVan(figuur), x, y, MAAT[figuurVan(figuur)], SCHERM[soort]),
  naam: (tekst, x, y) => `<text x="${x}" y="${y + 40}">${tekst}</text>`,
  toestand: (tekst, soort, x, y) => `<rect class="plaat ${soort}" x="${x - 44}" y="${y + 50}" width="88" height="22"/><text class="plaattekst" x="${x}" y="${y + 65}">${tekst}</text>`,
  poort: (x, y) => `<rect x="${x - 27}" y="${y - 46}" width="54" height="20" fill="${KLEUR.n}" stroke="${KLEUR.k}" stroke-width="3"/><text class="plaattekst" x="${x}" y="${y - 32}">OPEN</text>`,
  pakket: (soort = 'pakket') => sprite(soort, 0, 0, 3),
  kruis: (x, y) => `<path d="M${x - 18} ${y - 18}l36 36m0-36l-36 36"/>`,
  kop: (tekst, soort, detail) => opschrift(tekst.toUpperCase(), 220, 16, TITELKLEUR[soort])
    + `<text class="detail" x="220" y="68">${detail}</text>`,
};
})();
