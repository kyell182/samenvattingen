<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useSlepenEnZoomen } from './useSlepenEnZoomen.mjs';

const venster = ref(null);
const doek = ref(null);
const { transform, herstel, vergroot, verklein, scrol, sleep } = useSlepenEnZoomen();

function open(event) {
  const schema = event.target.closest?.('.vp-doc .mermaid')?.querySelector('svg');
  if (!schema) return;
  const kopie = schema.cloneNode(true);
  kopie.removeAttribute('style');
  kopie.setAttribute('width', '100%');
  kopie.setAttribute('height', '100%');
  doek.value.replaceChildren(kopie);
  herstel();
  venster.value.showModal();
}

onMounted(() => document.addEventListener('click', open));
onUnmounted(() => document.removeEventListener('click', open));
</script>

<template>
  <dialog ref="venster" class="schema-venster" aria-label="Schema vergroot">
    <div class="schema-knoppen">
      <button type="button" aria-label="Uitzoomen" @click="verklein">−</button>
      <button type="button" aria-label="Inzoomen" @click="vergroot">+</button>
      <button type="button" @click="herstel">Passend</button>
      <button type="button" @click="venster.close()">Sluiten</button>
    </div>
    <div class="schema-vlak" @wheel.prevent="scrol" @pointermove="sleep">
      <div ref="doek" class="schema-doek" :style="{ transform }" />
    </div>
  </dialog>
</template>
