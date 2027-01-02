// Pixelfiguren en een 5x7-lettertype, zodat de scène er echt 8-bit uitziet zonder extern font.
const PIXELS = (() => {
const KLEUR = { k: '#10131f', w: '#ffffff', g: '#c3cadb', d: '#6b7392', b: '#3aa7e0', o: '#f08a34', O: '#c25d17', y: '#ffd23f', r: '#e5383b', n: '#3ec46d' };
const SPRITES = {
  laptop: ['..kkkkkkkkkk..', '..ksssssssskk.', '..kswsssssskk.', '..ksssssssskk.', '..ksssssssskk.', '..kkkkkkkkkk..', '.kggggggggggk.', 'kgdgdgdgdgdggk', 'kggggddddggggk', 'kkkkkkkkkkkkkk'],
  router: ['..k........k..', '..k........k..', '..k........k..', 'kkkkkkkkkkkkkk', 'koooooooooooOk', 'koooooooooooOk', 'kOnOOnOOyOOOOk', 'kOOOOOOOOOOOOk', 'kkkkkkkkkkkkkk', '.kk........kk.'],
  server: ['kkkkkkkkkk', 'kggggggggk', 'kgnggddddk', 'kkkkkkkkkk', 'kggggggggk', 'kgyggddddk', 'kkkkkkkkkk', 'kggggggggk', 'kgnggddddk', 'kkkkkkkkkk'],
  bestand: ['kkkkkk..', 'kwwwwkk.', 'kwwwwkgk', 'kwddddwk', 'kwwwwwwk', 'kwddddwk', 'kwwwwwwk', 'kwdddwwk', 'kwwwwwwk', 'kkkkkkkk'],
  container: ['kkkkkkkkkkkkk', 'kbbbbbbbbbbbk', 'kbkbkbkbkbkbk', 'kbkbkbkbkbkbk', 'kbkbkbkbkbkbk', 'kbbbbbbbbbbbk', 'kkkkkkkkkkkkk'],
  pakket: ['kkkkkkkkkkk', 'kkwwwwwwwkk', 'kwkwwwwwkwk', 'kwwkwwwkwwk', 'kwwwkkkwwwk', 'kwwwwwwwwwk', 'kkkkkkkkkkk'],
};
const LETTERS = {
  A: 'EHHVHHH', B: 'UHHUHHU', C: 'EHGGGHE', D: 'UHHHHHU', E: 'VGGUGGV', F: 'VGGUGGG', G: 'EHGNHHF', H: 'HHHVHHH', I: 'E44444E', J: '72222IC',
  K: 'HIKOKIH', L: 'GGGGGGV', M: 'HRLLHHH', N: 'HPLJHHH', O: 'EHHHHHE', P: 'UHHUGGG', Q: 'EHHHLID', R: 'UHHUKIH', S: 'FGGE11U', T: 'V444444',
  U: 'HHHHHHE', V: 'HHHHHA4', W: 'HHHLLLA', X: 'HHA4AHH', Y: 'HHA4444', Z: 'V1248GV', '?': 'EH12404', '!': '4444404', '-': '000V000', ':': '0440440', ' ': '0000000',
};

const blok = (x, y, b, h, kleur) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${kleur}"/>`;

// `scherm` is de kleur van het laptopscherm (letter s in de figuur).
function sprite(naam, x, y, maat, scherm = KLEUR.b) {
  const rijen = SPRITES[naam];
  const links = x - (rijen[0].length * maat) / 2, boven = y - (rijen.length * maat) / 2;
  return rijen.flatMap((rij, r) => [...rij].map((l, k) => (l === '.' ? '' : blok(links + k * maat, boven + r * maat, maat, maat, l === 's' ? scherm : KLEUR[l])))).join('');
}

// Grote titel in pixels, gecentreerd op x, met een donkere slagschaduw.
function opschrift(tekst, x, y, kleur) {
  const maat = Math.max(2, Math.min(5, Math.floor(420 / (tekst.length * 6))));
  const links = x - (tekst.length * 6 * maat - maat) / 2;
  const pad = [...tekst].flatMap((letter, n) => [...(LETTERS[letter] ?? LETTERS['?'])].flatMap((rij, r) => [0, 1, 2, 3, 4]
    .filter((k) => parseInt(rij, 32) & (16 >> k))
    .map((k) => `M${links + (n * 6 + k) * maat} ${y + r * maat}h${maat}v${maat}h${-maat}z`))).join('');
  return `<path d="${pad}" fill="none" stroke="${KLEUR.k}" stroke-width="5"/><path d="${pad}" fill="${KLEUR.k}" transform="translate(3 3)"/><path d="${pad}" fill="${kleur}"/>`;
}

return { KLEUR, blok, sprite, opschrift };
})();
