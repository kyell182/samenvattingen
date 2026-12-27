import test from 'node:test';
import assert from 'node:assert/strict';
import { berichtVelden, verpakking } from './velden.mjs';

test('10 bytes data geven 23 bytes in de lucht', () => {
  assert.deepEqual(verpakking(berichtVelden(10)), { totaal: 23, procent: 57 });
});
