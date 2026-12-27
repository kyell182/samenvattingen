// Coordinaten van het schema: host links, kabel in het midden, apparaat rechts.
export const LIJN_Y = { 'D+': 130, 'D-': 190 };
const RAIL = 30;
const MASSA = 300;

export const PLAATSEN = {
  pullupDp: { x: 470, lijn: 'D+', naar: RAIL },
  pullupDm: { x: 420, lijn: 'D-', naar: RAIL },
  hubDp: { x: 165, lijn: 'D+', naar: MASSA },
  hubDm: { x: 215, lijn: 'D-', naar: MASSA },
  devDp: { x: 470, lijn: 'D+', naar: MASSA },
  devDm: { x: 420, lijn: 'D-', naar: MASSA },
};

const BRON_X = { hub: 130, apparaat: 510 };
const OVERKANT = { hub: 'dev', apparaat: 'hub' };
const EIGEN = { hub: 'hub', apparaat: 'dev' };
const KORT = { 'D+': 'Dp', 'D-': 'Dm' };

const naarWeerstand = (vanX, plaats) => `M${vanX} ${LIJN_Y[plaats.lijn]} H${plaats.x} V${plaats.naar}`;

function vanafPullUp(lijn) {
  const omhoog = PLAATSEN[`pullup${KORT[lijn]}`];
  const omlaag = PLAATSEN[`hub${KORT[lijn]}`];
  return [`M${omhoog.x} ${RAIL} V${LIJN_Y[lijn]} H${omlaag.x} V${MASSA}`];
}

function doelKanten({ bron, beideKanten, stroomNaarEigenKant }) {
  if (beideKanten) return ['hub', 'dev'];
  return [stroomNaarEigenKant ? EIGEN[bron.kant] : OVERKANT[bron.kant]];
}

function vanafBron(fase) {
  const { kant, lijn } = fase.bron;
  const kanten = doelKanten(fase);
  return kanten.map((doel) => naarWeerstand(BRON_X[kant], PLAATSEN[`${doel}${KORT[lijn]}`]));
}

export function stroomWegen(fase) {
  if (fase.bron) return vanafBron(fase);
  return fase.pullUp ? vanafPullUp(fase.pullUp) : [];
}

export function zigzag(x, midden) {
  const tanden = [-9, 9, -9, 9, -9, 9].map((dx, i) => `L${x + dx} ${midden - 25 + i * 10}`);
  return `M${x} ${midden - 30} ${tanden.join(' ')} L${x} ${midden + 30}`;
}
