export const PARTIJEN = ['Host (PC)', 'Hub', 'Apparaat'];
export const TOESTANDEN = ['Powered', 'Default', 'Address', 'Configured'];
const HOST = 0;
const HUB = 1;
const APPARAAT = 2;

const powered = { toestand: 'Powered', adres: 'nog geen', stroom: '100 mA' };
const standaard = { toestand: 'Default', adres: '0', stroom: '100 mA' };
const geadresseerd = { toestand: 'Address', adres: '5 (voorbeeld)', stroom: '100 mA' };

export const STAPPEN = [
  { titel: 'Aansluiten', van: HUB, naar: APPARAAT, bericht: 'voeding op VBUS', ...powered,
    uitleg: 'Je steekt het apparaat in. De hub geeft voeding. Het apparaat mag nu hoogstens 100 mA trekken.' },
  { titel: 'Hub detecteert', van: APPARAAT, naar: HUB, bericht: 'D+ of D- wordt hoog', ...powered,
    uitleg: 'De pull-up van het apparaat wint van de pull-down van 15 kohm in de hub. Zo merkt de hub dat er iets is.' },
  { titel: 'Host op de hoogte', van: HUB, naar: HOST, bericht: 'melding via interrupt endpoint', ...powered,
    uitleg: 'Een hub kan niet zelf beginnen: de host vraagt zijn interrupt endpoint regelmatig op. Daarna stuurt de host "Get Port Status".' },
  { titel: 'Low of Full Speed', van: HUB, naar: HOST, bericht: 'poortstatus: welke snelheid', ...powered,
    uitleg: 'De hub kijkt welke lijn hoog is (D- is Low, D+ is Full Speed) en antwoordt dat aan de host.' },
  { titel: 'Reset', van: HOST, naar: HUB, bericht: 'Set Port Feature: reset', ...standaard,
    uitleg: 'De hub houdt D+ en D- minstens 10 ms laag (SE0). Daarna staat het apparaat in zijn beginstand.' },
  { titel: 'High Speed nagaan', van: APPARAAT, naar: HUB, bericht: 'Chirp K, antwoord K J K J K J', ...standaard,
    uitleg: 'Dit gebeurt nog tijdens de reset, en enkel als het apparaat High Speed kan.' },
  { titel: 'Reset voorbij', van: HOST, naar: HUB, bericht: 'Get Port Status', ...standaard,
    uitleg: 'De host controleert dat de poort uit reset is. Het apparaat luistert nu op adres 0.' },
  { titel: 'Eerste 8 bytes', van: HOST, naar: APPARAAT, bericht: 'Get Descriptor: device, 8 bytes', ...standaard,
    uitleg: 'Het achtste byte is bMaxPacketSize0: zo weet de host hoe groot de pakketten van EP0 mogen zijn. Windows reset daarna nog eens.' },
  { titel: 'Adres geven', van: HOST, naar: APPARAAT, bericht: 'Set Address', ...geadresseerd,
    uitleg: 'Het apparaat krijgt een uniek adres van 1 tot 127. Zo komt adres 0 vrij voor het volgende apparaat.' },
  { titel: 'Alles uitlezen', van: APPARAAT, naar: HOST, bericht: 'alle descriptors', ...geadresseerd,
    uitleg: 'De host vraagt nu de volledige device descriptor en de configuration descriptor met interfaces en endpoints.' },
  { titel: 'Driver laden', van: HOST, naar: HOST, bericht: 'zoek driver op klasse of VID en PID', ...geadresseerd,
    uitleg: 'Windows zoekt het best passende INF-bestand: voor de klasse, of van de fabrikant met dit VID en PID.' },
  { titel: 'Configureren', van: HOST, naar: APPARAAT, bericht: 'Set Configuration', toestand: 'Configured', adres: '5 (voorbeeld)', stroom: 'tot 500 mA',
    uitleg: 'De driver kiest een configuratie. De interfaces werken nu en het apparaat mag de gevraagde stroom trekken.' },
];
