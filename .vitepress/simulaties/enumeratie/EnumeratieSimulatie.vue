<script setup>
import { computed, ref } from 'vue';
import { PARTIJEN, STAPPEN, TOESTANDEN } from './stappen.mjs';

const MIDDENS = [105, 320, 535];
const nummer = ref(0);
const stap = computed(() => STAPPEN[nummer.value]);
const eigenActie = computed(() => stap.value.van === stap.value.naar);
const pijl = computed(() => {
  const [van, naar] = [MIDDENS[stap.value.van], MIDDENS[stap.value.naar]];
  const punt = naar > van ? -10 : 10;
  return { lijn: `M${van} 100 H${naar}`, kop: `M${naar} 100 l${punt} -7 v14 z`, midden: (van + naar) / 2 };
});
const doetMee = (index) => index === stap.value.van || index === stap.value.naar;
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Enumeratie in {{ STAPPEN.length }} stappen</p>
    <ol class="usb-flow">
      <li v-for="(item, index) in STAPPEN" :key="item.titel">
        <button type="button" :class="{ actief: index === nummer }" @click="nummer = index">{{ index + 1 }}. {{ item.titel }}</button>
      </li>
    </ol>
    <div class="schakeling-kader">
      <svg class="enumeratie" viewBox="0 0 640 130" role="img" :aria-label="stap.bericht">
        <g v-for="(naam, index) in PARTIJEN" :key="naam" :class="['partij', `partij-${index}`, { actief: doetMee(index) }]">
          <rect :x="MIDDENS[index] - 80" y="8" width="160" height="46" rx="10" />
          <text :x="MIDDENS[index]" y="36">{{ naam }}</text>
          <path :d="`M${MIDDENS[index]} 54 V128`" />
        </g>
        <text :x="eigenActie ? 150 : pijl.midden" y="88" class="bericht">{{ stap.bericht }}</text>
        <template v-if="!eigenActie">
          <path class="pijl" :d="pijl.lijn" />
          <path class="pijlkop" :d="pijl.kop" />
        </template>
      </svg>
    </div>
    <p role="status"><strong>{{ nummer + 1 }}. {{ stap.titel }}.</strong> {{ stap.uitleg }}</p>
    <ol class="enumeratie-toestand">
      <li v-for="toestand in TOESTANDEN" :key="toestand" :class="{ actief: toestand === stap.toestand }">{{ toestand }}</li>
    </ol>
    <dl class="simulatie-uitkomst">
      <div><dt>Adres van het apparaat</dt><dd>{{ stap.adres }}</dd></div>
      <div><dt>Maximale stroom</dt><dd>{{ stap.stroom }}</dd></div>
    </dl>
    <div class="simulatie-keuzes">
      <button type="button" :disabled="nummer === 0" @click="nummer--">Vorige</button>
      <button type="button" :disabled="nummer === STAPPEN.length - 1" @click="nummer++">Volgende stap</button>
    </div>
  </div>
</template>
