<script setup>
import { computed, ref } from 'vue';
import { zendtijdMs, datarate, berichtenPerDag, LORAWAN_OVERHEAD } from './airtime.mjs';

const spreidingsfactoren = [7, 8, 9, 10, 11, 12];
const sf = ref(7);
const bandbreedte = ref(125000);
const bytes = ref(10);
const dutyCycle = ref(0.01);

const zendtijden = computed(() => spreidingsfactoren.map((waarde) => ({
  sf: waarde,
  ms: zendtijdMs({ sf: waarde, bandbreedte: bandbreedte.value, bytes: bytes.value + LORAWAN_OVERHEAD }),
})));
const gekozen = computed(() => zendtijden.value.find((rij) => rij.sf === sf.value).ms);
const langste = computed(() => zendtijden.value.at(-1).ms);
const getal = (waarde) => Math.round(waarde).toLocaleString('nl-BE');
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Probeer zelf: spreidingsfactor en zendtijd</p>
    <label class="simulatie-veld">Spreidingsfactor: SF{{ sf }}
      <input v-model.number="sf" type="range" min="7" max="12" />
    </label>
    <label class="simulatie-veld">Applicatiedata: {{ bytes }} bytes
      <input v-model.number="bytes" type="range" min="1" max="51" />
    </label>
    <div class="simulatie-keuzes">
      <label>Bandbreedte
        <select v-model.number="bandbreedte"><option :value="125000">125 kHz</option><option :value="250000">250 kHz</option></select>
      </label>
      <label>Duty cycle
        <select v-model.number="dutyCycle"><option :value="0.001">0,1 %</option><option :value="0.01">1 %</option><option :value="0.1">10 %</option></select>
      </label>
    </div>
    <dl class="simulatie-uitkomst">
      <div><dt>zendtijd</dt><dd>{{ getal(gekozen) }} ms</dd></div>
      <div><dt>datarate</dt><dd>{{ getal(datarate({ sf, bandbreedte })) }} bit/s</dd></div>
      <div><dt>berichten per dag</dt><dd>{{ getal(berichtenPerDag(gekozen, dutyCycle)) }}</dd></div>
    </dl>
    <ul class="simulatie-balken">
      <li v-for="rij in zendtijden" :key="rij.sf" :class="{ actief: rij.sf === sf }">
        <span>SF{{ rij.sf }}</span>
        <span class="balk"><span :style="{ width: `${(rij.ms / langste) * 100}%` }" /></span>
        <span>{{ getal(rij.ms) }} ms</span>
      </li>
    </ul>
    <p class="simulatie-uitleg">
      Gerekend met {{ LORAWAN_OVERHEAD }} bytes LoRaWAN-overhead, coding rate 4/5 en een preambule van 8 symbolen.
    </p>
  </div>
</template>
