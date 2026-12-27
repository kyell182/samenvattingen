<script setup>
import { computed, ref } from 'vue';
import { codeerNrzi, leesBits, verklaar } from './nrzi.mjs';
import SignaalLijn from './SignaalLijn.vue';

const MAX_BITS = 32;
const invoer = ref('0110 1010');
const gekozen = ref(0);
const stappen = computed(() => codeerNrzi(leesBits(invoer.value).slice(0, MAX_BITS)));
const aantalStuffbits = computed(() => stappen.value.filter((stap) => stap.isStuffbit).length);
const actief = computed(() => Math.min(gekozen.value, stappen.value.length - 1));
const voorbeelden = [{ naam: 'Uit de tekst', bits: '0110 1010' }, { naam: 'Alleen enen', bits: '1111 1111 1111 1' },
  { naam: 'Alleen nullen', bits: '0000 0000' }, { naam: 'SYNC', bits: '0000 0001' }];
</script>

<template>
  <div class="simulatie">
    <p class="simulatie-titel">Probeer zelf: NRZI en bit stuffing</p>
    <label class="simulatie-veld">Data (0 en 1, max. {{ MAX_BITS }})
      <input v-model="invoer" type="text" inputmode="numeric" spellcheck="false" />
    </label>
    <div class="simulatie-keuzes">
      <button v-for="voorbeeld in voorbeelden" :key="voorbeeld.naam" type="button" @click="invoer = voorbeeld.bits">
        {{ voorbeeld.naam }}
      </button>
    </div>
    <template v-if="stappen.length">
      <SignaalLijn :stappen="stappen" :actief="actief" @kies="gekozen = $event" />
      <div class="simulatie-keuzes">
        <button type="button" :disabled="actief === 0" @click="gekozen = actief - 1">Vorige bit</button>
        <button type="button" :disabled="actief === stappen.length - 1" @click="gekozen = actief + 1">Volgende bit</button>
      </div>
      <p role="status"><strong>Bit {{ actief + 1 }} op de lijn.</strong> {{ verklaar(stappen[actief]) }}</p>
    </template>
    <p class="simulatie-uitleg">
      Een amberkleurige stip is een flank. Oranje kolom: stuffbit. D+ en D- zijn hier die van Full Speed. Stuffbits toegevoegd: <strong>{{ aantalStuffbits }}</strong>.
    </p>
  </div>
</template>
