import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { bouwAlle } from './bouwAlle.mjs';

// De builder weigert een model met een fout, dus slagen betekent dat elk model klopt.
test('elk simulatiemodel levert een pagina op', () => {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'simulaties-'));
  const aantal = bouwAlle(map);
  assert.equal(fs.readdirSync(map).length, aantal);
  fs.rmSync(map, { recursive: true });
});
