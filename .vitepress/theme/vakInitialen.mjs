const VULWOORDEN = new Set(['to', 'en', 'de', 'het']);

// Twee letters uit de eerste twee woorden; "AI ..." krijgt er een derde bij, anders zien die vakken er hetzelfde uit.
export function vakInitialen(titel) {
  const woorden = titel.split(' ').filter((woord) => !VULWOORDEN.has(woord));
  if (woorden.length === 1) return woorden[0].slice(0, 2).toUpperCase();
  const [eerste, tweede] = woorden;
  const begin = eerste === 'AI' ? eerste : eerste[0];
  return `${begin}${tweede[0]}`.toUpperCase();
}
