import test from 'node:test';
import assert from 'node:assert/strict';
import { zendtijdMs, datarate, berichtenPerDag } from './airtime.mjs';

test('zendtijd bij SF7 en SF12 voor 10 bytes', () => {
  assert.equal(zendtijdMs({ sf: 7, bandbreedte: 125000, bytes: 10 }).toFixed(1), '41.2');
  assert.equal(zendtijdMs({ sf: 12, bandbreedte: 125000, bytes: 10 }).toFixed(1), '991.2');
});

test('datarate bij SF7 op 125 kHz', () => {
  assert.equal(Math.round(datarate({ sf: 7, bandbreedte: 125000 })), 5469);
});

test('volgt het rekenvoorbeeld uit het hoofdstuk', () => {
  assert.equal(berichtenPerDag(2000, 0.01), 432);
});
