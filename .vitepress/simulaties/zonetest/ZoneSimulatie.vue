<script setup>
import { computed, ref } from 'vue';
import { beoordeel, SITUATIES } from './regels.mjs';

const keuze = ref('geen');
const situatie = computed(() => SITUATIES[keuze.value]);
const uitslagen = computed(() => beoordeel(keuze.value));
const geslaagd = computed(() => uitslagen.value.filter((uitslag) => uitslag.isGeslaagd).length);
</script>

<template>
  <div class="simulatie zonetest">
    <p class="simulatie-titel">Test het gastennetwerk: kies een toestand van de router</p>
    <div class="simulatie-keuzes">
      <button v-for="(item, sleutel) in SITUATIES" :key="sleutel" type="button" :class="{ actief: sleutel === keuze }" @click="keuze = sleutel">{{ item.naam }}</button>
    </div>
    <ol v-if="situatie.regels.length" class="zonetest-regels">
      <li v-for="(regel, index) in situatie.regels" :key="regel.tekst" :class="{ los: !situatie.isToegepast }"><code>{{ regel.tekst }}</code></li>
    </ol>
    <ul class="zonetest-testen">
      <li v-for="uitslag in uitslagen" :key="uitslag.doel" :class="uitslag.isGeslaagd ? 'geslaagd' : 'gezakt'">
        <strong>{{ uitslag.naam }}</strong>
        <span>verwacht: {{ uitslag.gewenst ? 'werkt' : 'geblokkeerd' }}</span>
        <span>werkelijk: {{ uitslag.isBereikbaar ? 'werkt' : 'geblokkeerd' }}</span>
        <span>{{ uitslag.isGeslaagd ? 'test geslaagd' : 'test gezakt' }}</span>
      </li>
    </ul>
    <p role="status"><strong>{{ geslaagd }} van {{ uitslagen.length }} testen geslaagd.</strong> {{ situatie.uitleg }}</p>
  </div>
</template>
