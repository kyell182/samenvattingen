<script setup>
import { computed, onMounted, ref } from 'vue';
import { useData } from 'vitepress';
import { vraagSleutel } from '../../oefenen/vraagSleutel.mjs';
import { maakVoortgang, GEKEND, NIET_GEKEND } from '../../oefenen/voortgang.mjs';

const props = defineProps({ gegevens: { type: String, required: true } });
const quiz = computed(() => JSON.parse(decodeURIComponent(props.gegevens)));
const { page } = useData();
const sleutel = computed(() =>
  vraagSleutel(`/${page.value.relativePath.replace(/(index)?\.md$/, '')}`, quiz.value.vraag));
const gekozen = ref(null);
const isJuist = computed(() => quiz.value.opties[gekozen.value]?.juist);
const kaart = ref(null);

function kies(index) {
  if (gekozen.value !== null) return;
  gekozen.value = index;
  maakVoortgang(window.localStorage).bewaar(sleutel.value, isJuist.value ? GEKEND : NIET_GEKEND);
  kaart.value.dispatchEvent(new CustomEvent('voortgang-gewijzigd', { bubbles: true }));
}

const klasse = (optie, index) => ({
  juist: gekozen.value !== null && optie.juist,
  fout: gekozen.value === index && !optie.juist,
});
onMounted(() => { kaart.value.dataset.sleutel = sleutel.value; });
</script>

<template>
  <div ref="kaart" class="simulatie quiz">
    <p class="simulatie-titel">{{ quiz.vraag }}</p>
    <button v-for="(optie, index) in quiz.opties" :key="optie.tekst" type="button" class="quiz-optie"
      :class="klasse(optie, index)" :disabled="gekozen !== null" @click="kies(index)">
      {{ optie.tekst }}
    </button>
    <div v-if="gekozen !== null" class="quiz-uitslag" role="status">
      <strong>{{ isJuist ? 'Juist.' : 'Niet juist.' }}</strong> {{ quiz.uitleg }}
      <button type="button" class="quiz-opnieuw" @click="gekozen = null">Opnieuw</button>
    </div>
  </div>
</template>
