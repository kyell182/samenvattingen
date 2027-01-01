import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ankerNaam } from './anker.mjs';

test('een genummerde kop krijgt geen voorvoegsel', () => {
  assert.equal(ankerNaam('1. Het grote plaatje'), '1-het-grote-plaatje');
});

test('leestekens vallen weg en accenten blijven, zoals op GitHub', () => {
  assert.equal(ankerNaam('Alles samen: één (1) vraag?'), 'alles-samen-één-1-vraag');
  assert.equal(ankerNaam('Git & GitHub'), 'git--github');
});
