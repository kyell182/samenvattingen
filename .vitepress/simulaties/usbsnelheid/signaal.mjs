// Signaaldiagram: elke fase krijgt even veel breedte, de tijd is niet op schaal.
export const FASE_BREEDTE = 90;
export const LINKS = 40;
export const BASIS_Y = { dPlus: 130, dMin: 250 };
const PIXELS_PER_VOLT = 28;

export const hoogte = (sleutel, volt) => BASIS_Y[sleutel] - volt * PIXELS_PER_VOLT;
export const beginVan = (index) => LINKS + index * FASE_BREEDTE;

export function spoor(fasen, sleutel) {
  const stukken = fasen.map((fase, index) => `V${hoogte(sleutel, fase[sleutel])} H${beginVan(index + 1)}`);
  return `M${LINKS} ${hoogte(sleutel, fasen[0][sleutel])} ${stukken.join(' ')}`;
}
