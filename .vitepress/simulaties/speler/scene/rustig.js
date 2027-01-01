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

const FIGUREN = { laptop, router, server };
const zone = (x, naam) => `<rect class="zone" x="${x}" y="236" width="150" height="192" rx="16"/><text class="zonenaam" x="${x + 75}" y="422">${naam}</text>`;
const achtergrond = ({ zones = [] }) => '<rect class="blad" width="440" height="440"/>' + zones.map((z) => zone(z.x, z.naam)).join('');

return {
  achtergrond,
  kabelpad,
  toestel: (figuur, x, y, soort) => `<ellipse class="schaduw" cx="${x}" cy="${y + 27}" rx="34" ry="5"/>${FIGUREN[figuur](x, y, soort)}`,
  naam: (tekst, x, y) => `<text class="naam" x="${x}" y="${y + 43}">${tekst}</text>`,
  toestand: (tekst, soort, x, y) => `<rect class="plaat ${soort}" x="${x - 40}" y="${y + 50}" width="80" height="20" rx="10"/><text class="plaattekst ${soort}" x="${x}" y="${y + 64}">${tekst}</text>`,
  poort: (x, y) => `<rect class="plaat klaar" x="${x - 24}" y="${y - 52}" width="48" height="18" rx="9"/><text class="plaattekst klaar" x="${x}" y="${y - 39}">open</text>`,
  pakket: () => '<rect class="brief" x="-15" y="-10" width="30" height="20" rx="4"/><path class="vouw" d="M-13 -8L0 2L13 -8"/>',
  kruis: (x, y) => `<circle cx="${x}" cy="${y}" r="17"/><path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14"/>`,
  kop: (tekst, soort, detail) => `<text class="kop ${soort}" x="220" y="34">${tekst}</text><text class="detail" x="220" y="56">${detail}</text>`,
};
})();
