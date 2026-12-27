export const GEKEND = 'gekend';
export const NIET_GEKEND = 'niet-gekend';
const OPSLAG_SLEUTEL = 'samenvattingen-voortgang';

export function maakVoortgang(opslag) {
  const lees = () => JSON.parse(opslag.getItem(OPSLAG_SLEUTEL) ?? '{}');
  return {
    status: (sleutel) => lees()[sleutel] ?? null,
    bewaar(sleutel, status) {
      opslag.setItem(OPSLAG_SLEUTEL, JSON.stringify({ ...lees(), [sleutel]: status }));
    },
    aantalGekend: (sleutels) => {
      const alles = lees();
      return sleutels.filter((sleutel) => alles[sleutel] === GEKEND).length;
    },
  };
}
