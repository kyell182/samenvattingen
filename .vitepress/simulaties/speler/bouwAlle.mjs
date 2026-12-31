// Bouwt van elk model in modellen/ een pagina. gebruik: node bouwAlle.mjs [doelmap]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const pad = (naar) => fileURLToPath(new URL(naar, import.meta.url));
const UITGANG = '.model.js';

export function bouwAlle(doelmap = pad('../../../public/simulaties')) {
  fs.mkdirSync(doelmap, { recursive: true });
  const modellen = fs.readdirSync(pad('modellen')).filter((naam) => naam.endsWith(UITGANG));
  for (const model of modellen) {
    const doel = `${doelmap}/${model.slice(0, -UITGANG.length)}.html`;
    execFileSync(process.execPath, [pad('gedeeld/bouw.mjs'), pad(`modellen/${model}`), doel], { stdio: 'pipe' });
  }
  return modellen.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`${bouwAlle(process.argv[2])} simulaties gebouwd`);
