import fs from 'node:fs';
import path from 'node:path';
import { jaren } from '../instellingen.mjs';
import { paginaTitel, titelUitNaam } from './paginaTitel.mjs';
import { vakTitel } from './vakTabel.mjs';

// Bouwt de zijbalk uit de mappen, zodat een nieuw vak geen configuratie vraagt.
export function maakZijbalk(wortel) {
  const zijbalk = {};
  for (const jaar of jaren) {
    zijbalk[`/${jaar.map}/`] = maakVakken(wortel, jaar.map);
  }
  return zijbalk;
}

function maakVakken(wortel, jaarMap) {
  const readme = path.join(wortel, jaarMap, 'README.md');
  return submappen(path.join(wortel, jaarMap))
    .map((naam) => maakGroep(wortel, `${jaarMap}/${naam}`, vakTitel(readme, naam)))
    .filter(Boolean);
}

function maakGroep(wortel, map, naam) {
  const volledig = path.join(wortel, map);
  const paginas = markdownBestanden(volledig).map((bestand) => ({
    text: paginaTitel(path.join(volledig, bestand)),
    link: paginaLink(map, bestand),
  }));
  const groepen = submappen(volledig)
    .map((sub) => maakGroep(wortel, `${map}/${sub}`, titelUitNaam(sub)))
    .filter(Boolean);
  const items = [...paginas, ...groepen];
  if (items.length === 0) return null;
  return { text: naam, collapsed: true, items };
}

function paginaLink(map, bestand) {
  const naam = bestand === 'README.md' ? '' : bestand.replace(/\.md$/, '');
  return `/${map}/${naam}`;
}

function submappen(map) {
  if (!fs.existsSync(map)) return [];
  return fs.readdirSync(map, { withFileTypes: true })
    .filter((item) => item.isDirectory() && item.name !== 'node_modules')
    .map((item) => item.name)
    .sort((a, b) => a.localeCompare(b, 'nl', { numeric: true }));
}

function markdownBestanden(map) {
  return fs.readdirSync(map)
    .filter((naam) => naam.endsWith('.md'))
    .sort((a, b) => volgorde(a) - volgorde(b) || a.localeCompare(b, 'nl', { numeric: true }));
}

function volgorde(naam) {
  return naam === 'README.md' ? 0 : 1;
}
