import { vraagSleutel } from './vraagSleutel.mjs';

export function kaartSleutel(vraag) {
  const tekst = new DOMParser().parseFromString(vraag.vraagHtml, 'text/html').body.textContent;
  return vraagSleutel(vraag.link, tekst);
}
