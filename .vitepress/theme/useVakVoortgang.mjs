import { onMounted, ref } from 'vue';
import { data as vragen } from '../oefenen/vragen.data.mjs';
import { kaartSleutel } from '../oefenen/kaartSleutel.mjs';
import { maakVoortgang } from '../oefenen/voortgang.mjs';

// Pas na het laden in de browser: de voortgang staat in localStorage.
export function useVakVoortgang() {
  const perVak = ref({});
  onMounted(() => {
    const voortgang = maakVoortgang(window.localStorage);
    const sleutels = Map.groupBy(vragen, (vraag) => vraag.vak);
    perVak.value = Object.fromEntries([...sleutels].map(([vak, lijst]) =>
      [vak, { totaal: lijst.length, gekend: voortgang.aantalGekend(lijst.map(kaartSleutel)) }]));
  });
  return { perVak, aantalVragen: vragen.length };
}
