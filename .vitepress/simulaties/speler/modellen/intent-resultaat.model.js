const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const vraag = [
  stuur('Activity A', 'Systeem', 'launch(intent)', 'Intent(this, B)', {
    toestand: { 'Activity A': 'wacht' }, hint: 'A maakt B niet zelf aan.',
    uitleg: 'A heeft vooraf een launcher geregistreerd en geeft het systeem nu de opdracht.' }),
  stuur('Systeem', 'Activity B', 'onCreate', 'met de extras', {
    toestand: { 'Activity B': 'vooraan', 'Activity A': 'gestopt' }, hint: 'Iemand moet B eerst aanmaken.',
    uitleg: 'Het systeem maakt B aan. A verdwijnt uit beeld maar blijft in de back stack.' }),
];
const terug = (detail, uitleg) => stuur('Systeem', 'Activity A', 'callback', detail, {
  toestand: { 'Activity A': 'vooraan' }, hint: 'A moet het antwoord nog krijgen.', uitleg });

const MODEL = {
  type: 'berichten',
  titel: 'Een resultaat terugkrijgen van een andere activity',
  intro: 'A start B en wil een antwoord. Volg wie wat doorgeeft en speel het daarna zelf na.',
  bronnen: [{ naam: 'Android: een resultaat opvragen', url: 'https://developer.android.com/training/basics/intents/result' }],
  theorie: [
    { kop: 'Intent', tekst: 'Een boodschap aan het systeem: ik wil dat dit gebeurt. Expliciet noemt ze een klasse, impliciet een actie.' },
    { kop: 'Resultaat', tekst: 'registerForActivityResult geeft een launcher. B zet het antwoord met setResult en sluit met finish.' },
  ],
  partijen: [{ naam: 'Activity A', icoon: 'telefoon', start: 'vooraan' }, { naam: 'Systeem', icoon: 'chip', start: 'klaar' }, { naam: 'Activity B', icoon: 'telefoon', start: 'niet' }],
  rust: ['niet', 'weg', 'gestopt', 'klaar'], doelen: ['vooraan'],
  scenarios: [
    { naam: 'Bevestigen', doel: 'De gebruiker vult in B een naam in en bevestigt.', stappen: [...vraag,
      stuur('Activity B', 'Systeem', 'setResult + finish', 'RESULT_OK, naam', {
        toestand: { 'Activity B': 'weg' }, hint: 'B zet eerst het antwoord klaar en sluit zichzelf.',
        uitleg: 'B stopt de naam in een intent, zet RESULT_OK en roept finish aan.' }),
      terug('RESULT_OK + data', 'De callback van A leest de naam uit resultaat.data.')] },
    { naam: 'Terugknop', doel: 'De gebruiker drukt in B op terug zonder te bevestigen.', stappen: [...vraag,
      stuur('Activity B', 'Systeem', 'terugknop', 'geen setResult', {
        toestand: { 'Activity B': 'weg' }, hint: 'De gebruiker bevestigt niets.',
        uitleg: 'B wordt van de stapel gehaald. Er is geen antwoord gezet.' }),
      terug('RESULT_CANCELED', 'De callback loopt wel, maar zonder gegevens. Controleer dus altijd de resultCode.')] },
    { naam: 'Niemand past', doel: 'A stuurt een impliciete intent waarvoor geen enkele app een filter heeft.', stappen: [
      stuur('Activity A', 'Systeem', 'startActivity', 'Intent("mijn.ACTIE")', {
        hint: 'A vraagt eerst iets aan het systeem.', uitleg: 'Een impliciete intent noemt enkel een actie. Het systeem zoekt wie ze aankan.' }),
      gebeurt('Systeem', 'zoekt een filter', { hint: 'Het systeem vergelijkt eerst met alle intent filters.',
        uitleg: 'Geen enkele filter heeft deze action samen met category DEFAULT.' }),
      stuur('Systeem', 'Activity A', 'fout', 'ActivityNotFoundException', {
        toestand: { 'Activity A': 'gecrasht' }, hint: 'Zonder kandidaat kan er niets starten.',
        uitleg: 'Vang je de uitzondering niet op, dan crasht de app.' })] },
  ],
};
