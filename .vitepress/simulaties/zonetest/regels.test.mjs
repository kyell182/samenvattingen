import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beoordeel, voerTestUit } from './regels.mjs';

const geslaagd = (situatie) => beoordeel(situatie).map((uitslag) => uitslag.isGeslaagd);

test('zonder toegepaste ACL is alles bereikbaar, dus de negatieve testen zakken', () => {
  assert.deepEqual(geslaagd('geen'), [true, true, false, false]);
  assert.deepEqual(geslaagd('los'), [true, true, false, false]);
});

test('een permit ip any any bovenaan maakt de deny nutteloos', () => {
  assert.equal(voerTestUit('volgorde', 'management').regel, 0);
  assert.deepEqual(geslaagd('volgorde'), [true, true, false, false]);
});

test('te streng blokkeert ook het gewenste verkeer', () => {
  assert.deepEqual(geslaagd('streng'), [false, false, true, true]);
});

test('de juiste ACL laat elke test slagen', () => {
  assert.deepEqual(geslaagd('juist'), [true, true, true, true]);
});
