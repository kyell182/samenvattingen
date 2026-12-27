import test from 'node:test';
import assert from 'node:assert/strict';
import { leesQuiz, vervangQuizBlokken } from './quizBlok.mjs';

const blok = '<details>\n<summary>Welke?</summary>\n\n- [ ] A\n- [x] **B**\n\nDaarom.\n\n</details>';

test('leest opties, het juiste antwoord en de uitleg', () => {
  const quiz = leesQuiz('\r\n- [ ] A\r\n- [x] **B**\r\n\r\nDaarom.\r\n');
  assert.deepEqual(quiz.opties, [{ tekst: 'A', juist: false }, { tekst: 'B', juist: true }]);
  assert.equal(quiz.uitleg, 'Daarom.');
});

test('een gewone openklapbare vraag blijft ongewijzigd', () => {
  const gewoon = '<details><summary>Vraag</summary>Antwoord</details>';
  assert.equal(vervangQuizBlokken(gewoon), gewoon);
});

test('een meerkeuzevraag wordt een onderdeel', () => {
  assert.match(vervangQuizBlokken(blok), /^<QuizVraag gegevens="[^"{}]+" \/>$/);
});

test('een voorbeeld in een codeblok blijft staan', () => {
  const code = '```html\n' + blok + '\n```';
  assert.equal(vervangQuizBlokken(code), code);
});
