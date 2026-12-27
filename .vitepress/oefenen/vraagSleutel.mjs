// Dezelfde sleutel op de pagina zelf en in de oefenmodus, zodat de voortgang gedeeld is.
export function vraagSleutel(paginaLink, vraag) {
  return `${decodeURI(paginaLink)}|${vraag.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase()}`;
}
