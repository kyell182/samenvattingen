export function filterJaren(jaren, gekozenJaar, zoekterm) {
  const term = zoekterm.trim().toLowerCase();
  const past = (vak) => `${vak.titel} ${vak.tekst}`.toLowerCase().includes(term);
  return jaren
    .filter((jaar) => !gekozenJaar || jaar.titel === gekozenJaar)
    .map((jaar) => ({ ...jaar, vakken: jaar.vakken.filter(past) }))
    .filter((jaar) => jaar.vakken.length > 0);
}
