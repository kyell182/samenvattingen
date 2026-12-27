import test from 'node:test';
import assert from 'node:assert/strict';
import { ontsnapOnbekendeTags, ontsnapAccolades } from './veiligeHtml.mjs';

test('bekende tags blijven, onbekende worden tekst', () => {
  assert.equal(ontsnapOnbekendeTags('<details><url></details>'), '<details>&lt;url&gt;</details>');
});

test('eigen Vue-onderdelen blijven werken', () => {
  assert.equal(ontsnapOnbekendeTags('<ClientOnly><Oefenmodus /></ClientOnly>'), '<ClientOnly><Oefenmodus /></ClientOnly>');
});

test('dubbele accolades worden niet door Vue gelezen', () => {
  assert.equal(ontsnapAccolades('{{x}}'), '&#123;&#123;x}}');
});
