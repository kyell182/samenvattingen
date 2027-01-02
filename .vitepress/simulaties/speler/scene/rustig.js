// De rustige stijl: natuurgetrouwe toestellen, zachte kleuren en gewone letters.
const RUSTIGESTIJL = (() => {
const STRAAL = 14;

// Kabels met afgeronde bochten, zoals echte kabels liggen.
function kabelpad(punten) {
  return punten.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const volgend = punten[i + 1];
    if (!volgend) return `L${x} ${y}`;
    const naar = ([px, py]) => {
      const deel = Math.min(0.5, STRAAL / Math.hypot(px - x, py - y));
      return `${x + (px - x) * deel} ${y + (py - y) * deel}`;
    };
    return `L${naar(punten[i - 1])}Q${x} ${y} ${naar(volgend)}`;
  }).join('');
}

const laptop = (x, y, soort) => `<rect class="kast" x="${x - 31}" y="${y - 26}" width="62" height="42" rx="4"/>
  <rect class="scherm ${soort}" x="${x - 27}" y="${y - 22}" width="54" height="34" rx="2"/><path class="glans" d="M${x - 27} ${y + 12}L${x - 2} ${y - 22}h14L${x - 13} ${y + 12}z"/>
  <path class="voet" d="M${x - 35} ${y + 16}h70l6 9q1 3-3 3h-76q-4 0-3-3z"/><rect class="kast" x="${x - 9}" y="${y + 17}" width="18" height="3" rx="1.5"/>`;

const router = (x, y) => `<path class="antenne" d="M${x - 18} ${y - 6}l-5 -24M${x + 18} ${y - 6}l5 -24"/>
  <rect class="kast" x="${x - 30}" y="${y - 9}" width="60" height="22" rx="7"/><rect class="rand" x="${x - 30}" y="${y - 9}" width="60" height="7" rx="3.5"/>
  ${[-18, -9, 0].map((dx, i) => `<circle class="led${i === 1 ? ' knipper' : ''}" cx="${x + dx}" cy="${y + 5}" r="2"/>`).join('')}`;

const server = (x, y) => `<rect class="kast" x="${x - 22}" y="${y - 24}" width="44" height="50" rx="5"/>`
  + [-16, -1, 14].map((dy) => `<rect class="rand" x="${x - 17}" y="${y + dy - 4}" width="34" height="11" rx="2"/><circle class="led" cx="${x - 11}" cy="${y + dy + 1.5}" r="2"/><path class="gleuf" d="M${x - 1} ${y + dy + 1.5}h14"/>`).join('');

const telefoon = (x, y, soort) => `<rect class="kast" x="${x - 17}" y="${y - 28}" width="34" height="56" rx="7"/>
  <rect class="scherm ${soort}" x="${x - 13}" y="${y - 22}" width="26" height="42" rx="2"/><rect class="rand" x="${x - 5}" y="${y + 22}" width="10" height="3" rx="1.5"/>`;

const database = (x, y) => [12, -4, -20].map((dy) => `<path class="kast" d="M${x - 24} ${y + dy}v12a24 7 0 0 0 48 0v-12z"/><ellipse class="rand" cx="${x}" cy="${y + dy}" rx="24" ry="7"/>`).join('');

const wolk = (x, y) => `<path class="voet" d="M${x - 22} ${y + 18}a16 16 0 0 1 -2 -31a22 22 0 0 1 41 -6a18 18 0 0 1 7 37z"/>`;

const gebruiker = (x, y) => `<circle class="kast" cx="${x}" cy="${y - 13}" r="13"/><path class="kast" d="M${x - 25} ${y + 25}a25 23 0 0 1 50 0z"/>`;

const chip = (x, y, soort) => [-14, 0, 14].map((d) => `<path class="antenne" d="M${x + d} ${y - 28}v56M${x - 28} ${y + d}h56"/>`).join('')
  + `<rect class="kast" x="${x - 22}" y="${y - 22}" width="44" height="44" rx="5"/><rect class="scherm ${soort}" x="${x - 10}" y="${y - 10}" width="20" height="20" rx="3"/>`;

const hub = (x, y) => `<rect class="kast" x="${x - 32}" y="${y - 10}" width="64" height="22" rx="5"/>`
  + [-22, -8, 6, 20].map((d) => `<rect class="voet" x="${x + d - 4}" y="${y - 3}" width="10" height="7" rx="1"/>`).join('');

// Wat er reist: een envelop voor een bericht, een blad voor bestanden, een blok voor een container.
const VRACHT = {
  bericht: '<rect class="brief" x="-15" y="-10" width="30" height="20" rx="4"/><path class="vouw" d="M-13 -8L0 2L13 -8"/>',
  bestand: '<path class="brief" d="M-11 -15h15l8 8v22a2 2 0 0 1-2 2h-21a2 2 0 0 1-2-2v-28a2 2 0 0 1 2-2z"/><path class="vouw" d="M4 -15v8h8M-7 0h14M-7 6h14M-7 12h9"/>',
  container: '<rect class="brief" x="-19" y="-12" width="38" height="24" rx="2"/><path class="vouw" d="M-12 -7v14M-6 -7v14M0 -7v14M6 -7v14M12 -7v14"/>',
};

const FIGUREN = { hub, laptop, router, server, telefoon, database, wolk, gebruiker, chip };
const zone = (x, naam) => `<rect class="zone" x="${x}" y="236" width="150" height="192" rx="16"/><text class="zonenaam" x="${x + 75}" y="422">${naam}</text>`;
const achtergrond = ({ zones = [] }) => '<rect class="blad" width="440" height="440"/>' + zones.map((z) => zone(z.x, z.naam)).join('');

return {
  achtergrond,
  kabelpad,
  toestel: (figuur, x, y, soort) => `<ellipse class="schaduw" cx="${x}" cy="${y + 27}" rx="34" ry="5"/>${FIGUREN[figuur](x, y, soort)}`,
  naam: (tekst, x, y) => `<text class="naam" x="${x}" y="${y + 43}">${tekst}</text>`,
  toestand: (tekst, soort, x, y, breedte = Math.max(80, tekst.length * 7 + 18)) => `<rect class="plaat ${soort}" x="${x - breedte / 2}" y="${y + 50}" width="${breedte}" height="20" rx="10"/><text class="plaattekst ${soort}" x="${x}" y="${y + 64}">${tekst}</text>`,
  poort: (x, y) => `<rect class="plaat klaar" x="${x - 24}" y="${y - 52}" width="48" height="18" rx="9"/><text class="plaattekst klaar" x="${x}" y="${y - 39}">open</text>`,
  pakket: (soort = 'bericht') => VRACHT[soort],
  kruis: (x, y) => `<circle cx="${x}" cy="${y}" r="17"/><path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14"/>`,
  kop: (tekst, soort, detail) => `<text class="kop ${soort}" x="220" y="34">${tekst}</text><text class="detail" x="220" y="56">${detail}</text>`,
};
})();
