const fout = (tekst) => { throw new Error(tekst); };

export function controleer({ banen, functies, scenarios }) {
  if (!(banen?.length >= 1) || !functies) fout('banen en functies zijn verplicht');
  const ids = banen.map((b) => b.id);
  for (const [id, f] of Object.entries(functies)) {
    if (!f.naam || !f.bestand || !ids.includes(f.baan)) fout(`${id}: naam, bestand en een bestaande baan zijn nodig`);
    if (!f.code) fout(`${id}: geen code. Bouw eerst het model met codeflow/haal.mjs`);
  }
  for (const { naam, stappen } of scenarios) {
    for (const { naar, regel } of stappen) {
      const functie = functies[naar] || fout(`${naam}: onbekende functie ${naar}`);
      if (regel && !functie.code.includes(regel)) fout(`${naam}: "${regel}" staat niet in ${naar}`);
    }
  }
}
