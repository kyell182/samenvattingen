import fs from 'node:fs';
import path from 'node:path';

export function paginaTitel(bestand) {
  const inhoud = fs.readFileSync(bestand, 'utf8');
  return titelUitMarkdown(inhoud) ?? titelUitNaam(path.basename(bestand, '.md'));
}

export function titelUitMarkdown(inhoud) {
  const zonderCode = inhoud.replace(/^(```|~~~)[\s\S]*?^\1/gm, '');
  const kop = zonderCode.match(/^#\s+(.+)$/m);
  if (!kop) return null;
  return kop[1].replace(/[*_`]|<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
}

export function titelUitNaam(naam) {
  const tekst = naam.replace(/^README-/, '').replace(/[_]+/g, ' ').trim();
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}
