import test from 'node:test';
import assert from 'node:assert/strict';
import { BEGINSTAND, GROOTSTE, zoom, verschuif } from './zoomStand.mjs';

test('het punt onder de muis blijft op zijn plaats', () => {
  assert.deepEqual(zoom(BEGINSTAND, 2, { x: 10, y: -4 }), { schaal: 2, x: -10, y: 4 });
});

test('zoomen blijft binnen de grenzen', () => {
  assert.equal(zoom(BEGINSTAND, 100).schaal, GROOTSTE);
});

test('verschuiven behoudt de schaal', () => {
  assert.deepEqual(verschuif(BEGINSTAND, 5, 6), { schaal: 1, x: 5, y: 6 });
});
