import { computed, ref } from 'vue';
import { BEGINSTAND, zoom, verschuif } from './zoomStand.mjs';

const STAP = 1.25;

export function useSlepenEnZoomen() {
  const stand = ref(BEGINSTAND);
  const herstel = () => { stand.value = BEGINSTAND; };
  const vergroot = () => { stand.value = zoom(stand.value, STAP); };
  const verklein = () => { stand.value = zoom(stand.value, 1 / STAP); };

  function scrol(event) {
    const vlak = event.currentTarget.getBoundingClientRect();
    const punt = { x: event.clientX - vlak.x - vlak.width / 2, y: event.clientY - vlak.y - vlak.height / 2 };
    stand.value = zoom(stand.value, event.deltaY < 0 ? STAP : 1 / STAP, punt);
  }

  function sleep(event) {
    if (event.buttons !== 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    stand.value = verschuif(stand.value, event.movementX, event.movementY);
  }

  const transform = computed(() =>
    `translate(${stand.value.x}px, ${stand.value.y}px) scale(${stand.value.schaal})`);
  return { transform, herstel, vergroot, verklein, scrol, sleep };
}
