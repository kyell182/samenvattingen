// Berichten als scène: een pakketje loopt zichtbaar van toestel naar toestel.
const WEERGAVE = (() => {
const STIJLEN = { pixel: PIXELSTIJL, rustig: RUSTIGESTIJL };
const stijlnaam = MODEL.scene?.stijl ?? 'rustig';
const stijl = STIJLEN[stijlnaam];
const scene = { routes: {}, hoeken: {}, ...(MODEL.scene?.plekken ? {} : INDELING.maak(MODEL)), ...MODEL.scene };
const plek = (naam) => scene.plekken[naam];
const titel = (s) => (s.bericht ? `${s.van} stuurt ${s.bericht}${s.verloren ? ', maar het gaat verloren' : ''}` : `${s.bij}: ${s.gebeurtenis}`);
let puntenNu = [];

// De haltes van een bericht. Gaat het verloren, dan stopt het onderweg.
function route(s) {
  const tussen = s.via ?? scene.routes[`${s.van}>${s.naar}`] ?? [];
  const haltes = [s.van, ...tussen, s.naar];
  if (!s.verloren) return haltes;
  return haltes.slice(0, s.stopt ? haltes.indexOf(s.stopt) + 1 : -1);
}

// Kabels lopen haaks; de knikken tussen twee toestellen staan in het model.
function punten(haltes) {
  const { hoeken } = scene;
  return haltes.flatMap((naam, i) => {
    if (!i) return [[plek(naam).x, plek(naam).y]];
    const vorige = haltes[i - 1];
    const knik = hoeken[`${vorige}>${naam}`] ?? [...(hoeken[`${naam}>${vorige}`] ?? [])].reverse();
    return [...knik, [plek(naam).x, plek(naam).y]];
  });
}

// Losse woorden in de scène, zoals "internet".
const opschriften = () => (scene.opschriften ?? []).map((o) => `<text class="zonenaam" x="${o.x}" y="${o.y}">${o.tekst}</text>`).join('');

const kabels = () => scene.kabels.map((k) => stijl.kabelpad(punten(k)))
  .map((d) => `<path class="kabel" d="${d}"/><path class="kern" d="${d}"/>`).join('');

const soortVan = (toestand) => (MODEL.doelen.includes(toestand) ? 'klaar' : !toestand || MODEL.rust.includes(toestand) ? 'rust' : 'bezig');

function toestel(naam, toestanden) {
  const { x, y, sprite: figuur } = plek(naam);
  const toestand = toestanden[naam], soort = soortVan(toestand);
  const toon = toestand && MODEL.partijen.find((p) => p.naam === naam)?.toonToestand !== false;
  return stijl.toestel(figuur, x, y, soort) + stijl.naam(naam, x, y) + (toon ? stijl.toestand(toestand, soort, x, y) : '');
}

// Een open poortje boven een router die zelf al naar buiten heeft gestuurd.
const gat = (naam) => stijl.poort(plek(naam).x, plek(naam).y);

function kop(s) {
  if (!s) return stijl.kop('Wie begint?', 'gewoon', '');
  if (s.verloren) return stijl.kop('Geblokkeerd!', 'fout', s.detail ?? '');
  const gelukt = Object.values(s.toestand || {}).some((t) => MODEL.doelen.includes(t));
  return stijl.kop(s.bericht || s.gebeurtenis, gelukt ? 'goed' : 'gewoon', s.detail ?? '');
}

function pakket(s) {
  if (!s?.bericht) return '';
  const [x, y] = puntenNu.at(-1);
  const kruis = s.verloren ? `<g class="kruis">${stijl.kruis(x, y)}</g>` : '';
  return `<g data-pakket style="transform: translate(${x}px, ${y}px)">${stijl.pakket(s.soort)}</g>${kruis}`;
}

// Zonder tussenhaltes strandt een verloren bericht halverwege de kabel.
function baan(s) {
  const haltes = route(s);
  if (haltes.length > 1) return punten(haltes);
  const [a, b] = punten([s.van, s.naar]);
  return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]];
}

// Wie zelf iets doet, krijgt een ring: zo zie je over welk toestel het gaat.
const nadruk = (s) => (s?.gebeurtenis ? `<circle class="nadruk" cx="${plek(s.bij).x}" cy="${plek(s.bij).y}" r="44"/>` : '');

function teken(svg, extra, { stappen }, stap) {
  const gedaan = stappen.slice(0, stap), nu = gedaan.at(-1);
  const toestanden = Object.assign(Object.fromEntries(MODEL.partijen.map((p) => [p.naam, p.start])), ...gedaan.map((s) => s.toestand));
  puntenNu = nu?.bericht ? baan(nu) : [];
  svg.classList.add(stijlnaam);
  svg.setAttribute('viewBox', '0 0 440 440');
  svg.setAttribute('aria-label', nu ? titel(nu) : MODEL.intro);
  const spoor = puntenNu.length ? `<path class="spoor" d="${stijl.kabelpad(puntenNu)}"/>` : '';
  svg.innerHTML = stijl.achtergrond(scene) + opschriften() + kabels() + spoor + nadruk(nu) + Object.keys(scene.plekken).map((n) => toestel(n, toestanden)).join('')
    + gedaan.filter((s) => s.gat).map((s) => gat(s.gat)).join('') + pakket(nu) + kop(nu);
}

// Het pakketje volgt de kabel; elk stuk krijgt tijd volgens zijn lengte.
function animeer(svg, duur) {
  const lengtes = puntenNu.map((p, i) => (i ? Math.hypot(p[0] - puntenNu[i - 1][0], p[1] - puntenNu[i - 1][1]) : 0));
  const totaal = lengtes.reduce((som, l) => som + l, 0);
  let afgelegd = 0;
  const beelden = puntenNu.map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: Math.min(1, (afgelegd += lengtes[i]) / totaal) }));
  if (totaal) svg.querySelector('[data-pakket]')?.animate(beelden, { duration: duur, easing: 'ease-in-out' });
  svg.querySelector('.kruis')?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], { duration: duur });
}

return { titel, teken, animeer };
})();
