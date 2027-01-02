const stuur = (van, naar, bericht, detail, extra) => ({ van, naar, bericht, detail, ...extra });
const gebeurt = (bij, gebeurtenis, extra) => ({ bij, gebeurtenis, ...extra });

const pr = stuur('Jij', 'GitHub', 'pull request', 'je branch', { soort: 'bestand', hint: 'Je werkt niet rechtstreeks op main.', uitleg: 'Je pusht een branch en opent een pull request.' });
const testPr = gebeurt('GitHub', 'test-job groen', { hint: 'Wat gebeurt er eerst met een pull request?', uitleg: 'De tests draaien op een verse cloud-VM van GitHub. De deploy wordt overgeslagen.' });
const merge = stuur('Jij', 'GitHub', 'merge', 'naar main', { soort: 'bestand', hint: 'Groen is nog niet live.', uitleg: 'Door te mergen start er een nieuwe run op main.' });
const testRood = (uitleg) => gebeurt('GitHub', 'test-job rood', { toestand: { GitHub: 'rood' }, hint: 'Wat als een test faalt?', uitleg });
const testMain = gebeurt('GitHub', 'test-job groen', { hint: 'Main wordt opnieuw getest.', uitleg: 'Op main draaien dezelfde tests nog eens voor er gedeployd wordt.' });
const haalt = stuur('Productie', 'GitHub', 'werkvraag', 'van de runner', { hint: 'Wie neemt het initiatief: GitHub of de server?', uitleg: 'De runner op de server maakt zelf de verbinding naar buiten. Er hoeft geen poort open.' });
const job = stuur('GitHub', 'Productie', 'deploy-job', 'needs: test', { soort: 'container', hint: 'De job mag pas na groene tests.', uitleg: 'GitHub geeft de deploy-job aan de runner.' });
const bouwt = gebeurt('Productie', 'compose up --build', { toestand: { Productie: 'nieuwe versie' }, hint: 'Wat doet de runner met de code?', uitleg: 'Checkout, images bouwen en starten met Docker Compose.' });
const speelt = (versie, uitleg) => stuur('Speler', 'Productie', 'spelverzoek', versie, { toestand: { Speler: versie }, hint: 'Welke versie krijgt de speler?', uitleg });

const MODEL = {
  type: 'scene',
  titel: 'Van push tot speler',
  intro: 'Volg je wijziging naar productie. Vereenvoudigd: de school proxy tussen speler en server is weggelaten.',
  theorie: [
    { kop: 'CI en CD', tekst: 'CI test of de wijzigingen samen werken. CD zet de code na groene tests automatisch live.' },
    { kop: 'Twee runners', tekst: 'De test-job draait in de cloud van GitHub, de deploy-job op je eigen productieserver.' },
  ],
  bronnen: [{ naam: 'GitHub: self-hosted runners', url: 'https://docs.github.com/en/actions/concepts/runners/self-hosted-runners' }],
  partijen: [
    { naam: 'Jij', icoon: 'laptop', start: 'klaar' }, { naam: 'GitHub', icoon: 'wolk', start: 'klaar' },
    { naam: 'Productie', icoon: 'server', start: 'oude versie' }, { naam: 'Speler', icoon: 'gebruiker', start: 'wacht' },
  ],
  rust: ['klaar', 'wacht', 'oude versie'], doelen: ['nieuwe versie'],
  scenarios: [
    { naam: 'Alles groen', doel: 'Je tests slagen en je mergt.', stappen: [pr, testPr, merge, testMain, haalt, job, bouwt,
      speelt('nieuwe versie', 'De speler krijgt je wijziging zonder dat je op de server moest inloggen.')] },
    { naam: 'Test rood in de PR', doel: 'Een test faalt al in de pull request.', stappen: [pr,
      testRood('De check is rood. Je fixt je branch en pusht opnieuw.'),
      speelt('oude versie', 'Er is niets gemerged, dus er verandert niets voor de speler.')] },
    { naam: 'Test rood op main', doel: 'Na het mergen faalt er een test op main.', stappen: [pr, testPr, merge,
      testRood('Door needs: test start de deploy-job niet.'),
      speelt('oude versie', 'De spelers houden de werkende versie.')] },
    { naam: 'Runner staat uit', doel: 'De runner op de server draait niet.', stappen: [pr, testPr, merge, testMain,
      gebeurt('Productie', 'runner offline', { toestand: { Productie: 'runner uit' }, hint: 'Wie moet het werk komen halen?', uitleg: 'Niemand vraagt om werk, dus de deploy-job blijft wachten.' }),
      speelt('oude versie', 'De game draait gewoon verder, maar nog zonder je wijziging.')] },
  ],
};
