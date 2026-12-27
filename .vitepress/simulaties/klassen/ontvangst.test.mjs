import test from 'node:test';
import assert from 'node:assert/strict';
import { KLASSEN, ontvangstMoment } from './ontvangst.mjs';

const [a, b, c] = KLASSEN.map((klasse) => (tijd) => ontvangstMoment(klasse.vensters, tijd));

test('klasse A wacht tot na de volgende uplink', () => assert.equal(a(35), 80));
test('klasse B haalt het al in een ping slot', () => assert.equal(b(35), 38));
test('klasse C ontvangt meteen', () => assert.equal(c(35), 35));
test('klasse C wacht zolang het toestel zelf zendt', () => assert.equal(c(12), 16));
test('na het laatste venster moet A op een latere uplink wachten', () => assert.equal(a(95), null));
