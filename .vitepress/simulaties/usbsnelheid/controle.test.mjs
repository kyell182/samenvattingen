import test from 'node:test';
import assert from 'node:assert/strict';
import { foutenIn } from './controle.mjs';

const fullSpeed = { pullupDp: '1,5k', pullupDm: 'geen', hubDp: '15k', hubDm: '15k', devDp: 'geen', devDm: 'geen' };

test('een juist FullSpeed-schema heeft geen fouten', () => {
  assert.deepEqual(foutenIn('full', fullSpeed), []);
});

test('hetzelfde schema is fout voor LowSpeed: beide pull-ups', () => {
  assert.equal(foutenIn('low', fullSpeed).length, 2);
});

test('HighSpeed heeft 45 ohm aan beide kanten en geen pull-up', () => {
  const highSpeed = { pullupDp: 'geen', pullupDm: 'geen', hubDp: '45', hubDm: '45', devDp: '45', devDm: '45' };
  assert.deepEqual(foutenIn('high', highSpeed), []);
});
