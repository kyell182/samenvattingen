<!-- Toont een gebouwde simulatie uit public/simulaties in de les zelf. -->
<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData, withBase } from 'vitepress';

const props = defineProps({ naam: { type: String, required: true } });
const { isDark } = useData();
const kader = ref(null);
const hoogte = ref(640);
let waarnemer = null;

// In een kader dat meegroeit, mag niets van de schermhoogte afhangen, anders blijft het groeien.
const INGEBED = 'body { background: transparent; } #tekening { max-height: 32rem; } details { margin-bottom: 0; }';

function volgThema() {
  const pagina = kader.value?.contentDocument?.documentElement;
  if (pagina) pagina.style.colorScheme = isDark.value ? 'dark' : 'light';
}

function ingeladen() {
  const pagina = kader.value.contentDocument;
  // Een leeg kader meldt zich ook als geladen.
  if (!pagina?.getElementById('tekening')) return;
  pagina.head.append(Object.assign(pagina.createElement('style'), { textContent: INGEBED }));
  volgThema();
  waarnemer?.disconnect();
  waarnemer = new ResizeObserver(() => { hoogte.value = Math.ceil(pagina.body.getBoundingClientRect().height); });
  waarnemer.observe(pagina.body);
}

// Bij een vooraf gerenderde pagina kan het kader al geladen zijn voor Vue meeluistert.
onMounted(() => {
  if (kader.value.contentDocument?.readyState === 'complete') ingeladen();
});
watch(isDark, volgThema);
onBeforeUnmount(() => waarnemer?.disconnect());
</script>

<template>
  <figure class="speler">
    <iframe ref="kader" :src="withBase(`/simulaties/${props.naam}.html`)" :style="{ height: `${hoogte}px` }"
      :title="`Simulatie ${props.naam}`" loading="lazy" @load="ingeladen" />
    <figcaption><a :href="withBase(`/simulaties/${props.naam}.html`)" target="_blank">Open op volledig scherm</a></figcaption>
  </figure>
</template>

<style scoped>
.speler { margin: 1.5rem 0; }
/* content-box: de rand telt niet mee in de hoogte, anders verschijnt er een schuifbalk. */
iframe { box-sizing: content-box; display: block; width: calc(100% - 2px); border: 1px solid var(--vp-c-divider); border-radius: 12px; }
figcaption { font-size: .85rem; text-align: right; }
</style>
