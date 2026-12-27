import test from 'node:test';
import assert from 'node:assert/strict';
import { STAPPEN, TOESTANDEN } from './stappen.mjs';

test('de toestanden gaan nooit achteruit', () => {
  const volgorde = STAPPEN.map((stap) => TOESTANDEN.indexOf(stap.toestand));
  assert.deepEqual(volgorde, [...volgorde].sort((a, b) => a - b));
});

test('pas na de configuratie mag er meer dan 100 mA getrokken worden', () => {
  assert.ok(STAPPEN.slice(0, -1).every((stap) => stap.stroom === '100 mA'));
  assert.equal(STAPPEN.at(-1).toestand, 'Configured');
});
