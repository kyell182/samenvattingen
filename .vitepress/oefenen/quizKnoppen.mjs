import { vraagSleutel } from './vraagSleutel.mjs';
import { isAlgemeen } from './vraagExtractor.mjs';
import { maakVoortgang, GEKEND, NIET_GEKEND } from './voortgang.mjs';

// Zet onder elk openklapbaar antwoord twee knoppen en toont bovenaan de voortgang.
export function voegQuizKnoppenToe(inhoud, paginaLink) {
  const vragen = [...inhoud.querySelectorAll('details:not([data-quiz])')];
  const meerkeuze = [...inhoud.querySelectorAll('.quiz')];
  if (vragen.length + meerkeuze.length === 0) return;
  const voortgang = maakVoortgang(window.localStorage);
  const sleutels = [
    ...vragen.map((vraag) => vraagSleutel(paginaLink, vraagTekst(vraag))),
    ...meerkeuze.map((quiz) => quiz.dataset.sleutel),
  ];
  const balk = maakElement('div', 'quiz-voortgang');
  const werkBij = () => {
    const gekend = voortgang.aantalGekend(sleutels);
    balk.textContent = `${gekend} van ${sleutels.length} vragen gekend op deze pagina`;
    balk.style.setProperty('--deel', `${(gekend / sleutels.length) * 100}%`);
  };
  vragen.forEach((vraag, index) => maakKnoppen(vraag, sleutels[index], voortgang, werkBij));
  inhoud.addEventListener('voortgang-gewijzigd', werkBij);
  plaatsOnderTitel(inhoud, balk);
  werkBij();
}

// Onder de titel, zodat de pagina met haar naam begint en niet met een teller.
function plaatsOnderTitel(inhoud, balk) {
  const titel = inhoud.querySelector('h1');
  if (titel) titel.after(balk);
  else inhoud.prepend(balk);
}

function vraagTekst(vraag) {
  const samenvatting = vraag.querySelector('summary')?.textContent ?? '';
  return isAlgemeen(samenvatting) ? vraag.previousElementSibling?.textContent ?? samenvatting : samenvatting;
}

function maakKnoppen(vraag, sleutel, voortgang, werkBij) {
  const rij = maakElement('div', 'quiz-knoppen');
  const toon = () => { vraag.dataset.quiz = voortgang.status(sleutel) ?? 'open'; };
  for (const [status, tekst] of [[GEKEND, 'Kende ik'], [NIET_GEKEND, 'Nog niet']]) {
    const knop = maakElement('button', status, tekst);
    knop.type = 'button';
    knop.addEventListener('click', () => {
      voortgang.bewaar(sleutel, status);
      toon();
      werkBij();
    });
    rij.append(knop);
  }
  vraag.append(rij);
  toon();
}

function maakElement(soort, klasse, tekst = '') {
  const element = document.createElement(soort);
  element.className = klasse;
  element.textContent = tekst;
  return element;
}
