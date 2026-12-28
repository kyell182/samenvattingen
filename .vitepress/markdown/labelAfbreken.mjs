// Zet lange labels in stroomschema's op meerdere regels, zodat een blok naar onder groeit in plaats van in de breedte.
const MAX_TEKENS = 28;
const STROOMSCHEMA = /^(```mermaid\n\s*(?:flowchart|graph)\b[\s\S]*?^```)/m;
// Tekst tussen aanhalingstekens, anders tussen [ ], { } of | |.
const LABEL = /"([^"\n]+)"|([[{|])([^"[\]{}|\n]+)(?=[\]}|])/g;
const REGELEINDE = /<br\s*\/?>/i;

export function breekTekst(tekst) {
  const regels = [''];
  for (const woord of tekst.split(' ')) {
    const huidig = regels.at(-1);
    if (huidig && huidig.length + woord.length + 1 > MAX_TEKENS) regels.push(woord);
    else regels[regels.length - 1] = huidig ? `${huidig} ${woord}` : woord;
  }
  return regels.join('<br/>');
}

const breekLabel = (label) => label.split(REGELEINDE).map(breekTekst).join('<br/>');

function herschrijf(alles, tussenAanhaling, teken, kaal) {
  if (tussenAanhaling !== undefined) return `"${breekLabel(tussenAanhaling)}"`;
  return teken + breekLabel(kaal);
}

export function breekSchemaLabels(markdown) {
  // De oneven delen zijn stroomschema's; de rest blijft letterlijk staan.
  return markdown.replace(/\r\n/g, '\n').split(STROOMSCHEMA)
    .map((deel, index) => (index % 2 ? deel.replace(LABEL, herschrijf) : deel))
    .join('');
}
