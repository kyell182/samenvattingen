<script setup>
import { computed, ref } from 'vue';
import { codeerNrzi, leesBits } from './nrzi.mjs';
import SignaalLijn from './SignaalLijn.vue';

const MAX_BITS = 32;
const invoer = ref('0110 1010');
const stappen = computed(() => codeerNrzi(leesBits(invoer.value).slice(0, MAX_BITS)));
const aantalStuffbits = computed(() => stappen.value.filter((stap) => stap.isStuffbit).length);
const voorbeelden = [{ naam: 'Uit de tekst', bits: '0110 1010' }, { naam: 'Alleen enen', bits: '1111 1111 1111 1' },
  { naam: 'Alleen nullen', bits: '0000 0000' }];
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
    <SignaalLijn v-if="stappen.length" :stappen="stappen" />
    <p class="simulatie-uitleg">
      Een 0 keert de lijn om, een 1 verandert niets. Stuffbits toegevoegd: <strong>{{ aantalStuffbits }}</strong>.
    </p>
  </div>
</template>
