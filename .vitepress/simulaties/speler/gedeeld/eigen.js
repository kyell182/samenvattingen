// Eigen waarden: de lezer vult zelf in, en het model maakt er een scenario van.
// Het komt als laatste in de scenario's, zodat bekijken en zelf proberen gewoon werken.
function zetEigenKlaar() {
  if (!MODEL.eigen) return;
  const { velden, maak } = MODEL.eigen;
  const plek = MODEL.scenarios.length;
  const standaard = Object.fromEntries(velden.map((v) => [v.veld, v.standaard]));
  MODEL.scenarios.push({ ...maak(standaard), naam: 'Eigen waarden' });
  $('eigen').prepend(...velden.map(eigenVeld));
  $('eigen').onsubmit = (gebeurtenis) => {
    gebeurtenis.preventDefault();
    const { waarden, melding } = leesEigen(velden);
    $('eigenMelding').textContent = melding;
    if (melding) return;
    MODEL.scenarios[plek] = { ...maak(waarden), naam: 'Eigen waarden' };
    herstart(plek);
  };
}

function eigenVeld({ veld, naam, eenheid, standaard }) {
  const label = document.createElement('label');
  label.textContent = eenheid ? `${naam} (${eenheid})` : naam;
  const invoer = Object.assign(document.createElement('input'), { name: veld, autocomplete: 'off' });
  invoer.value = typeof standaard === 'number' ? standaard.toLocaleString('nl-BE', { useGrouping: false }) : standaard;
  if (typeof standaard === 'number') invoer.inputMode = 'decimal';
  label.append(invoer);
  return label;
}

// Geeft de waarden terug, of een melding die zegt wat de lezer moet aanpassen.
function leesEigen(velden) {
  const waarden = {};
  for (const { veld, naam, standaard, min, max, patroon, vorm } of velden) {
    const tekst = $('eigen').elements[veld].value.trim();
    if (typeof standaard !== 'number') {
      if (!new RegExp(patroon).test(tekst)) return { melding: `${naam}: ${vorm}` };
      waarden[veld] = tekst;
      continue;
    }
    const getal = Number(tekst.replace(',', '.'));
    if (!tekst || !(getal >= min && getal <= max)) return { melding: `${naam}: geef een getal van ${min.toLocaleString('nl-BE')} tot ${max.toLocaleString('nl-BE')}.` };
    waarden[veld] = getal;
  }
  return { waarden, melding: MODEL.eigen.controleer?.(waarden) || '' };
}
