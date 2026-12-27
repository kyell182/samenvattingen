<script setup>
import { computed } from 'vue';
import Weerstand from './Weerstand.vue';
import { LIJN_Y, stroomWegen } from './tekening.mjs';

const props = defineProps({
  fase: { type: Object, required: true },
  apparaat: { type: String, default: 'USB device' },
});

const volt = (waarde) => `${waarde.toFixed(1).replace('.', ',')} V`;
const spanningen = computed(() => ({ 'D+': props.fase.dPlus, 'D-': props.fase.dMin }));
const heeftSpanning = computed(() => props.fase.dPlus !== undefined);
const beschrijving = computed(() => (heeftSpanning.value ? `D+ ${volt(props.fase.dPlus)}, D- ${volt(props.fase.dMin)}` : 'USB-aansluitschema'));
const bronX = computed(() => (props.fase.bron?.kant === 'hub' ? 130 : 510));
</script>

<template>
  <div class="schakeling-kader">
    <svg class="schakeling" viewBox="0 0 640 340" role="img" :aria-label="beschrijving">
      <g v-for="(y, naam) in LIJN_Y" :key="naam" :class="[naam === 'D+' ? 'dplus' : 'dmin', { hoog: spanningen[naam] > 0.1 }]">
        <path class="draad" :d="`M130 ${y} H510`" />
        <text x="232" :y="y - 9" class="naam">{{ naam }}<template v-if="heeftSpanning">: {{ volt(spanningen[naam]) }}</template></text>
      </g>
      <rect class="blok host" x="10" y="100" width="120" height="120" />
      <text x="70" y="155">USB host</text>
      <text x="70" y="175">of hub</text>
      <rect class="blok" x="280" y="105" width="90" height="110" />
      <text x="325" y="165">kabel</text>
      <rect class="blok apparaat" x="510" y="100" width="120" height="120" />
      <text x="570" y="155">{{ apparaat }}</text>
      <text x="570" y="175">USB device</text>
      <Weerstand v-for="weerstand in fase.weerstanden" :key="weerstand.plaats" v-bind="weerstand" />
      <path v-for="weg in stroomWegen(fase)" :key="weg" class="stroom" :d="weg" />
      <g v-if="fase.bron">
        <circle class="bron" :cx="bronX" :cy="LIJN_Y[fase.bron.lijn]" r="11" />
        <text :x="bronX" :y="LIJN_Y[fase.bron.lijn] + 4" class="bron-teken">I</text>
      </g>
    </svg>
  </div>
</template>
