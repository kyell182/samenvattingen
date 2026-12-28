// Een vereenvoudigde router: de ACL wordt van boven naar onder gelezen en de eerste regel die past wint.
export const TESTEN = [
  { doel: 'gateway', naam: 'Eigen gateway (172.16.50.1)', gewenst: true },
  { doel: 'internet', naam: 'Externe testserver (203.0.113.10)', gewenst: true },
  { doel: 'intranet', naam: 'Intranet (172.16.40.10)', gewenst: false },
  { doel: 'management', naam: 'Switchbeheer (172.16.99.11)', gewenst: false },
];

const INTERN = ['gateway', 'intranet', 'management'];
const alles = () => true;

const PERMIT_GATEWAY = { tekst: 'permit icmp 172.16.50.0 0.0.0.255 host 172.16.50.1', mag: true, past: (doel) => doel === 'gateway' };
const DENY_INTERN = { tekst: 'deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255', mag: false, past: (doel) => INTERN.includes(doel) };
const PERMIT_REST = { tekst: 'permit ip 172.16.50.0 0.0.0.255 any', mag: true, past: alles };
const PERMIT_ALLES = { tekst: 'permit ip any any', mag: true, past: alles };
const DENY_ALLES = { tekst: 'deny ip any any', mag: false, past: alles };

const JUIST = [PERMIT_GATEWAY, DENY_INTERN, PERMIT_REST];

export const SITUATIES = {
  geen: { naam: 'Geen ACL', regels: [], isToegepast: false, uitleg: 'Er is niets dat filtert: routing brengt alles ter plaatse.' },
  los: { naam: 'ACL niet toegepast', regels: JUIST, isToegepast: false, uitleg: 'De regels zijn goed, maar ze hangen op geen enkele interface. show access-lists toont ze wel, de tellers blijven 0.' },
  volgorde: { naam: 'Verkeerde volgorde', regels: [PERMIT_ALLES, DENY_INTERN], isToegepast: true, uitleg: 'De eerste regel past op alles, dus de deny eronder wordt nooit bereikt.' },
  streng: { naam: 'Te streng', regels: [DENY_ALLES], isToegepast: true, uitleg: 'Niets geraakt nog door. De negatieve testen slagen, maar de dienst is stuk.' },
  juist: { naam: 'Juist toegepast', regels: JUIST, isToegepast: true, uitleg: 'Eerst de uitzondering, dan intern blokkeren, dan de rest toelaten.' },
};

export function voerTestUit(situatie, doel) {
  const { regels, isToegepast } = SITUATIES[situatie];
  if (!isToegepast) return { isBereikbaar: true, regel: null };
  const index = regels.findIndex((regel) => regel.past(doel));
  // Zonder passende regel weigert een ACL impliciet.
  return { isBereikbaar: index >= 0 && regels[index].mag, regel: index >= 0 ? index : null };
}

export function beoordeel(situatie) {
  return TESTEN.map((test) => {
    const uitslag = voerTestUit(situatie, test.doel);
    return { ...test, ...uitslag, isGeslaagd: uitslag.isBereikbaar === test.gewenst };
  });
}
