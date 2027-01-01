// Legt de toestellen zelf neer als het model geen plekken geeft: dan is elk berichtenmodel een scène.
const INDELING = (() => {
const PLAATSEN = {
  2: [[90, 240], [350, 240]],
  3: [[72, 320], [220, 160], [368, 320]],
  4: [[80, 150], [360, 150], [360, 330], [80, 330]],
};
const FIGUREN = { pc: 'laptop', globe: 'wolk' };
const KENT = ['laptop', 'router', 'server', 'telefoon', 'database', 'wolk', 'gebruiker', 'chip', 'hub'];

const figuurVan = (icoon) => {
  const figuur = FIGUREN[icoon] ?? icoon;
  return KENT.includes(figuur) ? figuur : 'server';
};

// Een kabel per paar dat ooit met elkaar praat.
function kabelsVan(scenarios) {
  const paren = scenarios.flatMap((s) => s.stappen).filter((s) => s.bericht).map((s) => [s.van, s.naar].sort());
  return [...new Map(paren.map((p) => [p.join('>'), p])).values()];
}

const maak = ({ partijen, scenarios }) => ({
  plekken: Object.fromEntries(partijen.map((p, i) => {
    const [x, y] = PLAATSEN[partijen.length][i];
    return [p.naam, { x, y, sprite: figuurVan(p.figuur ?? p.icoon) }];
  })),
  kabels: kabelsVan(scenarios),
});

return { maak };
})();
