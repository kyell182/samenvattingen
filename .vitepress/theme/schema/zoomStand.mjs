export const KLEINSTE = 0.5;
export const GROOTSTE = 8;
export const BEGINSTAND = { schaal: 1, x: 0, y: 0 };

// Zoomt rond een punt (gemeten vanaf het midden), zodat dat punt onder de muis blijft.
export function zoom(stand, factor, punt = { x: 0, y: 0 }) {
  const schaal = Math.min(GROOTSTE, Math.max(KLEINSTE, stand.schaal * factor));
  const verhouding = schaal / stand.schaal;
  return {
    schaal,
    x: punt.x - (punt.x - stand.x) * verhouding,
    y: punt.y - (punt.y - stand.y) * verhouding,
  };
}

export function verschuif(stand, dx, dy) {
  return { ...stand, x: stand.x + dx, y: stand.y + dy };
}
