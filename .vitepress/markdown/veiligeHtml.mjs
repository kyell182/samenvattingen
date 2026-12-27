import { SIMULATIE_NAMEN } from '../simulaties/namen.mjs';

const TOEGELATEN = new Set(('a abbr b blockquote br caption center code col colgroup dd del details div dl dt em ' +
  'figcaption figure h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre s small source span strong sub summary ' +
  'sup table tbody td tfoot th thead tr u ul video').split(' '));

const EIGEN_ONDERDELEN = new Set(['ClientOnly', 'VakOverzicht', 'Oefenmodus', ...SIMULATIE_NAMEN]);

// Vue struikelt over losse <...> en {{...}} in gewone tekst; die worden letterlijk getoond.
export function ontsnapOnbekendeTags(html) {
  return html.replace(/<(\/?)([^\s/>]*)([^<>]*)>?/g, (stuk, slash, tag) => {
    if (stuk.startsWith('<!--') || TOEGELATEN.has(tag.toLowerCase()) || EIGEN_ONDERDELEN.has(tag)) return stuk;
    return stuk.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  });
}

export function ontsnapAccolades(html) {
  return html.replace(/\{\{/g, '&#123;&#123;');
}
