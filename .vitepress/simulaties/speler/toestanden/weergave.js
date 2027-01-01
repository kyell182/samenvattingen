// Toestanden met pijlen; het gelopen pad licht op en eigen waarden tonen wat er verandert.
const WEERGAVE = (() => {
const HALF_B = 60, HALF_H = 18;
const vak = (id) => MODEL.toestanden.find((t) => t.id === id);
const titel = (s) => vak(s.naar).naam ?? s.naar;

// Het punt op de rand van een vak, in de richting van een ander punt.
function opRand(van, doel) {
  const dx = doel.x - van.x, dy = doel.y - van.y;
  const deel = Math.min(Math.abs((HALF_B + 2) / (dx || 1e-9)), Math.abs((HALF_H + 2) / (dy || 1e-9)));
  return { x: van.x + dx * deel, y: van.y + dy * deel };
}

// boog: hoever de pijl omhoog (negatief) of omlaag buigt. verschuif: evenwijdig opzij, voor heen en terug.
const pijl = (gelopen) => ([van, naar, { boog = 0, verschuif = 0, stippel = false } = {}]) => {
  const a = vak(van), b = vak(naar);
  const midden = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + boog * 2 };
  const begin = opRand(a, boog ? midden : b), eind = opRand(b, boog ? midden : a);
  const bocht = boog ? `Q${midden.x} ${midden.y} ` : 'L';
  const klasse = `pijl${stippel ? ' stippel' : ''}${gelopen.has(`${van}>${naar}`) ? ' gelopen' : ''}`;
  return `<path class="${klasse}" data-pad="${van}>${naar}" d="M${begin.x} ${begin.y + verschuif}${bocht}${eind.x} ${eind.y + verschuif}"/>`;
};

const knoop = (nu) => ({ id, x, y, soort = 'gewoon', naam = id, icoon: beeldje }) => `
  <g data-id="${id}" class="soort-${soort}${id === nu ? ' nu' : ''}">
    <rect x="${x - HALF_B}" y="${y - HALF_H}" width="${HALF_B * 2}" height="${HALF_H * 2}" rx="8"/><text x="${beeldje ? x + 10 : x}" y="${y}">${naam}</text>${beeldje ? icoon(beeldje, x - 38, y, 20) : ''}</g>`;

const nummer = ([id, n]) => {
  const { x, y } = vak(id);
  return `<g class="volgnummer"><circle cx="${x - 56}" cy="${y - 16}" r="9"/><text x="${x - 56}" y="${y - 16}">${n}</text></g>`;
};

const punt = (id, kleur) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11"
  markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:${kleur}"/></marker>`;

// Volgt de stappen tot nu: waar we staan, welke pijlen gelopen zijn en welke waarden gelden.
function loop({ start, stappen }, aantal) {
  const verloop = { nu: start, vorige: start, gelopen: new Set(), nummers: new Map(), waarden: { ...MODEL.waarden }, voor: { ...MODEL.waarden } };
  stappen.slice(0, aantal).forEach((s) => {
    verloop.voor = { ...verloop.waarden };
    Object.assign(verloop.waarden, s.waarden);
    if (!s.naar) return;
    verloop.gelopen.add(`${verloop.nu}>${s.naar}`);
    verloop.nummers.set(s.naar, verloop.nummers.size + 1);
    [verloop.vorige, verloop.nu] = [verloop.nu, s.naar];
  });
  return verloop;
}

const waardeVak = (voor) => ([naam, waarde]) =>
  `<div class="waarde${voor[naam] !== waarde ? ' anders' : ''}">${naam}<b>${waarde}</b></div>`;

// Lange namen krimpen tot ze binnen hun vak passen.
function pasTekst(tekst) {
  const lengte = tekst.getComputedTextLength();
  if (lengte > 108) tekst.style.fontSize = `${(13 * 108) / lengte}px`;
}

function teken(svg, extra, scenario, stap) {
  const { nu, vorige, gelopen, nummers, waarden, voor } = loop(scenario, stap);
  const notities = (MODEL.notities || []).map((n) => `<text class="notitie" x="${n.x}" y="${n.y}">${n.tekst}</text>`);
  svg.setAttribute('viewBox', `0 0 ${MODEL.breedte} ${MODEL.hoogte}`);
  svg.setAttribute('aria-label', `huidige toestand: ${nu || 'nog geen'}`);
  svg.innerHTML = punt('punt', 'var(--zacht)') + punt('puntAan', '#f59e0b') + MODEL.overgangen.map(pijl(gelopen)).join('')
    + notities.join('') + MODEL.toestanden.map(knoop(nu)).join('') + [...nummers].map(nummer).join('');
  svg.dataset.laatste = stap && scenario.stappen[stap - 1].naar ? `${vorige}>${nu}` : '';
  svg.querySelectorAll('g[data-id] text').forEach(pasTekst);
  const beeld = MODEL.beeld ? MODEL.beeld(waarden, nu) : '';
  extra.innerHTML = beeld + Object.entries(waarden).map(waardeVak(voor)).join('');
}

function animeer(svg, duur) {
  const pad = svg.dataset.laatste && svg.querySelector(`[data-pad="${svg.dataset.laatste}"]`);
  if (!pad) return;
  const lengte = pad.getTotalLength();
  pad.animate([{ strokeDasharray: lengte, strokeDashoffset: lengte }, { strokeDasharray: lengte, strokeDashoffset: 0 }], { duration: duur, easing: 'ease-in-out' });
}

return { titel, teken, animeer };
})();
