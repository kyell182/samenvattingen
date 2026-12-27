// Vereenvoudigde tijdlijn van 0 tot 100, niet op schaal.
export const EINDE = 100;
export const UPLINKS = [[10, 16], [70, 76]];
const NA_UPLINK = UPLINKS.flatMap(([, einde]) => [[einde + 4, einde + 7], [einde + 10, einde + 13]]);
const PING_SLOTS = [[38, 41], [52, 55], [96, 99]];
const TUSSEN_UPLINKS = [[0, 10], [16, 70], [76, EINDE]];

export const KLASSEN = [
  { naam: 'A', vensters: NA_UPLINK },
  { naam: 'B', vensters: [...NA_UPLINK, ...PING_SLOTS].sort((een, ander) => een[0] - ander[0]) },
  { naam: 'C', vensters: TUSSEN_UPLINKS },
];

// Het eerste moment waarop het toestel een bericht kan ontvangen dat de server vanaf 'tijd' wil sturen.
export function ontvangstMoment(vensters, tijd) {
  const venster = vensters.find(([, einde]) => einde > tijd);
  return venster ? Math.max(venster[0], tijd) : null;
}
