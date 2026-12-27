<script setup>
import { computed, ref } from 'vue';
import { STAPPEN } from './stappen.mjs';

const nummer = ref(0);
const stap = computed(() => STAPPEN[nummer.value]);
const partijen = [['toestel', 'End device'], ['netwerk', 'Netwerkserver'], ['applicatie', 'Applicatieserver']];
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Klik door de join: wie heeft welke sleutel?</p>
    <p role="status"><strong>{{ stap.titel }}.</strong> {{ stap.uitleg }}</p>
    <p class="join-bericht">{{ stap.bericht ?? 'niets onderweg' }}</p>
    <div class="join-partijen">
      <div v-for="[sleutel, naam] in partijen" :key="sleutel">
        <strong>{{ naam }}</strong>
        <span v-for="item in stap[sleutel]" :key="item" class="join-sleutel">{{ item }}</span>
      </div>
    </div>
    <div class="simulatie-keuzes">
      <button type="button" :disabled="nummer === 0" @click="nummer--">Vorige</button>
      <button type="button" :disabled="nummer === STAPPEN.length - 1" @click="nummer++">Volgende stap</button>
      <span>{{ nummer + 1 }} van {{ STAPPEN.length }}</span>
    </div>
  </div>
</template>
