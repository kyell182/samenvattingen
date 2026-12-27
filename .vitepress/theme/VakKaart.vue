<script setup>
import { withBase } from 'vitepress';

defineProps({ vak: { type: Object, required: true }, voortgang: { type: Object, default: null } });

function volgMuis(event) {
  const kaart = event.currentTarget;
  const rand = kaart.getBoundingClientRect();
  kaart.style.setProperty('--x', `${event.clientX - rand.left}px`);
  kaart.style.setProperty('--y', `${event.clientY - rand.top}px`);
}
</script>

<template>
  <a class="vak-kaart" :href="withBase(vak.link)" @pointermove="volgMuis">
    <span class="vak-icoon" aria-hidden="true">{{ vak.titel.slice(0, 2) }}</span>
    <strong>{{ vak.titel }}</strong>
    <span class="vak-tekst">{{ vak.tekst }}</span>
    <span v-if="voortgang" class="vak-voortgang">
      <span class="vak-balk"><span :style="{ width: `${(voortgang.gekend / voortgang.totaal) * 100}%` }" /></span>
      {{ voortgang.gekend }}/{{ voortgang.totaal }} vragen gekend
    </span>
  </a>
</template>
