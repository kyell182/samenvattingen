import { linkDoel } from './linkDoel.mjs';
import { toonMathBlokkenAlsFormule } from './formuleBlokken.mjs';
import { toonOntbrekendeAfbeeldingAlsTekst } from './afbeeldingen.mjs';
import { ontsnapOnbekendeTags, ontsnapAccolades } from './veiligeHtml.mjs';
import { herstelSamenvattingen } from './samenvattingBlok.mjs';
import { breekSchemaLabels } from './labelAfbreken.mjs';
import { vervangQuizBlokken } from '../simulaties/quiz/quizBlok.mjs';

export function studieMarkdown(md, wortel) {
  md.core.ruler.after('normalize', 'studie-summary', (state) => {
    state.src = breekSchemaLabels(herstelSamenvattingen(vervangQuizBlokken(state.src)));
  });
  md.core.ruler.push('studie-links', (state) => herschrijfLinks(state, wortel));
  toonOntbrekendeAfbeeldingAlsTekst(md, wortel);
  toonMathBlokkenAlsFormule(md);
  wikkel(md, 'html_inline', (html) => ontsnapAccolades(ontsnapOnbekendeTags(html)));
  wikkel(md, 'html_block', (html) => ontsnapAccolades(ontsnapOnbekendeTags(html)));
  wikkel(md, 'text', ontsnapAccolades);
}

function wikkel(md, regel, bewerk) {
  const origineel = md.renderer.rules[regel] ?? ((tokens, index) => tokens[index].content);
  md.renderer.rules[regel] = (...args) => bewerk(origineel(...args));
}

function herschrijfLinks(state, wortel) {
  const pagina = state.env.relativePath;
  if (!pagina) return;
  const bron = bronPad(pagina);
  for (const token of state.tokens.flatMap((blok) => blok.children ?? [])) {
    if (token.type !== 'link_open') continue;
    token.attrSet('href', linkDoel(token.attrGet('href'), bron, wortel));
  }
}

// VitePress kent de pagina na de herschrijving van README.md naar index.md.
function bronPad(pagina) {
  return pagina.replace(/(^|\/)index\.md$/, '$1README.md');
}
