// Controleert een scenariomodel en bouwt er een stap-voor-stap speler van.
import fs from 'node:fs';

const fout = (tekst) => { throw new Error(tekst); };
const lees = (pad) => fs.readFileSync(new URL(`../${pad}`, import.meta.url), 'utf8');

function controleerAlgemeen({ titel, theorie, scenarios, bronnen = [] }) {
  if (!titel || !theorie?.length) fout('titel en theorie zijn verplicht');
  if (!(scenarios?.length >= 2)) fout('minstens twee scenarios, anders valt er niets te vergelijken');
  if (bronnen.some((b) => !b.url?.startsWith('https://'))) fout('bron zonder https-adres');
  for (const { naam, doel, stappen } of scenarios) {
    if (!naam || !doel || !(stappen?.length >= 2)) fout(`scenario "${naam}": naam, doel en twee stappen nodig`);
    if (stappen.some((s) => !s.uitleg)) fout(`scenario "${naam}": elke stap heeft uitleg nodig`);
  }
}

function controleerIconen({ partijen = [], toestanden = [] }) {
  const bekend = new Function(`${lees('gedeeld/iconen.js')}\nreturn Object.keys(ICONEN);`)();
  const onbekend = [...partijen, ...toestanden].map((x) => x.icoon).filter((naam) => naam && !bekend.includes(naam));
  if (onbekend.length) fout(`onbekend icoon: ${onbekend}. Kies uit: ${bekend.join(', ')}`);
}

// Alle combinaties van de standaardwaarde en de uiterste waarden van elk veld.
function uitersten(velden) {
  return velden.reduce((lijst, { veld, standaard, min, max, voorbeelden = [] }) => {
    const waarden = typeof standaard === 'number' ? [standaard, min, max] : [standaard, ...voorbeelden];
    return lijst.flatMap((keuze) => waarden.map((w) => ({ ...keuze, [veld]: w })));
  }, [{}]);
}

function controleerEigen(model, controleer) {
  if (!model.eigen) return;
  const { velden, maak, controleer: weigert } = model.eigen;
  for (const v of velden) {
    if (!v.veld || !v.naam || v.standaard === undefined) fout('eigen: elk veld heeft veld, naam en standaard');
    if (typeof v.standaard === 'number' && !(v.min <= v.standaard && v.standaard <= v.max)) fout(`eigen ${v.veld}: min <= standaard <= max`);
    if (typeof v.standaard !== 'number' && !(v.patroon && v.vorm)) fout(`eigen ${v.veld}: tekst heeft patroon en vorm nodig`);
  }
  for (const waarden of uitersten(velden).filter((w) => !weigert?.(w))) {
    const scenario = { ...maak(waarden), naam: `eigen ${JSON.stringify(waarden)}` };
    if (/NaN|Infinity|undefined/.test(JSON.stringify(scenario))) fout(`${scenario.naam}: bevat NaN, Infinity of undefined`);
    controleerAlgemeen({ ...model, scenarios: [scenario, scenario] });
    controleer({ ...model, scenarios: [scenario] });
  }
}

// Een type mag zijn tekenwerk opsplitsen in extra bestanden naast weergave.js.
const hulpbestanden = (type) => ['pixels.js', 'decor.js', 'pixel.js', 'rustig.js', 'indeling.js']
  .filter((naam) => fs.existsSync(new URL(`../${type}/${naam}`, import.meta.url)))
  .map((naam) => lees(`${type}/${naam}`))
  .join('');

async function bouw(bron, doel) {
  const code = fs.readFileSync(bron, 'utf8');
  const model = new Function(`${lees('gedeeld/symbolen.js')}\n${code}\nreturn MODEL;`)();
  if (!['berichten', 'toestanden', 'signalen', 'rekenen', 'codeflow', 'scene'].includes(model.type)) fout(`onbekend type: ${model.type}`);
  controleerAlgemeen(model);
  const { controleer } = await import(new URL(`../${model.type}/controle.mjs`, import.meta.url));
  controleer(model);
  controleerIconen(model);
  controleerEigen(model, controleer);
  const pagina = lees('gedeeld/speler.html')
    .replace('/*STIJL*/', () => lees(`${model.type}/stijl.css`))
    .replace('/*SYMBOLEN*/', () => lees('gedeeld/symbolen.js'))
    .replace('/*MODEL*/', () => code)
    .replace('/*ICONEN*/', () => lees('gedeeld/iconen.js'))
    .replace('/*WEERGAVE*/', () => hulpbestanden(model.type) + lees(`${model.type}/weergave.js`))
    .replace('/*EIGEN*/', () => lees('gedeeld/eigen.js'));
  new Function(pagina.slice(pagina.indexOf('<script>') + 8, pagina.lastIndexOf('</script>')));
  fs.writeFileSync(doel, pagina);
  console.log(`${doel}: ${model.scenarios.length} scenarios gebouwd`);
}

const [bron, doel] = process.argv.slice(2);
if (!bron || !doel) fout('gebruik: node gedeeld/bouw.mjs <model.js> <uit.html>');
await bouw(bron, doel);
