import test from 'node:test';
import assert from 'node:assert/strict';
import { haalVragenUit } from './vraagExtractor.mjs';
import { maakVoortgang, GEKEND } from './voortgang.mjs';
import { vraagSleutel } from './vraagSleutel.mjs';
import { schud } from './schud.mjs';

test('haalt vraag en antwoord uit een details-blok', () => {
  const vragen = haalVragenUit('<details><summary>Wat?</summary>\n\nDit.\n</details>');
  assert.deepEqual(vragen, [{ vraag: 'Wat?', antwoord: 'Dit.' }]);
});

test('neemt de regel erboven als de titel enkel Antwoord zegt', () => {
  const [vraag] = haalVragenUit('**1.1. Wat is data?**\n<details><summary>Antwoord</summary>\nFeiten.\n</details>');
  assert.equal(vraag.vraag, '**1.1. Wat is data?**');
});

test('bewaart en telt de voortgang', () => {
  const data = new Map();
  const voortgang = maakVoortgang({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });
  voortgang.bewaar('a', GEKEND);
  assert.equal(voortgang.aantalGekend(['a', 'b']), 1);
});

test('de sleutel negeert opmaak en URL-codering', () => {
  assert.equal(vraagSleutel('/a%20b/', ' Wat  is\nhet? '), '/a b/|watishet');
});

test('schudden behoudt alle vragen', () => {
  assert.deepEqual(schud([1, 2, 3], () => 0).sort(), [1, 2, 3]);
});
