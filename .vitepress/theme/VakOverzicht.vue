<script setup>
import { computed, ref } from 'vue';
import { data as jaren } from './vakken.data.mjs';
import { filterJaren } from './vakFilter.mjs';
import { useVakVoortgang } from './useVakVoortgang.mjs';
import VakKaart from './VakKaart.vue';
import { data as simulatieVakken } from '../simulaties/overzicht/simulaties.data.mjs';

const simulatiesVan = (vak) => simulatieVakken.find(({ map }) => vak.link.startsWith(`/${map}/`));
const gekozenJaar = ref('');
const zoekterm = ref('');
const zichtbaar = computed(() => filterJaren(jaren, gekozenJaar.value, zoekterm.value));
const keuzes = [{ waarde: '', tekst: 'Alles' }, ...jaren.map((jaar) => ({ waarde: jaar.titel, tekst: jaar.titel }))];
const aantalVakken = jaren.reduce((som, jaar) => som + jaar.vakken.length, 0);
const { perVak, aantalVragen } = useVakVoortgang();
const gekend = computed(() => Object.values(perVak.value).reduce((som, vak) => som + vak.gekend, 0));
</script>

<template>
  <div class="vak-overzicht">
    <dl class="cijfers">
      <div><dt>vakken</dt><dd>{{ aantalVakken }}</dd></div>
      <div><dt>oefenvragen</dt><dd>{{ aantalVragen }}</dd></div>
      <div><dt>al gekend</dt><dd>{{ gekend }}</dd></div>
    </dl>

    <div class="vak-filter">
      <div class="chips" role="group" aria-label="Jaar">
        <button v-for="keuze in keuzes" :key="keuze.tekst" type="button"
          :class="{ actief: gekozenJaar === keuze.waarde }" :aria-pressed="gekozenJaar === keuze.waarde"
          @click="gekozenJaar = keuze.waarde">{{ keuze.tekst }}</button>
      </div>
      <input v-model="zoekterm" type="search" placeholder="Filter vakken, bv. Python" aria-label="Filter vakken" />
    </div>

    <section v-for="jaar in zichtbaar" :key="jaar.titel">
      <h2>{{ jaar.titel }}</h2>
      <TransitionGroup name="kaart" tag="div" class="vak-rooster">
        <VakKaart v-for="vak in jaar.vakken" :key="vak.link" :vak="vak" :voortgang="perVak[vak.titel]" :simulaties="simulatiesVan(vak)" />
      </TransitionGroup>
    </section>
    <p v-if="zichtbaar.length === 0" class="geen-vakken">Geen vak gevonden.</p>
  </div>
</template>
