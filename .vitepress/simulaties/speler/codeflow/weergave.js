// Loopt door de code: links het gelopen pad per baan, rechts de functie waar je nu bent.
const WEERGAVE = (() => {
const BAAN = 220, RIJ = 104, VAK_B = 196, VAK_H = 60, KOP = 44, ZICHTBAAR = 5.4;
// Lange functies tonen we als een venster rond de huidige regel.
const MAX_REGELS = 22;
let vorigeSchuif = 0;

const veilig = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const functie = (s) => MODEL.functies[s.naar];
const titel = (s) => functie(s).naam;
const baanVan = (f) => MODEL.banen.findIndex((b) => b.id === f.baan);
const midden = (f) => baanVan(f) * BAAN + BAAN / 2;
const top_ = (rij) => KOP + 12 + rij * RIJ;

function banen(hoogte) {
  return MODEL.banen.map((b, i) => `<g class="baan kleur-${b.kleur}">
    <rect x="${i * BAAN + 4}" y="0" width="${BAAN - 8}" height="${hoogte}" rx="14"/>
    <text x="${i * BAAN + BAAN / 2}" y="24">${veilig(b.naam)}</text></g>`).join('');
}

function vak(s, rij, staat) {
  const f = functie(s), x = midden(f) - VAK_B / 2, y = top_(rij);
  const vink = staat === 'gedaan' ? `<path class="vink" d="M${x + 10} ${y + 30}l5 5 9-10"/>` : '';
  return `<g class="vak ${staat} kleur-${MODEL.banen[baanVan(f)].kleur}" data-rij="${rij}">
    <rect x="${x}" y="${y}" width="${VAK_B}" height="${VAK_H}" rx="12"/>${vink}
    <text class="naam" x="${midden(f)}" y="${y + 23}">${veilig(f.naam)}</text>
    <text class="bestand" x="${midden(f)}" y="${y + 43}">${veilig(f.bestand.split('/').pop())}</text></g>`;
}

function verbinding(van, naar, rij, klasse) {
  const x1 = midden(functie(van)), x2 = midden(functie(naar));
  const y1 = top_(rij - 1) + VAK_H, y2 = top_(rij) - 3, half = (y1 + y2) / 2;
  const label = naar.bericht
    ? `<g class="bericht"><rect x="${(x1 + x2) / 2 - naar.bericht.length * 4 - 10}" y="${half - 11}" width="${naar.bericht.length * 8 + 20}" height="22" rx="11"/>
       <text x="${(x1 + x2) / 2}" y="${half}">${veilig(naar.bericht)}</text></g>` : '';
  return `<path class="lijn ${klasse}" marker-end="url(#pijlpunt)" d="M${x1} ${y1}C${x1} ${half + 14} ${x2} ${half - 14} ${x2} ${y2}"/>${label}`;
}

function pad(lijst, stap) {
  const huidig = Math.max(0, stap - 1);
  // De volgende stap schemert al door, behalve als de lezer die zelf moet raden.
  const laatste = Math.min(lijst.length - 1, stap === 0 ? 0 : proberen ? huidig : huidig + 1);
  if (stap === 0 && proberen) return '';
  return lijst.slice(0, laatste + 1).map((s, i) => {
    const staat = i >= stap ? 'straks' : i === huidig ? 'nu' : 'gedaan';
    const lijn = i ? verbinding(lijst[i - 1], s, i, staat) : '';
    return lijn + vak(s, i, staat);
  }).join('');
}

const KLEURING = /(#.*$|\/\/.*$)|('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`)|\b(async|await|def|class|function|const|let|return|if|elif|else|for|while|in|not|and|or|try|except|finally|raise|new|switch|case|break|None|True|False|null|true|false)\b/g;

function kleur(regel) {
  let uit = '', vanaf = 0;
  for (const m of regel.matchAll(KLEURING)) {
    const soort = m[1] ? 'commentaar' : m[2] ? 'tekst' : 'woord';
    uit += veilig(regel.slice(vanaf, m.index)) + `<span class="${soort}">${veilig(m[0])}</span>`;
    vanaf = m.index + m[0].length;
  }
  return uit + veilig(regel.slice(vanaf));
}

function codeRegels(f, zoek) {
  const regels = f.code.split('\n');
  const huidig = zoek ? regels.findIndex((r) => r.includes(zoek)) : -1;
  const begin = Math.max(0, Math.min(regels.length - MAX_REGELS, huidig - Math.floor(MAX_REGELS / 2)));
  const deel = regels.slice(begin, begin + MAX_REGELS).map((r, i) => {
    const nummer = begin + i;
    return `<li value="${f.van + nummer}"${nummer === huidig ? ' class="hier"' : ''}><code>${kleur(r) || ' '}</code></li>`;
  }).join('');
  const meer = (toon) => (toon ? '<p class="meer">⋯</p>' : '');
  return `${meer(begin > 0)}<ol>${deel}</ol>${meer(begin + MAX_REGELS < regels.length)}`;
}

function paneel(s) {
  if (!s) return '<p class="leeg">Hier verschijnt de code van de functie waar je bent.</p>';
  const f = functie(s);
  const mee = s.mee ? `<p class="mee"><b>Gaat mee</b> <code>${veilig(s.mee)}</code></p>` : '';
  return `<div class="codekop kleur-${MODEL.banen[baanVan(f)].kleur}"><b>${veilig(f.naam)}</b><span>${veilig(f.bestand)}:${f.van}</span></div>${mee}${codeRegels(f, s.regel)}`;
}

function teken(svg, extra, { stappen }, stap) {
  const hoogte = KOP + ZICHTBAAR * RIJ;
  const schuif = Math.max(0, stap - 3) * RIJ;
  svg.setAttribute('viewBox', `0 0 ${MODEL.banen.length * BAAN} ${hoogte}`);
  svg.setAttribute('aria-label', stap ? `stap ${stap}: ${titel(stappen[stap - 1])}` : 'nog niet begonnen');
  svg.innerHTML = `<defs><marker id="pijlpunt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>
    <clipPath id="venster"><rect x="0" y="${KOP - 4}" width="100%" height="${hoogte - KOP + 4}"/></clipPath></defs>
    ${banen(hoogte)}<g clip-path="url(#venster)"><g id="pad" data-schuif="${schuif}" transform="translate(0 ${-schuif})">${pad(stappen, stap)}</g></g>`;
  svg.querySelectorAll('.vak:not(.straks)').forEach((g) => { g.onclick = () => { pauzeer(); ga(Number(g.dataset.rij) + 1); }; });
  extra.innerHTML = paneel(stappen[stap - 1]);
}

function animeer(svg, duur) {
  const groep = svg.querySelector('#pad');
  const naar = Number(groep.dataset.schuif);
  groep.animate([{ transform: `translateY(${-vorigeSchuif}px)` }, { transform: `translateY(${-naar}px)` }], { duration: duur, easing: 'cubic-bezier(.22,1,.36,1)' });
  vorigeSchuif = naar;
  const lijn = [...groep.querySelectorAll('.lijn.nu')].pop();
  if (!lijn) return;
  const stip = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  stip.setAttribute('r', 7);
  stip.setAttribute('class', 'pakket');
  groep.append(stip);
  const lengte = lijn.getTotalLength();
  const punten = Array.from({ length: 21 }, (_, i) => lijn.getPointAtLength((lengte * i) / 20));
  stip.animate(punten.map((p) => ({ transform: `translate(${p.x}px, ${p.y}px)` })), { duration: duur, easing: 'ease-in-out', fill: 'forwards' })
    .finished.then(() => stip.remove());
}

return { titel, teken, animeer, vraag: () => 'Welke functie komt nu?' };
})();
