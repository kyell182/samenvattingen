// Speelt een gebouwde simulatie door in een headless browser en maakt op vraag schermafbeeldingen.
// gebruik: node gedeeld/test.mjs <pagina.html> [map voor schermafbeeldingen]
// Staat je browser niet op een gewone plek, geef het pad dan op in de variabele BROWSER.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const SCHERMEN = [{ naam: 'desktop', breedte: 1280, hoogte: 900 }, { naam: 'gsm', breedte: 390, hoogte: 844 }];
// Een headless venster wordt niet smaller dan dit; de gsm-weergave zit daarom in een kader.
const KLEINSTE_VENSTER = 500;

const FOUTEN_OPVANGEN = `<script>const FOUTEN = []; addEventListener('error', (e) => FOUTEN.push(e.message));</script>`;

// Dit draait in de pagina zelf en gebruikt de functies van de speler.
const DOORSPELEN = `<script>(() => {
  const regels = [];
  const juiste = () => [...$('keuzes').children].find((k) => k.dataset.sleutel === sleutelVan(stappen()[stap]));
  MODEL.scenarios.forEach(({ naam }, i) => {
    herstart(i, false);
    stappen().forEach(() => $('verder').click());
    if (stap !== stappen().length) FOUTEN.push(naam + ': bekijken raakt niet tot het einde');
    herstart(i, true);
    while (stap < stappen().length && juiste()) juiste().click();
    if (stap !== stappen().length) FOUTEN.push(naam + ': zelf proberen loopt vast na stap ' + stap);
    regels.push(naam + ': ' + stappen().length + ' stappen');
  });
  herstart(0, true);
  const voor = stap;
  [...$('keuzes').children].find((k) => k.dataset.sleutel !== sleutelVan(stappen()[stap]))?.click();
  if (stap !== voor) FOUTEN.push('een foute keuze gaat toch verder');
  const uitslag = document.createElement('pre');
  uitslag.id = 'uitslag';
  uitslag.textContent = encodeURIComponent(JSON.stringify({ regels, fouten: FOUTEN }));
  document.body.append(uitslag);
})()</script>`;

const EINDTOESTAND = '<script>herstart(0, false); stappen().forEach(() => ga(stap + 1));</script>';

const browser = BROWSERS.find((pad) => pad && fs.existsSync(pad));
const werkmap = fs.mkdtempSync(path.join(os.tmpdir(), 'simulatie-test-'));

function schrijf(naam, inhoud) {
  const pad = path.join(werkmap, naam);
  fs.writeFileSync(pad, inhoud);
  return pathToFileURL(pad).href;
}

const open = (opties) => execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
  `--user-data-dir=${path.join(werkmap, 'profiel')}`, '--virtual-time-budget=60000', ...opties],
{ encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 20 * 1024 * 1024 });

function speelDoor(pagina) {
  const met = pagina.replace('<script>', () => `${FOUTEN_OPVANGEN}\n<script>`) + DOORSPELEN;
  const gevonden = open(['--dump-dom', schrijf('spel.html', met)]).match(/<pre id="uitslag">([^<]+)<\/pre>/);
  return gevonden ? JSON.parse(decodeURIComponent(gevonden[1])) : { regels: [], fouten: ['de pagina gaf geen uitslag: kijk in de console'] };
}

function fotografeer(pagina, map) {
  fs.mkdirSync(map, { recursive: true });
  const adres = schrijf('einde.html', pagina + EINDTOESTAND);
  for (const { naam, breedte, hoogte } of SCHERMEN) {
    const smal = breedte < KLEINSTE_VENSTER;
    const doel = smal ? schrijf('kader.html', `<body style="margin:0"><iframe src="${adres}" width="${breedte}" height="${hoogte}" style="border:0"></iframe>`) : adres;
    const foto = path.resolve(map, `${naam}.png`);
    open([`--window-size=${Math.max(breedte, KLEINSTE_VENSTER)},${hoogte}`, `--screenshot=${foto}`, doel]);
    console.log(`foto: ${foto}`);
  }
}

const [bron, fotomap] = process.argv.slice(2);
if (!bron) throw new Error('gebruik: node gedeeld/test.mjs <pagina.html> [map voor schermafbeeldingen]');
if (!browser) throw new Error('geen Chrome of Edge gevonden: zet het pad in de variabele BROWSER');

const pagina = fs.readFileSync(bron, 'utf8');
const { regels, fouten } = speelDoor(pagina);
regels.forEach((regel) => console.log(regel));
fouten.forEach((melding) => console.log(`FOUT ${melding}`));
if (fotomap) fotografeer(pagina, fotomap);
fs.rmSync(werkmap, { recursive: true, force: true });
console.log(fouten.length ? `${fouten.length} fouten` : 'alles speelt door');
process.exitCode = fouten.length ? 1 : 0;
