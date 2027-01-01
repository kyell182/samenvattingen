<!-- Directe links naar de simulaties: van een vak, of van alle vakken. -->
<script setup>
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { data as vakken } from './simulaties.data.mjs';

const props = defineProps({ vak: { type: String, default: '' } });
const zichtbaar = computed(() => vakken.filter((vak) => !props.vak || vak.map === props.vak));
</script>

<template>
  <section v-for="groep in zichtbaar" :key="groep.map">
    <h2 v-if="!props.vak" :id="groep.anker">{{ groep.titel }}</h2>
    <ul class="simulatie-lijst">
      <li v-for="item in groep.items" :key="item.link">
        <a :href="withBase(item.link)">{{ item.titel }}</a>
        <span class="plaats">{{ item.plaats }}</span>
        <a v-if="item.volledig" class="volledig" :href="withBase(item.volledig)" target="_blank">volledig scherm</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.simulatie-lijst { list-style: none; padding: 0; }
li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 8px 0; border-bottom: 1px solid var(--vp-c-divider); }
.plaats, .volledig { font-size: .85rem; }
.plaats { color: var(--vp-c-text-2); flex: 1; }
</style>
