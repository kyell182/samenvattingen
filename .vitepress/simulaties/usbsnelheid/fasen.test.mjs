import test from 'node:test';
import assert from 'node:assert/strict';
import { bepaalFasen, RUSTSPANNING } from './fasen.mjs';
import { stroomWegen } from './tekening.mjs';

const plaatsen = (fase) => fase.weerstanden.map((weerstand) => weerstand.plaats);

test('de spanningsdeler geeft 3,0 V', () => {
  assert.equal(RUSTSPANNING.toFixed(1), '3.0');
});

test('LowSpeed heeft de pull-up aan D-, FullSpeed aan D+', () => {
  assert.ok(plaatsen(bepaalFasen('low', true)[0]).includes('pullupDm'));
  assert.ok(plaatsen(bepaalFasen('full', true)[0]).includes('pullupDp'));
});

test('HighSpeed halveert van 0,8 V naar 0,4 V en verliest de pull-up', () => {
  const fasen = bepaalFasen('high', true);
  assert.equal(fasen[2].dMin.toFixed(1), '0.8');
  assert.equal(fasen.at(-1).dPlus.toFixed(1), '0.4');
  assert.ok(!plaatsen(fasen.at(-1)).includes('pullupDp'));
});

test('een oude hub houdt een HighSpeed-apparaat op FullSpeed', () => {
  assert.match(bepaalFasen('high', false).at(-1).besluit, /FullSpeed/);
});

test('in rust loopt de stroom van de pull-up naar de pull-down', () => {
  assert.deepEqual(stroomWegen(bepaalFasen('full', true)[0]), ['M470 30 V130 H165 V300']);
});

test('na de terminatie verdeelt de stroom zich over beide kanten', () => {
  assert.equal(stroomWegen(bepaalFasen('high', true).at(-1)).length, 2);
});
