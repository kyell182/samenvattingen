<script setup>
import { computed, ref, watch } from 'vue';
import Schakeling from './Schakeling.vue';
import Signaaldiagram from './Signaaldiagram.vue';
import { APPARATEN, bepaalFasen } from './fasen.mjs';

const KORTE_NAMEN = { low: 'Low Speed', full: 'Full Speed', high: 'High Speed' };

const apparaat = ref('high');
const hubKanHighSpeed = ref(true);
const nummer = ref(0);
const fasen = computed(() => bepaalFasen(apparaat.value, hubKanHighSpeed.value));
const fase = computed(() => fasen.value[nummer.value]);
watch([apparaat, hubKanHighSpeed], () => { nummer.value = 0; });
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Speed negotiation: kies apparaat en hub, klik door de fasen</p>
    <div class="simulatie-keuzes">
      <label>Apparaat
        <select v-model="apparaat">
          <option v-for="(naam, sleutel) in APPARATEN" :key="sleutel" :value="sleutel">{{ naam }}</option>
        </select>
      </label>
      <label><input v-model="hubKanHighSpeed" type="checkbox"> hub kan HighSpeed</label>
    </div>
    <ol class="usb-flow">
      <li v-for="(stap, index) in fasen" :key="index">
        <button type="button" :class="{ actief: index === nummer }" @click="nummer = index">{{ index + 1 }}. {{ stap.titel }}</button>
      </li>
    </ol>
    <p role="status"><strong>{{ nummer + 1 }}. {{ fase.titel }}.</strong> {{ fase.uitleg }}</p>
    <div class="usb-beeld">
      <Schakeling :fase="fase" :apparaat="KORTE_NAMEN[apparaat]" />
      <Signaaldiagram :fasen="fasen" :actief="nummer" @kies="nummer = $event" />
    </div>
    <p v-if="fase.besluit" class="usb-besluit">Resultaat: {{ fase.besluit }}</p>
    <div class="simulatie-keuzes">
      <button type="button" :disabled="nummer === 0" @click="nummer--">Vorige</button>
      <button type="button" :disabled="nummer === fasen.length - 1" @click="nummer++">Volgende fase</button>
      <span>D+ groen, D- blauw; dik betekent spanning. Gele stippellijn: zo loopt de stroom. Weerstanden: rood 1,5k, paars 15k, turkoois 45 ohm.</span>
    </div>
  </div>
</template>
