import fs from 'node:fs';
import path from 'node:path';
import { repoUrl, branch } from '../instellingen.mjs';

const EXTERN = /^([a-z][a-z0-9+.-]*:|\/\/|#)/i;

// Vertaalt een link die op GitHub werkt naar een link die op de site werkt.
// Bestanden (PDF, Word, ...) worden niet herpubliceerd maar op GitHub geopend.
export function linkDoel(href, paginaPad, wortel) {
  if (EXTERN.test(href)) return href;
  const [pad, anker] = href.split('#');
  const doel = path.posix.join(path.posix.dirname(paginaPad), veiligDecoderen(pad));
  const volledig = path.join(wortel, doel);
  if (!fs.existsSync(volledig)) return href;
  if (fs.statSync(volledig).isDirectory()) return mapLink(href, pad, volledig, doel);
  if (!doel.endsWith('.md')) return githubLink('blob', doel);
  const nieuwPad = pad.replace(/README\.md$/, '') || './';
  return anker ? `${nieuwPad}#${anker}` : nieuwPad;
}

function mapLink(href, pad, volledig, doel) {
  if (!fs.existsSync(path.join(volledig, 'README.md'))) return githubLink('tree', doel);
  return pad.endsWith('/') ? href : `${pad}/`;
}

function githubLink(soort, doel) {
  const gecodeerd = doel.split('/').map(encodeURIComponent).join('/');
  return `${repoUrl}/${soort}/${branch}/${gecodeerd}`;
}

function veiligDecoderen(pad) {
  try {
    return decodeURIComponent(pad);
  } catch {
    return pad;
  }
}
