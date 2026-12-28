import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breekSchemaLabels, breekTekst } from './labelAfbreken.mjs';

const schema = (regel) => '```mermaid\nflowchart TD\n    ' + regel + '\n```\n';

test('korte tekst blijft op een regel', () => {
  assert.equal(breekTekst('Bedrijfsbehoefte'), 'Bedrijfsbehoefte');
});

test('lange tekst breekt tussen woorden', () => {
  assert.equal(breekTekst('Operationele toestand: wat doet het netwerk echt'), 'Operationele toestand: wat<br/>doet het netwerk echt');
});

test('labels in blokken, ruiten, pijlen en aanhalingstekens worden afgebroken', () => {
  const lang = 'een twee drie vier vijf zes zeven acht';
  const gebroken = 'een twee drie vier vijf zes<br/>zeven acht';
  for (const [voor, na] of [['A[', ']'], ['A{', '}'], ['A -->|', '| B'], ['A["', '"]:::dev']]) {
    assert.equal(breekSchemaLabels(schema(voor + lang + na)), schema(voor + gebroken + na));
  }
});

test('tekst buiten stroomschema\'s en andere schema\'s blijven ongemoeid', () => {
  const tekst = '[een heel lange linktekst die niet mag breken](x.md)\n```mermaid\nsequenceDiagram\n    A->>B: een heel lange boodschap die zo moet blijven\n```\n';
  assert.equal(breekSchemaLabels(tekst), tekst);
});
