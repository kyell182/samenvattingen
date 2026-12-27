import fs from 'node:fs';

const RIJ = /^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*([^|]+?)\s*\|/gm;

export function leesVakTabel(readme) {
  if (!fs.existsSync(readme)) return [];
  return [...fs.readFileSync(readme, 'utf8').matchAll(RIJ)].map(([, titel, doel, tekst]) => ({
    titel,
    doel: decodeURIComponent(doel.replace(/^\.\//, '')),
    tekst,
  }));
}

export function vakTitel(readme, vakMap) {
  const vak = leesVakTabel(readme).find(({ doel }) => doel.split('/')[0] === vakMap);
  return vak?.titel ?? vakMap;
}
