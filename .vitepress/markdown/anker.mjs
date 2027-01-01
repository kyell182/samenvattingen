// De ankers van GitHub, zodat een link in de markdown op GitHub en op de site dezelfde kop vindt.
// VitePress zet standaard een `_` voor een anker dat met een cijfer begint.
export const ankerNaam = (kop) => kop.trim().toLowerCase()
  .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
  .replace(/ /g, '-');
