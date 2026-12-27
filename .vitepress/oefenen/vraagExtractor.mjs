const DETAILS = /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;

export function haalVragenUit(markdown) {
  const zonderCode = markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, (blok) =>
    blok.replace(/<(\/?)details/gi, '&lt;$1details'));
  return [...zonderCode.matchAll(DETAILS)].map((blok) => {
    const [, samenvatting, antwoord] = blok;
    const vraag = isAlgemeen(samenvatting) ? regelErvoor(zonderCode.slice(0, blok.index)) : samenvatting.trim();
    return { vraag, antwoord: antwoord.trim() };
  });
}

// "Antwoord" als titel zegt niets; de vraag staat dan op de regel erboven.
export function isAlgemeen(samenvatting) {
  return /^(toon )?(antwoord|oplossing)$/i.test(samenvatting.replace(/<[^>]+>|[*_:]/g, '').trim());
}

function regelErvoor(tekst) {
  return tekst.trimEnd().split('\n').at(-1).replace(/^#+\s*/, '').trim();
}
