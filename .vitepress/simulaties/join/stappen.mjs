const APPKEY = 'AppKey';
const SESSIE = ['NwkSKey', 'AppSKey'];

export const STAPPEN = [
  { titel: 'Voor de join', uitleg: 'Toestel en serverkant kennen allebei de AppKey. Sessiesleutels bestaan nog niet.',
    toestel: [APPKEY], netwerk: [APPKEY], applicatie: [] },
  { titel: '1. Join-request', uitleg: 'Het toestel stuurt AppEUI en DevEUI. De AppKey gaat niet mee.',
    bericht: 'toestel naar netwerkserver: AppEUI + DevEUI',
    toestel: [APPKEY], netwerk: [APPKEY], applicatie: [] },
  { titel: '2. Sleutels maken', uitleg: 'De netwerkserver maakt NwkSKey en AppSKey aan.',
    toestel: [APPKEY], netwerk: [APPKEY, ...SESSIE], applicatie: [] },
  { titel: '3. Join-accept', uitleg: 'Het toestel krijgt het antwoord, zonder sleutels erin.',
    bericht: 'netwerkserver naar toestel: join-accept',
    toestel: [APPKEY], netwerk: [APPKEY, ...SESSIE], applicatie: [] },
  { titel: '4. Verdelen', uitleg: 'De netwerkserver houdt de NwkSKey en geeft de AppSKey door.',
    bericht: 'netwerkserver naar applicatieserver: AppSKey',
    toestel: [APPKEY], netwerk: [APPKEY, 'NwkSKey'], applicatie: ['AppSKey'] },
  { titel: '5. Zelf berekenen', uitleg: 'Het toestel berekent dezelfde sessiesleutels. Nu kan het data versturen.',
    toestel: [APPKEY, ...SESSIE], netwerk: [APPKEY, 'NwkSKey'], applicatie: ['AppSKey'] },
];
