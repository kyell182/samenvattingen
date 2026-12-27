<script setup>
import { computed, reactive, ref, watch } from 'vue';
import Schakeling from './Schakeling.vue';
import { foutenIn, KEUZES, VAKKEN } from './controle.mjs';

const NAMEN = { full: 'Full Speed', low: 'Low Speed', high: 'High Speed' };

const apparaat = ref('full');
const keuze = reactive(Object.fromEntries(VAKKEN.map(({ plaats }) => [plaats, 'geen'])));
const fouten = ref(null);
const schema = computed(() => ({
  weerstanden: VAKKEN.filter(({ plaats }) => keuze[plaats] !== 'geen').map(({ plaats }) => ({ plaats, waarde: keuze[plaats] })),
}));
watch([apparaat, keuze], () => { fouten.value = null; });
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Teken zelf: zet de juiste weerstanden</p>
    <div class="simulatie-keuzes">
      <label>Apparaat
        <select v-model="apparaat">
          <option v-for="(naam, sleutel) in NAMEN" :key="sleutel" :value="sleutel">{{ naam }}</option>
        </select>
      </label>
      <span>High Speed: de toestand na de overschakeling.</span>
    </div>
    <div class="simulatie-keuzes usb-vakken">
      <label v-for="vak in VAKKEN" :key="vak.plaats">{{ vak.naam }}
        <select v-model="keuze[vak.plaats]">
          <option v-for="waarde in KEUZES" :key="waarde" :value="waarde">{{ waarde }}</option>
        </select>
      </label>
    </div>
    <Schakeling :fase="schema" :apparaat="NAMEN[apparaat]" />
    <div class="simulatie-keuzes">
      <button type="button" @click="fouten = foutenIn(apparaat, keuze)">Controleer</button>
    </div>
    <p v-if="fouten" role="status">{{ fouten.length ? `Nog niet juist. Kijk na: ${fouten.join('; ')}.` : 'Juist: zo teken je het.' }}</p>
  </div>
</template>
