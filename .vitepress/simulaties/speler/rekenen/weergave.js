// Een berekening die regel per regel groeit, zoals een uitgewerkte oefening.
const WEERGAVE = (() => {
const titel = (s) => s.titel;
const sleutel = (s) => s.regel;
const vraag = (s) => s.vraag ?? `${s.titel}: welke regel klopt?`;

const regel = (stap) => (s, i) => {
  if (i >= stap) return `<div class="regel">${i + 1}. ${s.titel}</div>`;
  return `<div class="regel gevuld${i === stap - 1 ? ' nu' : ''}">${i + 1}. ${s.titel}<b>${s.regel}</b></div>`;
};

// Een balk toont na de laatste stap hoe groot de uitkomst is tegenover de andere opgaven.
const balk = ({ balk: b }) => (b ? `<div class="vergelijk">${b.tekst}<div style="width:${(100 * b.waarde) / b.max}%"></div></div>` : '');

// Heeft de opgave een opstelling (schakeling, netwerk, hefboom), dan staat die boven de berekening.
function tekenSchema(svg, { schema }, stap) {
  svg.style.display = schema ? 'block' : 'none';
  if (!schema) return;
  svg.setAttribute('viewBox', `0 0 ${schema.breedte} ${schema.hoogte}`);
  svg.setAttribute('aria-label', schema.beschrijving);
  svg.innerHTML = schema.teken(stap);
}

function teken(svg, extra, scenario, stap) {
  tekenSchema(svg, scenario, stap);
  const gegevens = scenario.gegevens.map((g) => `<span>${g}</span>`).join('');
  extra.innerHTML = `<div class="gegevens">${gegevens}</div>` + scenario.stappen.map(regel(stap)).join('')
    + (stap === scenario.stappen.length ? balk(scenario) : '');
}

function animeer(svg, duur) {
  document.querySelector('.regel.nu')?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: duur / 2, easing: 'ease-out' });
}

return { titel, sleutel, vraag, teken, animeer };
})();
