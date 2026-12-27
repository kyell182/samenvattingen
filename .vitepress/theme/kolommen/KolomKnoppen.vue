<script setup>
import { useData } from 'vitepress';
import { useKolom } from './useKolom.mjs';

const { frontmatter, page } = useData();
const zijbalk = useKolom('zijbalk-dicht');
const inhoud = useKolom('inhoudstafel-dicht');
</script>

<template>
  <div v-if="frontmatter.layout !== 'home' && page.relativePath !== 'oefenen.md'" class="kolom-knoppen">
    <button type="button" :aria-pressed="zijbalk.dicht.value" @click="zijbalk.wissel">
      {{ zijbalk.dicht.value ? 'Toon menu' : 'Verberg menu' }}
    </button>
    <button type="button" :aria-pressed="inhoud.dicht.value" @click="inhoud.wissel">
      {{ inhoud.dicht.value ? 'Toon inhoud' : 'Verberg inhoud' }}
    </button>
  </div>
</template>
