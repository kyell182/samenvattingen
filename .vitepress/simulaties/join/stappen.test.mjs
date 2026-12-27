import test from 'node:test';
import assert from 'node:assert/strict';
import { STAPPEN } from './stappen.mjs';

test('de AppKey staat nooit in een bericht', () => {
  assert.ok(STAPPEN.every((stap) => !stap.bericht?.includes('AppKey')));
});

test('na de join heeft het toestel dezelfde sessiesleutels als de serverkant', () => {
  const { toestel, netwerk, applicatie } = STAPPEN.at(-1);
  for (const sleutel of ['NwkSKey', 'AppSKey']) {
    assert.ok(toestel.includes(sleutel) && [...netwerk, ...applicatie].includes(sleutel));
  }
});
