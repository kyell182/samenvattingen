<script setup>
import { computed, onMounted, ref } from 'vue';
import { withBase } from 'vitepress';
import { data as vragen } from './vragen.data.mjs';
import { useOefenronde } from './useOefenronde.mjs';
import { useSneltoetsen } from './sneltoetsen.mjs';

const vakken = [...new Set(vragen.map((vraag) => vraag.vak))].sort();
const vak = ref('');
const alleenNietGekend = ref(false);
const selectie = computed(() => vragen.filter((vraag) => !vak.value || vraag.vak === vak.value));
const { huidige, resterend, totaal, open, start, beoordeel } = useOefenronde(selectie, alleenNietGekend);

const antwoordKnop = (isGekend) => () => open.value && beoordeel(isGekend);
useSneltoetsen({
  ' ': () => { if (huidige.value) open.value = true; },
  1: antwoordKnop(true),
  2: antwoordKnop(false),
});

onMounted(start);
</script>

<template>
  <div class="oefenmodus">
    <div class="oefen-filters">
      <select v-model="vak" aria-label="Vak" @change="start">
        <option value="">Alle vakken ({{ vragen.length }} vragen)</option>
        <option v-for="naam in vakken" :key="naam" :value="naam">{{ naam }}</option>
      </select>
      <label><input v-model="alleenNietGekend" type="checkbox" @change="start" /> Enkel wat ik nog niet ken</label>
    </div>

    <progress class="ronde-balk" :value="totaal - resterend" :max="totaal || 1" aria-label="Voortgang van deze ronde" />

    <div v-if="huidige" :key="resterend" class="oefenkaart">
      <p class="oefen-meta">{{ huidige.vak }} · nog {{ resterend }}</p>
      <div class="oefen-vraag" v-html="huidige.vraagHtml" />
      <template v-if="open">
        <div class="oefen-antwoord" v-html="huidige.antwoordHtml" />
        <p><a :href="withBase(huidige.link)">Lees de uitleg</a></p>
        <div class="quiz-knoppen">
          <button type="button" class="gekend" @click="beoordeel(true)">Kende ik</button>
          <button type="button" class="niet-gekend" @click="beoordeel(false)">Nog niet</button>
        </div>
      </template>
      <button v-else type="button" class="oefen-toon" @click="open = true">Toon antwoord</button>
      <p class="oefen-meta">Toetsen: spatie toont het antwoord, 1 = kende ik, 2 = nog niet.</p>
    </div>

    <div v-else class="oefenkaart">
      <p class="oefen-vraag">Ronde klaar.</p>
      <button type="button" class="oefen-toon" @click="start">Opnieuw</button>
    </div>
  </div>
</template>
