const fout = (tekst) => { throw new Error(tekst); };

function controleerStap(stap, namen, plek) {
  if (!stap.bericht && !stap.gebeurtenis) fout(`${plek}: geef een bericht of een gebeurtenis`);
  const betrokken = stap.bericht ? [stap.van, stap.naar] : [stap.bij];
  if ([...betrokken, ...Object.keys(stap.toestand || {})].some((n) => !namen.includes(n))) fout(`${plek}: onbekende partij`);
}

export function controleer({ partijen, scenarios }) {
  if (!(partijen?.length >= 2)) fout('minstens twee partijen nodig');
  const namen = partijen.map((p) => p.naam);
  for (const { naam, stappen } of scenarios) stappen.forEach((s, i) => controleerStap(s, namen, `${naam}, stap ${i + 1}`));
}
