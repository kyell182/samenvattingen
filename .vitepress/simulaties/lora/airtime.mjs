export const LORAWAN_OVERHEAD = 13;
const PREAMBULE_SYMBOLEN = 8 + 4.25;
const CODING_RATE = 1; // 4/5
const SECONDEN_PER_DAG = 86400;

// Formule uit de Semtech-documentatie, met expliciete header en CRC (zoals een LoRaWAN-uplink).
export function zendtijdMs({ sf, bandbreedte, bytes }) {
  const symboolMs = (2 ** sf / bandbreedte) * 1000;
  // Bij lange symbolen zet de radio "low data rate optimisation" aan.
  const optimalisatie = symboolMs >= 16 ? 1 : 0;
  const bits = 8 * bytes - 4 * sf + 28 + 16;
  const blokken = Math.max(Math.ceil(bits / (4 * (sf - 2 * optimalisatie))), 0);
  const symbolen = 8 + blokken * (CODING_RATE + 4);
  return (PREAMBULE_SYMBOLEN + symbolen) * symboolMs;
}

export function datarate({ sf, bandbreedte }) {
  return sf * (4 / (4 + CODING_RATE)) * (bandbreedte / 2 ** sf);
}

export function berichtenPerDag(zendtijd, dutyCycle) {
  return Math.floor((SECONDEN_PER_DAG * dutyCycle) / (zendtijd / 1000));
}
