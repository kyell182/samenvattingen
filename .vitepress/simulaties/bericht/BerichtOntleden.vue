<script setup>
import { computed, ref } from 'vue';
import { berichtVelden, verpakking } from './velden.mjs';

const bytes = ref(10);
const gekozen = ref('DevAddr');
const velden = computed(() => berichtVelden(bytes.value));
const som = computed(() => verpakking(velden.value));
const veld = computed(() => velden.value.find((kandidaat) => kandidaat.naam === gekozen.value));
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Probeer zelf: klik op een veld van het bericht</p>
    <label class="simulatie-veld">Jouw data: {{ bytes }} bytes
      <input v-model.number="bytes" type="range" min="1" max="51" />
    </label>
    <div class="velden">
      <button v-for="item in velden" :key="item.naam" type="button" :style="{ flexGrow: item.bytes }"
        :class="{ actief: item.naam === gekozen, data: item.naam === 'Data' }" @click="gekozen = item.naam">
        {{ item.naam }}<small>{{ item.bytes }}</small>
      </button>
    </div>
    <p role="status"><strong>{{ veld.naam }} ({{ veld.bytes }} bytes):</strong> {{ veld.uitleg }}</p>
    <p class="simulatie-uitleg">Samen {{ som.totaal }} bytes, waarvan {{ som.procent }} % verpakking. Zonder FOpts.</p>
  </div>
</template>
