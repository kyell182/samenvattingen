<script setup>
import { computed } from 'vue';
import { toestand } from './nrzi.mjs';

const props = defineProps({ stappen: { type: Array, required: true }, actief: { type: Number, required: true } });
defineEmits(['kies']);

const BREEDTE = 36;
const LINKS = 70;
const lijnen = [{ naam: 'D+', klasse: 'dplus', hoog: 80, laag: 112, omgekeerd: false }, { naam: 'D-', klasse: 'dmin', hoog: 134, laag: 166, omgekeerd: true }];
const niveau = (lijn, isHoog) => (isHoog !== lijn.omgekeerd ? lijn.hoog : lijn.laag);
const beginVan = (index) => LINKS + index * BREEDTE;
const totaleBreedte = computed(() => beginVan(props.stappen.length + 1) + 4);
// Eerst het rustniveau (J), daarna per bit een verticale flank of niets en een horizontaal stuk.
const pad = (lijn) => props.stappen.reduce(
  (tekst, stap) => `${tekst} V ${niveau(lijn, stap.isHoog)} h ${BREEDTE}`, `M ${LINKS} ${niveau(lijn, true)} h ${BREEDTE}`);
</script>

<template>
  <div class="signaal">
    <svg :width="totaleBreedte" height="182" role="img" :aria-label="`Signaal voor ${stappen.length} bits`">
      <text x="32" y="18">bit</text>
      <text x="32" y="44">lijn</text>
      <text v-for="lijn in lijnen" :key="lijn.naam" x="32" :y="lijn.hoog + 20" :class="lijn.klasse">{{ lijn.naam }}</text>
      <text :x="LINKS + BREEDTE / 2" y="18">idle</text>
      <text :x="LINKS + BREEDTE / 2" y="44">J</text>
      <g v-for="(stap, index) in stappen" :key="index" class="vak" :class="{ stuffbit: stap.isStuffbit, actief: index === actief }" @click="$emit('kies', index)">
        <rect :x="beginVan(index + 1)" y="2" :width="BREEDTE" height="176" />
        <text :x="beginVan(index + 1) + BREEDTE / 2" y="18">{{ stap.bit }}</text>
        <text :x="beginVan(index + 1) + BREEDTE / 2" y="44">{{ toestand(stap) }}</text>
        <circle v-if="stap.heeftFlank" :cx="beginVan(index + 1)" cy="62" r="4" />
      </g>
      <path v-for="lijn in lijnen" :key="lijn.naam" :class="lijn.klasse" :d="pad(lijn)" />
    </svg>
  </div>
</template>
