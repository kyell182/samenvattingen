// Zoekt in de tokens van een markdownpagina de simulaties, elk met de kop erboven.
// VitePress geeft een onderdeel op een eigen regel als html_inline door.
const HTML = new Set(['html_block', 'html_inline']);
const TAG = /<(\w*(?:Simulatie|Speler|Stappen|Ontleden|Tekenen|Snelheid))\b([^>]*)\/?>/g;

export function zoekSimulaties(tokens) {
  const gevonden = [];
  let kop = { anker: '', titel: '' };
  tokens.forEach((token, i) => {
    if (token.type === 'heading_open') kop = leesKop(token, tokens[i + 1]);
    if (!HTML.has(token.type)) return;
    for (const [, , eigenschappen] of token.content.matchAll(TAG)) {
      gevonden.push({ ...kop, naam: eigenschappen.match(/\bnaam="([^"]+)"/)?.[1] ?? null });
    }
  });
  return gevonden;
}

function leesKop(open, inhoud) {
  return { anker: open.attrGet('id') ?? '', titel: inhoud.content.replace(/[*_`]/g, '').replace(/^[\d.]+\s+/, '') };
}
