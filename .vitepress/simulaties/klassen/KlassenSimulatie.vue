<script setup>
import { computed, ref } from 'vue';
import { KLASSEN, UPLINKS, EINDE, ontvangstMoment } from './ontvangst.mjs';

const tijd = ref(35);
const rijen = computed(() => KLASSEN.map((klasse) => {
  const aankomst = ontvangstMoment(klasse.vensters, tijd.value);
  return { ...klasse, aankomst, wachttijd: aankomst === null ? null : aankomst - tijd.value };
}));
const plaats = ([begin, einde]) => ({ left: `${(begin / EINDE) * 100}%`, width: `${((einde - begin) / EINDE) * 100}%` });
const uitkomst = ({ wachttijd }) => {
  if (wachttijd === null) return 'pas na een latere uplink';
  return wachttijd === 0 ? 'meteen' : `na ${wachttijd} tijdstappen`;
};
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Probeer zelf: wanneer komt een downlink aan?</p>
    <label class="simulatie-veld">De server wil iets sturen op tijdstip {{ tijd }}
      <input v-model.number="tijd" type="range" min="0" :max="EINDE - 1" />
    </label>
    <div v-for="rij in rijen" :key="rij.naam" class="tijdlijn-rij">
      <strong>Klasse {{ rij.naam }}</strong>
      <div class="tijdlijn">
        <span v-for="venster in rij.vensters" :key="venster[0]" class="luisteren" :style="plaats(venster)" />
        <span v-for="uplink in UPLINKS" :key="uplink[0]" class="zenden" :style="plaats(uplink)" />
        <span class="wens" :style="{ left: `${tijd}%` }" />
        <span v-if="rij.aankomst !== null" class="aankomst" :style="{ left: `${rij.aankomst}%` }" />
      </div>
      <span class="tijdlijn-uitkomst">{{ uitkomst(rij) }}</span>
    </div>
    <p class="simulatie-uitleg">
      Rood: het toestel zendt. Blauw: het luistert. De streep is het moment dat de server wil sturen,
      de stip het moment dat het bericht aankomt. De tijdlijn is vereenvoudigd en niet op schaal.
    </p>
  </div>
</template>
