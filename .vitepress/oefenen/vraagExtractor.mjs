import { leesQuiz } from '../simulaties/quiz/quizBlok.mjs';

const DETAILS = /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;

export function haalVragenUit(markdown) {
  const zonderCode = markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, (blok) =>
    blok.replace(/<(\/?)details/gi, '&lt;$1details'));
  return [...zonderCode.matchAll(DETAILS)].map((blok) => {
    const [, samenvatting, antwoord] = blok;
    const vraag = isAlgemeen(samenvatting) ? regelErvoor(zonderCode.slice(0, blok.index)) : samenvatting.trim();
    return { vraag, antwoord: kaartAntwoord(antwoord) };
  });
}

// Op een oefenkaart staan geen keuzes, enkel wat juist is.
function kaartAntwoord(antwoord) {
  const quiz = leesQuiz(antwoord);
  if (!quiz) return antwoord.trim();
  const juist = quiz.opties.filter((optie) => optie.juist).map((optie) => `**${optie.tekst}**`);
  return [...juist, quiz.uitleg].join('\n\n');
}

// "Antwoord" als titel zegt niets; de vraag staat dan op de regel erboven.
export function isAlgemeen(samenvatting) {
  return /^(toon )?(antwoord|oplossing)$/i.test(samenvatting.replace(/<[^>]+>|[*_:]/g, '').trim());
}

function regelErvoor(tekst) {
  return tekst.trimEnd().split('\n').at(-1).replace(/^#+\s*/, '').trim();
}
