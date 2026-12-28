import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { linkDoel } from './linkDoel.mjs';

const wortel = fileURLToPath(new URL('../..', import.meta.url));

test('externe links en ankers blijven ongewijzigd', () => {
  assert.equal(linkDoel('https://example.com', 'README.md', wortel), 'https://example.com');
  assert.equal(linkDoel('#kop', 'README.md', wortel), '#kop');
});

test('een README-link wordt de map zelf', () => {
  assert.equal(linkDoel('./challenges/README.md', '2de-jaar/cybersecurity/README.md', wortel), './challenges/');
});

test('een bestand dat geen pagina is opent op GitHub', () => {
  const doel = linkDoel('./IoT%20Systems%20-%20volledige%20samenvatting.pdf', '3de-jaar/iot-systems/samenvattingen/README.md', wortel);
  assert.match(doel, /github\.com\/.+\/blob\/main\/3de-jaar\/iot-systems\/samenvattingen\/IoT%20Systems/);
});
