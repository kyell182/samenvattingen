const VOOR_DATA = [
  { naam: 'MHDR', bytes: 1, uitleg: 'Header die zegt welk soort bericht dit is, bijvoorbeeld een uplink of een join.' },
  { naam: 'DevAddr', bytes: 4, uitleg: 'Het adres van het toestel in het netwerk. Zo weet de netwerkserver van wie het komt.' },
  { naam: 'FCtrl', bytes: 1, uitleg: 'Stuurbits, onder andere voor ADR en bevestigingen.' },
  { naam: 'FCnt', bytes: 2, uitleg: 'Teller van de berichten. Een herhaald oud bericht valt zo door de mand.' },
  { naam: 'FPort', bytes: 1, uitleg: 'Poort: voor welk deel van de applicatie de data is.' },
];
const MIC = { naam: 'MIC', bytes: 4, uitleg: 'Message Integrity Code, gemaakt met de NwkSKey. Klopt hij niet, dan is het bericht aangepast.' };

export function berichtVelden(dataBytes) {
  const data = { naam: 'Data', bytes: dataBytes, uitleg: 'Jouw meting (FRMPayload), versleuteld met de AppSKey.' };
  return [...VOOR_DATA, data, MIC];
}

export function verpakking(velden) {
  const totaal = velden.reduce((som, veld) => som + veld.bytes, 0);
  const data = velden.find((veld) => veld.naam === 'Data').bytes;
  return { totaal, procent: Math.round(((totaal - data) / totaal) * 100) };
}
