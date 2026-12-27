import fs from 'node:fs';
import path from 'node:path';
import { createMarkdownRenderer } from 'vitepress';
import { jaren } from '../instellingen.mjs';
import { vakTitel } from '../navigatie/vakTabel.mjs';
import { haalVragenUit } from './vraagExtractor.mjs';
import { vereenvoudigVoorKaart } from './kaartTekst.mjs';

export default {
  watch: jaren.map((jaar) => `../../${jaar.map}/**/*.md`),
  async load(bestanden) {
    // VitePress hergebruikt de eerst gemaakte renderer voor alle pagina's: geef dus dezelfde instellingen mee.
    const { srcDir, markdown, site } = globalThis.VITEPRESS_CONFIG;
    const md = await createMarkdownRenderer(srcDir, markdown, site.base);
    return bestanden
      // De volledige samenvatting herhaalt de vragen van de hoofdstukken.
      .filter((bestand) => !bestand.includes('volledige samenvatting'))
      .flatMap((bestand) => vragenVanBestand(bestand, md));
  },
};

function vragenVanBestand(bestand, md) {
  const pad = relatiefPad(bestand);
  const [jaarMap, vakMap] = pad.split('/');
  const link = `/${pad.replace(/README\.md$/, '').replace(/\.md$/, '')}`;
  return haalVragenUit(fs.readFileSync(bestand, 'utf8')).map(({ vraag, antwoord }) => ({
    vak: vakTitel(`${jaarMap}/README.md`, vakMap),
    link,
    vraagHtml: md.render(vereenvoudigVoorKaart(vraag), {}),
    antwoordHtml: md.render(vereenvoudigVoorKaart(antwoord), {}),
  }));
}

function relatiefPad(bestand) {
  const delen = bestand.split(path.sep).join('/').split('/');
  return delen.slice(delen.findIndex((deel) => jaren.some((jaar) => jaar.map === deel))).join('/');
}
