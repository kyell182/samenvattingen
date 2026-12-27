const ENEN_VOOR_STUFFING = 6;

// Na zes enen op rij komt er een extra 0, zodat de ontvanger flanken blijft zien.
export function voegStuffbitsToe(bits) {
  const uit = [];
  let enen = 0;
  for (const bit of bits) {
    uit.push({ bit, isStuffbit: false });
    enen = bit === 1 ? enen + 1 : 0;
    if (enen === ENEN_VOOR_STUFFING) {
      uit.push({ bit: 0, isStuffbit: true });
      enen = 0;
    }
  }
  return uit;
}

// NRZI: een 0 keert het signaal om, een 1 laat het staan. De lijn start hoog.
export function codeerNrzi(bits) {
  let isHoog = true;
  return voegStuffbitsToe(bits).map((stap) => {
    const heeftFlank = stap.bit === 0;
    if (heeftFlank) isHoog = !isHoog;
    return { ...stap, heeftFlank, isHoog };
  });
}

export function leesBits(tekst) {
  return [...tekst].filter((teken) => teken === '0' || teken === '1').map(Number);
}

export const toestand = (stap) => (stap.isHoog ? 'J' : 'K');

export function verklaar(stap) {
  const na = toestand(stap);
  if (stap.isStuffbit) return `Stuffbit: na zes enen voegt de zender een 0 in. De lijn keert om naar ${na}. De ontvanger gooit deze bit weg.`;
  if (stap.heeftFlank) return `Databit 0: de lijn keert om. Nu ${na}.`;
  return `Databit 1: de lijn verandert niet en blijft ${na}.`;
}
