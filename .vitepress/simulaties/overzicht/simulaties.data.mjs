// Verzamelt per vak de simulaties uit de lessen, of uit de samenvatting als er geen lessen zijn.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownRenderer } from 'vitepress';
import { jaren } from '../../instellingen.mjs';
import { vakTitel } from '../../navigatie/vakTabel.mjs';
import { zoekSimulaties } from './zoekSimulaties.mjs';
import { ankerNaam } from '../../markdown/anker.mjs';

const wortel = fileURLToPath(new URL('../../../', import.meta.url));
const modellen = fileURLToPath(new URL('../speler/modellen/', import.meta.url));

export default {
  watch: jaren.map((jaar) => `../../../${jaar.map}/**/*.md`),
  async load() {
    const md = await createMarkdownRenderer(wortel, { anchor: { slugify: ankerNaam } });
    return jaren.flatMap((jaar) => vakMappen(jaar.map).map((vak) => leesVak(md, jaar.map, vak)))
      .filter((vak) => vak.items.length > 0);
  },
};

function vakMappen(jaarMap) {
  return fs.readdirSync(path.join(wortel, jaarMap), { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name);
}

function leesVak(md, jaarMap, vak) {
  const map = `${jaarMap}/${vak}`;
  const heeftLessen = fs.existsSync(path.join(wortel, map, 'lessen'));
  const bronMap = heeftLessen ? `${map}/lessen` : map;
  const items = fs.readdirSync(path.join(wortel, bronMap))
    .filter((naam) => naam.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'nl', { numeric: true }))
    .flatMap((bestand) => leesPagina(md, bronMap, bestand));
  return { map, anker: vak, titel: vakTitel(path.join(wortel, jaarMap, 'README.md'), vak), items };
}

function leesPagina(md, bronMap, bestand) {
  const tokens = md.parse(fs.readFileSync(path.join(wortel, bronMap, bestand), 'utf8'), {});
  const pagina = bestand.replace(/\.md$/, '');
  return zoekSimulaties(tokens).map(({ anker, titel, naam }) => ({
    titel: naam ? modelTitel(naam) : titel,
    plaats: bronMap.endsWith('/lessen') ? pagina.split(' - ')[0] : 'samenvatting',
    link: `/${bronMap.split('/').map(encodeURIComponent).join('/')}/${encodeURIComponent(pagina)}#${anker}`,
    volledig: naam ? `/simulaties/${naam}.html` : null,
  }));
}

function modelTitel(naam) {
  const model = fs.readFileSync(path.join(modellen, `${naam}.model.js`), 'utf8');
  return model.match(/\btitel"?:\s*["']([^"']+)["']/)?.[1] ?? naam;
}
