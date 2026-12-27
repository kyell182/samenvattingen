<script setup>
import { computed } from 'vue';
import { LIJN_Y, PLAATSEN, zigzag } from './tekening.mjs';

const props = defineProps({ plaats: { type: String, required: true }, waarde: { type: String, required: true } });

const punt = computed(() => PLAATSEN[props.plaats]);
const isPullUp = computed(() => punt.value.naar < LIJN_Y[punt.value.lijn]);
const midden = computed(() => (isPullUp.value ? 75 : 250));
const start = computed(() => LIJN_Y[punt.value.lijn]);
const SOORTEN = { '1,5k': 'pullup', '15k': 'pulldown', 45: 'terminatie' };
</script>

<template>
  <g class="weerstand" :class="SOORTEN[waarde]">
    <circle :cx="punt.x" :cy="start" r="4" />
    <path :d="`M${punt.x} ${start} V${midden + (isPullUp ? 30 : -30)}`" />
    <path class="zigzag" :d="zigzag(punt.x, midden)" />
    <path :d="`M${punt.x} ${midden + (isPullUp ? -30 : 30)} V${punt.naar}`" />
    <path v-if="isPullUp" :d="`M${punt.x - 14} ${punt.naar} h28`" />
    <path v-else :d="`M${punt.x - 14} ${punt.naar} h28 m-23 6 h18 m-13 6 h8`" />
    <text :x="punt.x + 14" :y="midden + 4" class="waarde">{{ waarde }}</text>
    <text v-if="isPullUp" :x="punt.x" :y="punt.naar - 8">3,3 V</text>
  </g>
</template>
