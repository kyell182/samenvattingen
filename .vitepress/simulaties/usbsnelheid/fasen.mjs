const VOEDING = 3.3;
const PULL_UP = 1500;
const PULL_DOWN = 15000;
const STROOM = 0.0178;
const TERMINATIE = 45;

export const RUSTSPANNING = (VOEDING * PULL_DOWN) / (PULL_UP + PULL_DOWN);
const CHIRPSPANNING = STROOM * TERMINATIE;

export const APPARATEN = { low: 'LowSpeed (muis)', full: 'FullSpeed', high: 'HighSpeed (USB-stick)' };

const pullDowns = [{ plaats: 'hubDp', waarde: '15k' }, { plaats: 'hubDm', waarde: '15k' }];
const pullUpOp = (lijn) => ({ plaats: lijn === 'D+' ? 'pullupDp' : 'pullupDm', waarde: '1,5k' });
const vijfenveertig = (kant) => [{ plaats: `${kant}Dp`, waarde: '45' }, { plaats: `${kant}Dm`, waarde: '45' }];
const tijdensChirp = [pullUpOp('D+'), ...pullDowns, ...vijfenveertig('dev')];

const rust = (lijn) => ({
  titel: 'Rust: de pull-up verraadt de snelheid',
  toestand: 'J',
  uitleg: `Stroom loopt van 3,3 V door 1,5 kohm naar ${lijn}, en in de hub door 15 kohm naar massa: een spanningsdeler.`,
  dPlus: lijn === 'D+' ? RUSTSPANNING : 0,
  dMin: lijn === 'D-' ? RUSTSPANNING : 0,
  weerstanden: [pullUpOp(lijn), ...pullDowns],
  pullUp: lijn,
});

const reset = (lijn) => ({
  titel: 'Reset (SE0)',
  toestand: 'SE0',
  uitleg: 'De hub trekt beide lijnen minstens 10 ms laag. Er loopt geen signaal.',
  dPlus: 0, dMin: 0, weerstanden: [pullUpOp(lijn), ...pullDowns],
});

const chirp = {
  titel: 'Chirp K van het apparaat',
  toestand: 'K',
  uitleg: 'Het apparaat stuurt 17,8 mA in D-. De 45 ohm van zijn eigen FullSpeed-uitgang geeft ongeveer 0,8 V.',
  dPlus: 0, dMin: CHIRPSPANNING, weerstanden: tijdensChirp, bron: { kant: 'apparaat', lijn: 'D-' },
  stroomNaarEigenKant: true,
};

const antwoordVanHub = (toestand, lijn) => ({
  titel: `De hub antwoordt met ${toestand}`,
  toestand,
  uitleg: `De hub stuurt stroom in ${lijn}. Zo wisselt hij K en J af: ik kan ook HighSpeed.`,
  dPlus: lijn === 'D+' ? CHIRPSPANNING : 0,
  dMin: lijn === 'D-' ? CHIRPSPANNING : 0,
  weerstanden: tijdensChirp, bron: { kant: 'hub', lijn },
});

const afgesloten = {
  titel: 'HighSpeed: terminatie aan',
  toestand: 'data',
  uitleg: 'Na 3 K-J paren is de pull-up weg en staat er 45 ohm aan beide kanten. 45 // 45 = 22,5 ohm: nog 0,4 V.',
  dPlus: CHIRPSPANNING / 2, dMin: 0, weerstanden: [...vijfenveertig('hub'), ...vijfenveertig('dev')],
  bron: { kant: 'apparaat', lijn: 'D+' }, beideKanten: true, besluit: '480 Mbit/s (HighSpeed)',
};

const klaar = (lijn, besluit, uitleg) => ({ ...rust(lijn), titel: 'Einde reset', uitleg, besluit });

function highSpeedFasen(hubKanHighSpeed) {
  const begin = [rust('D+'), reset('D+'), chirp];
  if (hubKanHighSpeed) return [...begin, antwoordVanHub('K', 'D-'), antwoordVanHub('J', 'D+'), afgesloten];
  return [...begin, klaar('D+', '12 Mbit/s (FullSpeed)', 'De hub antwoordt niet met K-J paren. Het apparaat blijft FullSpeed.')];
}

export function bepaalFasen(apparaat, hubKanHighSpeed) {
  if (apparaat === 'high') return highSpeedFasen(hubKanHighSpeed);
  const lijn = apparaat === 'low' ? 'D-' : 'D+';
  const snelheid = apparaat === 'low' ? '1,5 Mbit/s (LowSpeed)' : '12 Mbit/s (FullSpeed)';
  return [rust(lijn), reset(lijn), klaar(lijn, snelheid, 'Er komt geen chirp: de snelheid stond al vast door de pull-up.')];
}
