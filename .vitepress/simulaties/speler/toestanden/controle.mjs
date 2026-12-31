const fout = (tekst) => { throw new Error(tekst); };

// Elke stap moet een getekende pijl volgen; zo kan het verhaal het schema niet tegenspreken.
function controleerPad({ naam, start, stappen }, ids, paden) {
  let nu = start;
  if (nu && !ids.includes(nu)) fout(`${naam}: onbekende beginstand ${nu}`);
  for (const { naar, titel } of stappen) {
    if (!naar && !titel) fout(`${naam}: een stap zonder "naar" heeft een titel nodig`);
    if (!naar) continue;
    if (!ids.includes(naar)) fout(`${naam}: onbekende toestand ${naar}`);
    if (nu && nu !== naar && !paden.has(`${nu}>${naar}`)) fout(`${naam}: geen pijl van ${nu} naar ${naar}`);
    nu = naar;
  }
}

export function controleer({ toestanden, overgangen, scenarios }) {
  if (!(toestanden?.length >= 2) || !overgangen?.length) fout('toestanden en overgangen zijn verplicht');
  const ids = toestanden.map((t) => t.id);
  const onbekend = overgangen.flatMap(([van, naar]) => [van, naar]).filter((id) => !ids.includes(id));
  if (onbekend.length) fout(`pijl naar onbekende toestand: ${onbekend}`);
  const paden = new Set(overgangen.map(([van, naar]) => `${van}>${naar}`));
  for (const scenario of scenarios) controleerPad(scenario, ids, paden);
}
