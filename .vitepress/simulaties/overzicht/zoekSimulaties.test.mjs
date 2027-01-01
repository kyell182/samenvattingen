import assert from 'node:assert/strict';
import { test } from 'node:test';
import { zoekSimulaties } from './zoekSimulaties.mjs';

const kop = (id, titel) => [{ type: 'heading_open', attrGet: () => id }, { type: 'inline', content: titel }];
const blok = (content) => ({ type: 'html_inline', content });

test('koppelt elke simulatie aan de kop erboven', () => {
  const tokens = [...kop('lifecycle', '3. De **lifecycle**'), blok('<SpelerSimulatie naam="cyclus" />'),
    ...kop('usb', 'USB'), blok('<EnumeratieSimulatie />')];
  assert.deepEqual(zoekSimulaties(tokens), [
    { anker: 'lifecycle', titel: 'De lifecycle', naam: 'cyclus' },
    { anker: 'usb', titel: 'USB', naam: null },
  ]);
});

test('een quizvraag of gewone html is geen simulatie', () => {
  assert.deepEqual(zoekSimulaties([blok('<QuizVraag />'), blok('<details>')]), []);
});
