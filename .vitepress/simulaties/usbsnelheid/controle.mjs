export const KEUZES = ['geen', '1,5k', '15k', '45'];

export const VAKKEN = [
  { plaats: 'pullupDp', naam: 'Apparaat: van D+ naar 3,3 V' },
  { plaats: 'pullupDm', naam: 'Apparaat: van D- naar 3,3 V' },
  { plaats: 'hubDp', naam: 'Hub: van D+ naar massa' },
  { plaats: 'hubDm', naam: 'Hub: van D- naar massa' },
  { plaats: 'devDp', naam: 'Apparaat: van D+ naar massa' },
  { plaats: 'devDm', naam: 'Apparaat: van D- naar massa' },
];

const ZONDER_TERMINATIE = { devDp: 'geen', devDm: 'geen' };

const JUIST = {
  low: { ...ZONDER_TERMINATIE, pullupDp: 'geen', pullupDm: '1,5k', hubDp: '15k', hubDm: '15k' },
  full: { ...ZONDER_TERMINATIE, pullupDp: '1,5k', pullupDm: 'geen', hubDp: '15k', hubDm: '15k' },
  high: { pullupDp: 'geen', pullupDm: 'geen', hubDp: '45', hubDm: '45', devDp: '45', devDm: '45' },
};

export function foutenIn(apparaat, keuze) {
  return VAKKEN.filter(({ plaats }) => keuze[plaats] !== JUIST[apparaat][plaats]).map(({ naam }) => naam);
}
