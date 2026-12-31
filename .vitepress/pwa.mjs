import { basisPad } from './instellingen.mjs';

const MERKKLEUR = '#4f46e5';
const ACHTERGROND = '#0f1117';
// Groter wordt niet vooraf gedownload: enkele foto's van meerdere MB zouden elke installatie zwaar maken.
const GROOTSTE_VOORAF = 2 * 1024 * 1024;
const MAAND_IN_SECONDEN = 30 * 24 * 60 * 60;

export const pwaKoppen = [
  ['link', { rel: 'icon', type: 'image/svg+xml', href: `${basisPad}icoon.svg` }],
  ['link', { rel: 'apple-touch-icon', href: `${basisPad}icoon-180.png` }],
  ['meta', { name: 'theme-color', content: MERKKLEUR }],
];

export const pwaOpties = {
  // Een nieuwe versie neemt meteen over, zodat niemand op verouderde leerstof blijft hangen.
  registerType: 'autoUpdate',
  // Zonder dit stopt de build bij elk bestand boven de grens in plaats van het over te slaan.
  showMaximumFileSizeToCacheInBytesWarning: true,
  manifest: {
    name: 'Samenvattingen',
    short_name: 'Samenvattingen',
    description: 'Samenvattingen ICT en netwerken',
    lang: 'nl-BE',
    display: 'standalone',
    theme_color: MERKKLEUR,
    background_color: ACHTERGROND,
    icons: [
      { src: 'icoon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icoon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icoon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{html,js,css,json,svg,png,jpg,jpeg,webp,woff2}'],
    maximumFileSizeToCacheInBytes: GROOTSTE_VOORAF,
    navigateFallback: null,
    runtimeCaching: [{
      urlPattern: ({ request }) => request.destination === 'image',
      handler: 'CacheFirst',
      options: { cacheName: 'grote-beelden', expiration: { maxEntries: 60, maxAgeSeconds: MAAND_IN_SECONDEN } },
    }],
  },
};
