import fs from 'node:fs';
import path from 'node:path';

const EXTERN = /^([a-z][a-z0-9+.-]*:|\/)/i;

// Een ontbrekende afbeelding mag de hele site niet laten falen.
export function toonOntbrekendeAfbeeldingAlsTekst(md, wortel) {
  const origineel = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, index, opties, env, zelf) => {
    const bron = tokens[index].attrGet('src');
    if (!ontbreekt(bron, env.relativePath, wortel)) return origineel(tokens, index, opties, env, zelf);
    console.warn(`Ontbrekende afbeelding in ${env.relativePath}: ${bron}`);
    return `<em>(afbeelding ontbreekt: ${md.utils.escapeHtml(tokens[index].content)})</em>`;
  };
}

function ontbreekt(bron, pagina, wortel) {
  if (!pagina || EXTERN.test(bron)) return false;
  return !fs.existsSync(path.join(wortel, path.dirname(pagina), decodeURIComponent(bron)));
}
