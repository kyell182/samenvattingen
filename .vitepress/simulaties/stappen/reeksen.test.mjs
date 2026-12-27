import test from 'node:test';
import assert from 'node:assert/strict';
import { REEKSEN } from './reeksen.mjs';

test('elke stap gaat tussen twee verschillende partijen en heeft uitleg', () => {
  for (const { partijen, stappen } of Object.values(REEKSEN)) {
    for (const [van, naar, bericht, uitleg] of stappen) {
      assert.ok(partijen[van] && partijen[naar] && van !== naar);
      assert.ok(bericht && uitleg);
    }
  }
});
