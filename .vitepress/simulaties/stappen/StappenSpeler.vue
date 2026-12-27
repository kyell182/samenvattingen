<script setup>
import { computed, ref } from 'vue';
import { REEKSEN } from './reeksen.mjs';

const props = defineProps({ reeks: { type: String, required: true } });
const reeks = computed(() => REEKSEN[props.reeks]);
const nummer = ref(0);
const huidige = computed(() => {
  const [van, naar, bericht, uitleg] = reeks.value.stappen[nummer.value];
  return { van, naar, bericht, uitleg };
});
const laatste = computed(() => reeks.value.stappen.length - 1);
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">{{ reeks.titel }}</p>
    <div class="speler-partijen">
      <strong v-for="(partij, index) in reeks.partijen" :key="partij" :class="{ zendt: index === huidige.van }">{{ partij }}</strong>
    </div>
    <p class="speler-bericht" :class="{ terug: huidige.van > huidige.naar }">
      <span :key="nummer">{{ huidige.bericht }}</span>
    </p>
    <p role="status">{{ huidige.uitleg }}</p>
    <div class="simulatie-keuzes">
      <button type="button" :disabled="nummer === 0" @click="nummer--">Vorige</button>
      <button type="button" :disabled="nummer === laatste" @click="nummer++">Volgende stap</button>
      <button type="button" :disabled="nummer === 0" @click="nummer = 0">Opnieuw</button>
      <span>{{ nummer + 1 }} van {{ laatste + 1 }}</span>
    </div>
  </div>
</template>
