import { onMounted, ref } from 'vue';

// De keuze blijft bewaard, zodat een ingeklapte kolom dicht blijft op de volgende pagina.
export function useKolom(klasse) {
  const dicht = ref(false);
  const pasToe = () => document.documentElement.classList.toggle(klasse, dicht.value);
  onMounted(() => {
    dicht.value = window.localStorage.getItem(klasse) === 'ja';
    pasToe();
  });
  function wissel() {
    dicht.value = !dicht.value;
    window.localStorage.setItem(klasse, dicht.value ? 'ja' : 'nee');
    pasToe();
  }
  return { dicht, wissel };
}
