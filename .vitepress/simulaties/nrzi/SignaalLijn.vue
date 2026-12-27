<script setup>
import { computed } from 'vue';

const props = defineProps({ stappen: { type: Array, required: true } });

const BREEDTE = 36;
const HOOG = 34;
const LAAG = 78;
const niveau = (isHoog) => (isHoog ? HOOG : LAAG);
const totaleBreedte = computed(() => (props.stappen.length + 1) * BREEDTE);
// Eerst het rustniveau (hoog), daarna per bit een verticale flank of niets en een horizontaal stuk.
const pad = computed(() => props.stappen.reduce(
  (tekst, stap) => `${tekst} V ${niveau(stap.isHoog)} h ${BREEDTE}`, `M 0 ${HOOG} h ${BREEDTE}`));
</script>

<template>
  <div class="signaal">
    <svg :width="totaleBreedte" height="96" role="img" :aria-label="`Signaal voor ${stappen.length} bits`">
      <text :x="BREEDTE / 2" y="18">idle</text>
      <g v-for="(stap, index) in stappen" :key="index" :transform="`translate(${(index + 1) * BREEDTE}, 0)`">
        <rect v-if="stap.isStuffbit" class="stuffbit" :width="BREEDTE" height="96" />
        <line class="grens" x1="0" x2="0" y1="24" y2="92" />
        <text :x="BREEDTE / 2" y="18">{{ stap.bit }}</text>
      </g>
      <path :d="pad" />
    </svg>
  </div>
</template>
