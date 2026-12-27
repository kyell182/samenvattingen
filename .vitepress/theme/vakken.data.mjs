import fs from 'node:fs';
import path from 'node:path';
import { jaren } from '../instellingen.mjs';
import { leesVakTabel } from '../navigatie/vakTabel.mjs';

// De tabel in de README van elk jaar is de bron voor de kaarten op de startpagina.
export default {
  watch: jaren.map((jaar) => `../../${jaar.map}/README.md`),
  load: (bestanden) => bestanden.map((bestand) => {
    const map = path.basename(path.dirname(bestand));
    const vakken = leesVakTabel(bestand).map(({ titel, doel, tekst }) => ({
      titel,
      tekst,
      link: `/${map}/${doel.replace(/README\.md$/, '').replace(/\.md$/, '')}`,
    }));
    return { titel: jaren.find((jaar) => jaar.map === map).titel, vakken };
  }),
};
