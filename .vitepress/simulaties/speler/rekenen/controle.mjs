const fout = (tekst) => { throw new Error(tekst); };

function controleerSchema(naam, { breedte, hoogte, beschrijving, teken }, aantal) {
  if (!breedte || !hoogte || !beschrijving) fout(`${naam}: schema heeft breedte, hoogte en beschrijving nodig`);
  for (let stap = 0; stap <= aantal; stap++) {
    const svg = teken(stap);
    if (!svg || /undefined|NaN/.test(svg)) fout(`${naam}: schema na stap ${stap} is leeg of bevat undefined/NaN`);
  }
}

export function controleer({ scenarios }) {
  for (const { naam, gegevens, stappen, schema } of scenarios) {
    if (!gegevens?.length) fout(`${naam}: geef de gegevens van de opgave`);
    if (schema) controleerSchema(naam, schema, stappen.length);
    for (const [i, s] of stappen.entries()) {
      const plek = `${naam}, stap ${i + 1}`;
      if (!s.titel || !s.regel) fout(`${plek}: titel en regel zijn verplicht`);
      if (!(s.fouten?.length >= 2) || s.fouten.includes(s.regel)) fout(`${plek}: geef minstens twee foute regels die verschillen van de juiste`);
    }
  }
}
