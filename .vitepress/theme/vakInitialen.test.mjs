import test from 'node:test';
import assert from 'node:assert/strict';
import { vakInitialen } from './vakInitialen.mjs';

test('onderscheidt vakken die met dezelfde letters beginnen', () => {
  assert.deepEqual(['Electronica STEM', 'Electronics', 'AI math', 'Applied Math'].map(vakInitialen),
    ['ES', 'EL', 'AIM', 'AM']);
});

test('slaat vulwoorden over', () => {
  assert.equal(vakInitialen('Introduction to gaming'), 'IG');
});
