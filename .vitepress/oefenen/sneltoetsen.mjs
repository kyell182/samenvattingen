import { onMounted, onUnmounted } from 'vue';

export function useSneltoetsen(acties) {
  const verwerk = (event) => {
    const inVeld = event.target.closest?.('input, select, textarea, button, a');
    if (inVeld || event.ctrlKey || event.metaKey || !acties[event.key]) return;
    event.preventDefault();
    acties[event.key]();
  };
  onMounted(() => window.addEventListener('keydown', verwerk));
  onUnmounted(() => window.removeEventListener('keydown', verwerk));
}
