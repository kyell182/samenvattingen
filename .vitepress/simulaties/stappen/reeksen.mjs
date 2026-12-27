// Processen die je in een les stap voor stap kan doorklikken. Elke stap: [van, naar, bericht, uitleg].
const HOST = 0;
const DEVICE = 1;

export const REEKSEN = {
  'usb-enumeratie': {
    titel: 'Klik door de enumeratie van een USB-apparaat',
    partijen: ['Host en hub', 'Apparaat'],
    stappen: [
      [DEVICE, HOST, 'ingestoken', 'De hub geeft voeding (max. 100 mA) en ziet D+ of D- hoog worden.'],
      [HOST, DEVICE, 'reset (min. 10 ms)', 'D+ en D- worden laag. Daarna luistert het apparaat op adres 0.'],
      [DEVICE, HOST, 'Chirp K', 'Enkel als het apparaat HighSpeed ondersteunt. De hub antwoordt met KJKJKJ.'],
      [HOST, DEVICE, 'Get Descriptor (8 bytes)', 'Zo leert de host de maximale pakketgrootte van EP0.'],
      [HOST, DEVICE, 'Set Address', 'Het apparaat krijgt een uniek adres.'],
      [HOST, DEVICE, 'Get Descriptor (alles)', 'Device, configuration, interface en endpoint descriptors.'],
      [DEVICE, HOST, 'descriptors', 'Met klasse of VID en PID zoekt het besturingssysteem een driver.'],
      [HOST, DEVICE, 'Set Configuration', 'Het apparaat is nu configured en klaar voor gebruik.'],
    ],
  },
  'ble-verbinding': {
    titel: 'Klik door een BLE-verbinding: van adverteren tot data',
    partijen: ['Smartphone (central)', 'Sensor (peripheral)'],
    stappen: [
      [DEVICE, HOST, 'advertising (ADV_IND)', 'De sensor maakt zich bekend op de kanalen 37, 38 en 39.'],
      [HOST, DEVICE, 'Scan Request', 'Optioneel: de smartphone vraagt extra informatie (active scanning).'],
      [DEVICE, HOST, 'Scan Response', 'Nog eens tot 31 bytes.'],
      [HOST, DEVICE, 'verbindingsaanvraag', 'De smartphone wordt master en spreekt interval en hopwaarde af.'],
      [HOST, DEVICE, 'pairing en bonding', 'Sleutels maken, en bij bonding ook bewaren.'],
      [HOST, DEVICE, 'services opvragen (GATT)', 'De smartphone ontdekt welke services en karakteristieken er zijn.'],
      [HOST, DEVICE, 'Read Request (handle)', 'Een waarde opvragen via ATT.'],
      [DEVICE, HOST, 'Read Response (waarde)', 'De sensor antwoordt als server.'],
      [DEVICE, HOST, 'Notify', 'De sensor stuurt zelf een nieuwe waarde, zonder dat erom gevraagd wordt.'],
    ],
  },
  'tcp-verbinding': {
    titel: 'Klik door een TCP-verbinding',
    partijen: ['Client', 'Server'],
    stappen: [
      [DEVICE, HOST, 'socket, bind, listen, accept', 'De server maakt zich klaar. accept blokkeert tot er iemand komt.'],
      [HOST, DEVICE, 'socket, connect', 'De client legt de verbinding.'],
      [DEVICE, HOST, 'verbinding aanvaard', 'accept geeft een nieuwe socket voor deze client.'],
      [HOST, DEVICE, 'write: vraag', 'De client stuurt bytes, de server leest ze met read.'],
      [DEVICE, HOST, 'write: antwoord', 'De server antwoordt. Dit kan zich herhalen.'],
      [HOST, DEVICE, 'close (EOF)', 'De client sluit. read geeft bij de server einde van de stroom, en die sluit ook.'],
    ],
  },
};
