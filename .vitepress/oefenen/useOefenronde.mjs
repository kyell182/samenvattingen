import { computed, ref } from 'vue';
import { kaartSleutel } from './kaartSleutel.mjs';
import { maakVoortgang, GEKEND, NIET_GEKEND } from './voortgang.mjs';
import { schud } from './schud.mjs';

export function useOefenronde(selectie, alleenNietGekend) {
  const stapel = ref([]);
  const open = ref(false);
  const totaal = ref(0);
  const voortgang = () => maakVoortgang(window.localStorage);

  function start() {
    const kandidaten = selectie.value.filter(
      (vraag) => !alleenNietGekend.value || voortgang().status(kaartSleutel(vraag)) !== GEKEND);
    stapel.value = schud(kandidaten);
    totaal.value = kandidaten.length;
    open.value = false;
  }

  function beoordeel(isGekend) {
    voortgang().bewaar(kaartSleutel(stapel.value[0]), isGekend ? GEKEND : NIET_GEKEND);
    stapel.value = stapel.value.slice(1);
    open.value = false;
  }

  return {
    huidige: computed(() => stapel.value[0]),
    resterend: computed(() => stapel.value.length),
    totaal,
    open,
    start,
    beoordeel,
  };
}
