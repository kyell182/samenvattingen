// De achtergrond: lucht (dag of nacht volgens het thema), skyline, huizen en stoep.
const DECOR = (() => {
const { blok } = PIXELS;
const wolk = (x, y) => `<g class="wolk">${blok(x + 14, y, 36, 10)}${blok(x + 4, y + 8, 66, 10)}${blok(x, y + 16, 80, 8)}</g>`;
const sterren = [[24, 96], [70, 58], [150, 142], [286, 130], [372, 78], [418, 150], [36, 184], [398, 214]]
  .map(([x, y], i) => `<rect class="ster${i % 2 ? ' knipper' : ''}" x="${x}" y="${y}" width="4" height="4"/>`).join('');
const skyline = [[0, 300, 44], [40, 326, 36], [150, 314, 40], [188, 292, 30], [218, 322, 50], [264, 306, 34], [396, 298, 44]]
  .map(([x, y, b]) => `<rect class="stad" x="${x}" y="${y}" width="${b}" height="${376 - y}"/>`).join('');

// Een huis met trapdak: alles erin hoort bij hetzelfde lokale netwerk.
const huis = (x) => [0, 1, 2, 3].map((n) => `<rect class="dak" x="${x + 12 + (3 - n) * 18}" y="${212 + n * 8}" width="${148 - (3 - n) * 36}" height="8"/>`).join('')
  + `<rect class="muur" x="${x + 16}" y="244" width="140" height="132"/>`;

const stoep = `<rect class="grond" y="376" width="440" height="64"/><rect class="rand" y="376" width="440" height="4"/>`
  + Array.from({ length: 22 }, (_, i) => `<rect class="voeg" x="${i * 22 + (i % 2) * 6}" y="${420 + (i % 2) * 8}" width="10" height="3"/>`).join('');

const lucht = `<rect class="lucht" width="440" height="440"/>${sterren}${wolk(20, 84)}${wolk(336, 96)}${skyline}`;
// Elke zone van het model wordt een huis, met zijn naam op de stoep.
const zone = ({ x }) => huis(x - 11);
const naambord = ({ x, naam }) => `<text x="${x + 75}" y="432">${naam}</text>`;
const alles = (zones) => lucht + zones.map(zone).join('') + stoep + zones.map(naambord).join('');

return { alles };
})();
