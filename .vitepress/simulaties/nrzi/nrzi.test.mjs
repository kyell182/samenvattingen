import test from 'node:test';
import assert from 'node:assert/strict';
import { codeerNrzi, voegStuffbitsToe, leesBits } from './nrzi.mjs';

test('volgt het voorbeeld uit het hoofdstuk', () => {
  const niveaus = codeerNrzi(leesBits('0110 1010')).map((stap) => Number(stap.isHoog));
  assert.deepEqual(niveaus, [0, 0, 0, 1, 1, 0, 0, 1]);
});

test('voegt een 0 toe na zes enen', () => {
  const stappen = voegStuffbitsToe(leesBits('11111111'));
  assert.equal(stappen.map((stap) => stap.bit).join(''), '111111011');
  assert.equal(stappen[6].isStuffbit, true);
});

test('negeert andere tekens', () => {
  assert.deepEqual(leesBits('1a 0-2'), [1, 0]);
});
