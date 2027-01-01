import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { withMermaid } from 'vitepress-plugin-mermaid';
import { withPwa } from '@vite-pwa/vitepress';
import { pwaKoppen, pwaOpties } from './pwa.mjs';
import { basisPad, repoUrl, jaren, uitgeslotenPaginas } from './instellingen.mjs';
import { maakZijbalk } from './navigatie/zijbalk.mjs';
import { studieMarkdown } from './markdown/plugin.mjs';
import { ankerNaam } from './markdown/anker.mjs';
import { zoekOpties } from './zoeken.mjs';

// Op Windows kan de stationsletter klein binnenkomen; dan vindt VitePress bij het bouwen zijn pagina's niet.
const wortel = fs.realpathSync.native(fileURLToPath(new URL('..', import.meta.url)));

export default withPwa(withMermaid({
  lang: 'nl-BE',
  title: 'Samenvattingen',
  description: 'Samenvattingen ICT en netwerken',
  base: basisPad,
  head: pwaKoppen,
  pwa: pwaOpties,
  srcDir: wortel,
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: uitgeslotenPaginas,
  ignoreDeadLinks: 'localhostLinks',
  rewrites: paginaPad,
  // Mermaid herkent bij sommige zoomniveaus niet dat een label moet afbreken en de tekst loopt dan uit het vak.
  // Met een ruime breedte blijft elk label op een regel en klopt het vak altijd.
  mermaid: { flowchart: { wrappingWidth: 600 } },
  // Zonder dit laadt de ontwikkelserver de afhankelijkheden van Mermaid niet.
  vite: { optimizeDeps: { include: ['mermaid', 'fastdom'] } },
  markdown: {
    html: true,
    math: true,
    lineNumbers: true,
    anchor: { slugify: ankerNaam },
    config: (md) => studieMarkdown(md, wortel),
  },
  themeConfig: {
    nav: [
      ...jaren.map((jaar) => ({ text: jaar.titel, link: `/${jaar.map}/`, activeMatch: `/${jaar.map}/` })),
      { text: 'Simulaties', link: '/simulaties' },
      { text: 'Oefenen', link: '/oefenen' },
    ],
    sidebar: maakZijbalk(wortel),
    search: zoekOpties,
    socialLinks: [{ icon: 'github', link: repoUrl }],
    outline: { level: [2, 3], label: 'Op deze pagina' },
    docFooter: { prev: 'Vorige', next: 'Volgende' },
    lastUpdated: { text: 'Laatst bijgewerkt' },
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Naar boven',
    darkModeSwitchLabel: 'Weergave',
  },
}));

function paginaPad(pad) {
  if (pad === 'site/start.md') return 'index.md';
  if (pad === 'site/oefenen.md') return 'oefenen.md';
  if (pad === 'site/simulaties.md') return 'simulaties.md';
  return pad.replace(/README\.md$/, 'index.md');
}
