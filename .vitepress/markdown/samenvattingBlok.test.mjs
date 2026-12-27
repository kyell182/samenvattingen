import test from 'node:test';
import assert from 'node:assert/strict';
import { herstelSamenvattingen } from './samenvattingBlok.mjs';

test('een meerregelige summary wordt een eigen blok', () => {
  const bron = '<summary><strong>\nVraag\n</strong></summary>';
  assert.equal(herstelSamenvattingen(bron), '<summary>\n\nVraag\n\n</summary>');
});

test('een summary op één regel blijft ongewijzigd', () => {
  const bron = '<summary><strong>Vraag</strong></summary>';
  assert.equal(herstelSamenvattingen(bron), bron);
});
