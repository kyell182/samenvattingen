const fout = (tekst) => { throw new Error(tekst); };
const FIGUREN = ['laptop', 'router', 'server', 'telefoon', 'database', 'wolk', 'gebruiker', 'chip', 'hub'];
const STIJLEN = ['rustig', 'pixel'];

const SOORTEN = ['bestand', 'container'];

function controleerStap(stap, namen, plekken, plek) {
  if (stap.soort && !SOORTEN.includes(stap.soort)) fout(`${plek}: soort is ${SOORTEN.join(' of ')}`);
  if (!stap.bericht && !stap.gebeurtenis) fout(`${plek}: geef een bericht of een gebeurtenis`);
  const partijen = stap.bericht ? [stap.van, stap.naar] : [stap.bij];
  if ([...partijen, ...Object.keys(stap.toestand || {})].some((n) => !namen.includes(n))) fout(`${plek}: onbekende partij`);
  if ([...(stap.via ?? []), ...[stap.gat, stap.stopt].filter(Boolean)].some((n) => !plekken.includes(n))) fout(`${plek}: via, gat of stopt noemt een onbekende plek`);
}

function controleerScene({ plekken, kabels, routes, hoeken, stijl }) {
  if (!plekken || !kabels || !routes || !hoeken) fout('scene heeft plekken, kabels, routes en hoeken nodig');
  if (stijl && !STIJLEN.includes(stijl)) fout(`onbekende stijl: ${stijl}. Kies uit: ${STIJLEN.join(', ')}`);
  for (const [naam, { sprite }] of Object.entries(plekken)) if (!FIGUREN.includes(sprite)) fout(`${naam}: sprite is ${FIGUREN.join(', ')}`);
  const genoemd = [...kabels, ...Object.values(routes)].flat();
  const onbekend = genoemd.filter((n) => !(n in plekken));
  if (onbekend.length) fout(`onbekende plek in kabels of routes: ${onbekend}`);
}

export function controleer({ partijen, scene, scenarios }) {
  const namen = partijen.map((p) => p.naam);
  if (scene?.plekken) controleerScene(scene);
  else if (!(partijen.length >= 2 && partijen.length <= 4)) fout('zonder plekken: twee tot vier partijen');
  const plekken = scene?.plekken ? Object.keys(scene.plekken) : namen;
  if (namen.some((n) => !plekken.includes(n))) fout('elke partij heeft een plek nodig');
  for (const { naam, stappen } of scenarios) stappen.forEach((s, i) => controleerStap(s, namen, plekken, `${naam}, stap ${i + 1}`));
}
