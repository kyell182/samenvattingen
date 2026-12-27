// Een <details> met een takenlijst is een meerkeuzevraag. Op GitHub blijft het een gewone openklapbare vraag.
const OPTIE = /^- \[( |x)\] (.+)$/gm;
const DETAILS = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g;
const CODEBLOK = /(^```[\s\S]*?^```)/m;

export function leesQuiz(inhoud) {
  const tekst = inhoud.replace(/\r\n/g, '\n');
  const opties = [...tekst.matchAll(OPTIE)].map(([, teken, optie]) => ({ tekst: platteTekst(optie), juist: teken === 'x' }));
  if (opties.length < 2 || !opties.some((optie) => optie.juist)) return null;
  return { opties, uitleg: platteTekst(tekst.replace(OPTIE, '')) };
}

export function vervangQuizBlokken(markdown) {
  // De oneven delen zijn codeblokken; die blijven letterlijk staan.
  return markdown.split(CODEBLOK)
    .map((deel, index) => (index % 2 === 0 ? deel.replace(DETAILS, naarOnderdeel) : deel))
    .join('');
}

function naarOnderdeel(blok, vraag, inhoud) {
  const quiz = leesQuiz(inhoud);
  if (!quiz) return blok;
  const gegevens = encodeURIComponent(JSON.stringify({ vraag: platteTekst(vraag), ...quiz }));
  return `<QuizVraag gegevens="${gegevens}" />`;
}

function platteTekst(markdown) {
  return markdown.replace(/[*`]/g, '').trim();
}
