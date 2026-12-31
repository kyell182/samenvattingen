// Lijntekeningen op een raster van 24, zodat ze de kleur en het thema van de pagina volgen.
const ICONEN = {
  pc: 'M3 4h18v12H3z M9 20h6 M12 16v4',
  laptop: 'M5 5h14v10H5z M2 19h20',
  telefoon: 'M7 2h10v20H7z M11 18h2',
  server: 'M4 3h16v7H4z M4 14h16v7H4z M8 6.5h.01 M8 17.5h.01',
  database: 'M4 6c0-3 16-3 16 0s-16 3-16 0v12c0 3 16 3 16 0V6 M4 12c0 3 16 3 16 0',
  router: 'M3 13h18v7H3z M7 16.5h.01 M11 16.5h.01 M12 13V9 M9 7a4 4 0 0 1 6 0 M6.5 4.5a8 8 0 0 1 11 0',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3 12h18 M12 3c3.5 3 3.5 15 0 18 M12 3c-3.5 3-3.5 15 0 18',
  wolk: 'M7 18h10a4 4 0 0 0 0-8a6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z',
  gebruiker: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M4 21c0-4 4-6 8-6s8 2 8 6',
  chip: 'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
  druppel: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  sneeuw: 'M12 3v18 M4 7.5l16 9 M4 16.5l16-9',
};

const icoon = (naam, x, y, maat) =>
  `<path class="icoon" transform="translate(${x - maat / 2} ${y - maat / 2}) scale(${maat / 24})" d="${ICONEN[naam]}"/>`;
