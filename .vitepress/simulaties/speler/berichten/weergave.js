// Berichten tussen partijen, van boven naar onder in de tijd.
const WEERGAVE = (() => {
const BREEDTE = 440, RIJ = 52;
// Met iconen schuift alles onder de namen een eind naar beneden.
const EXTRA = MODEL.partijen.some((p) => p.icoon) ? 42 : 0;
const KOP = 82 + EXTRA;
// Bij drie partijen staan de kolommen dichter: hou lucht tussen de labels.
const PIL = Math.min(132, (BREEDTE - 176) / Math.max(1, MODEL.partijen.length - 1) - 14);

const kolom = (naam) => {
  const i = MODEL.partijen.findIndex((p) => p.naam === naam);
  return 96 + (i * (BREEDTE - 176)) / Math.max(1, MODEL.partijen.length - 1);
};
const titel = (s) => {
  if (!s.bericht) return `${s.bij}: ${s.gebeurtenis}`;
  return `${s.van} stuurt ${s.bericht}${s.verloren ? ', maar het gaat verloren' : ''}`;
};

// De toestand van elke partij na de eerste `aantal` stappen.
function toestanden(stappen, aantal) {
  const nu = Object.fromEntries(MODEL.partijen.map((p) => [p.naam, p.start]));
  stappen.slice(0, aantal).forEach((s) => Object.assign(nu, s.toestand));
  return nu;
}

const kopVan = ({ naam, icoon: beeldje }, toestand, hoogte) => {
  const x = kolom(naam);
  const soort = MODEL.rust?.includes(toestand) ? 'dicht' : MODEL.doelen?.includes(toestand) ? 'klaar' : '';
  const teken = beeldje ? `<circle class="rondje" cx="${x}" cy="23" r="21"/>${icoon(beeldje, x, 23, 26)}` : '';
  return `${teken}<text class="naam" x="${x}" y="${20 + EXTRA}">${naam}</text>
    <rect class="pil ${soort}" x="${x - PIL / 2}" y="${30 + EXTRA}" width="${PIL}" height="24" rx="12"/><text class="piltekst" x="${x}" y="${46 + EXTRA}">${toestand}</text>
    <line class="lijn" x1="${x}" y1="${60 + EXTRA}" x2="${x}" y2="${hoogte}"/>`;
};

function berichtVan(s, y) {
  const van = kolom(s.van), naar = kolom(s.naar), richting = Math.sign(naar - van);
  const eind = s.verloren ? (van + naar) / 2 : naar;
  const kop = s.verloren
    ? `<path class="pijl kwijt" d="M${eind - 7} ${y - 7}l14 14m0-14l-14 14"/>`
    : `<path class="kop" d="M${eind} ${y}l${-11 * richting} -6v12z"/>`;
  return `<path class="pijl ${s.verloren ? 'kwijt' : ''}" data-pijl d="M${van} ${y}H${eind}"/>
    <g data-kop>${kop}</g>
    <text x="${(van + naar) / 2}" y="${y - 10}"><tspan font-weight="700">${s.bericht}</tspan> <tspan class="detail">${s.detail || ''}</tspan></text>`;
}

const gebeurtenisVan = (s, y) => {
  const x = kolom(s.bij), b = Math.max(150, s.gebeurtenis.length * 7.4);
  const links = Math.max(4, Math.min(BREEDTE - b - 4, x - b / 2));
  return `<rect class="vak" x="${links}" y="${y - 16}" width="${b}" height="30" rx="8"/><text x="${links + b / 2}" y="${y + 4}">${s.gebeurtenis}</text>`;
};

const rijVan = (stap) => (s, i) => {
  const y = KOP + i * RIJ + 24;
  if (i >= stap) return `<text class="nummer" x="16" y="${y + 4}">${i + 1}</text>`;
  const nu = i === stap - 1;
  return `<g ${nu ? 'data-nu' : 'opacity=".75"'}>${nu ? `<rect class="nuband" x="0" y="${y - 27}" width="${BREEDTE}" height="48" rx="8"/>` : ''}
    <text class="nummer" x="16" y="${y + 4}">${i + 1}</text>${s.bericht ? berichtVan(s, y) : gebeurtenisVan(s, y)}</g>`;
};

// De hoogte hangt af van het aantal stappen, zodat de tekening niet verspringt.
function teken(svg, extra, { stappen }, stap) {
  const hoogte = KOP + stappen.length * RIJ;
  const nu = toestanden(stappen, stap);
  svg.setAttribute('viewBox', `0 0 ${BREEDTE} ${hoogte}`);
  svg.setAttribute('aria-label', MODEL.partijen.map((p) => `${p.naam}: ${nu[p.naam]}`).join(', '));
  svg.innerHTML = MODEL.partijen.map((p) => kopVan(p, nu[p.naam], hoogte)).join('') + stappen.map(rijVan(stap)).join('');
}

// Laat de pijl van de zender naar de ontvanger groeien.
function animeer(svg, duur) {
  const pijl = svg.querySelector('[data-nu] [data-pijl]');
  if (!pijl) return;
  const lengte = pijl.getTotalLength();
  pijl.animate([{ strokeDasharray: lengte, strokeDashoffset: lengte }, { strokeDasharray: lengte, strokeDashoffset: 0 }], { duration: duur, easing: 'ease-in-out' });
  svg.querySelector('[data-nu] [data-kop]').animate([{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], { duration: duur });
}

return { titel, teken, animeer };
})();
