<script setup>
import { computed } from 'vue';
import { BASIS_Y, beginVan, FASE_BREEDTE, hoogte, spoor } from './signaal.mjs';

const props = defineProps({ fasen: { type: Array, required: true }, actief: { type: Number, required: true } });
defineEmits(['kies']);

const lijnen = [{ sleutel: 'dPlus', naam: 'D+', klasse: 'dplus' }, { sleutel: 'dMin', naam: 'D-', klasse: 'dmin' }];
const breedte = computed(() => beginVan(props.fasen.length) + 10);
const volt = (waarde) => `${waarde.toFixed(1).replace('.', ',')} V`;
</script>

<template>
  <div class="schakeling-kader">
    <svg class="signaaldiagram" :viewBox="`0 0 ${breedte} 290`" role="img" :aria-label="`Signaal op D+ en D-, fase ${actief + 1} gemarkeerd`">
      <g v-for="(fase, index) in fasen" :key="index" class="vak" :class="{ actief: index === actief }" @click="$emit('kies', index)">
        <rect :x="beginVan(index)" y="8" :width="FASE_BREEDTE" height="270" />
        <text :x="beginVan(index) + FASE_BREEDTE / 2" y="26" class="toestand">{{ fase.toestand }}</text>
        <text :x="beginVan(index) + FASE_BREEDTE / 2" y="274">fase {{ index + 1 }}</text>
        <text v-for="lijn in lijnen" :key="lijn.sleutel" :x="beginVan(index) + FASE_BREEDTE / 2" :y="hoogte(lijn.sleutel, fase[lijn.sleutel]) - 6">
          {{ volt(fase[lijn.sleutel]) }}
        </text>
      </g>
      <g v-for="lijn in lijnen" :key="lijn.naam" :class="lijn.klasse">
        <text x="18" :y="BASIS_Y[lijn.sleutel]" class="naam">{{ lijn.naam }}</text>
        <path :d="spoor(fasen, lijn.sleutel)" />
      </g>
    </svg>
  </div>
</template>
