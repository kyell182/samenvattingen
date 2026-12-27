import test from 'node:test';
import assert from 'node:assert/strict';
import { bepaalFasen } from './fasen.mjs';
import { spoor } from './signaal.mjs';

test('het spoor heeft een stuk per fase', () => {
  const fasen = bepaalFasen('high', true);
  assert.equal(spoor(fasen, 'dPlus').match(/H/g).length, fasen.length);
});

test('de toestanden van een HighSpeed-onderhandeling volgen elkaar op', () => {
  const toestanden = bepaalFasen('high', true).map((fase) => fase.toestand);
  assert.deepEqual(toestanden, ['J', 'SE0', 'K', 'K', 'J', 'data']);
});
