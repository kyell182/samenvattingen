import test from 'node:test';
import assert from 'node:assert/strict';
import { filterJaren } from './vakFilter.mjs';

const jaren = [
  { titel: '1ste jaar', vakken: [{ titel: 'PCB design', tekst: 'printplaten' }] },
  { titel: '2de jaar', vakken: [{ titel: 'Linux', tekst: 'containers' }] },
];

test('filtert op jaar', () => {
  assert.deepEqual(filterJaren(jaren, '2de jaar', '').map((jaar) => jaar.titel), ['2de jaar']);
});

test('zoekt in titel en omschrijving en verbergt lege jaren', () => {
  assert.deepEqual(filterJaren(jaren, '', 'PRINT').map((jaar) => jaar.titel), ['1ste jaar']);
});
