import DefaultTheme from 'vitepress/theme';
import { useData, useRoute } from 'vitepress';
import { h, nextTick, onMounted, watch } from 'vue';
import VakOverzicht from './VakOverzicht.vue';
import KolomKnoppen from './kolommen/KolomKnoppen.vue';
import SchemaZoom from './schema/SchemaZoom.vue';
import Oefenmodus from '../oefenen/Oefenmodus.vue';
import { voegQuizKnoppenToe } from '../oefenen/quizKnoppen.mjs';
import { registreerSimulaties } from '../simulaties/index.mjs';
import './stijl.css';

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'nav-bar-content-before': () => h(KolomKnoppen),
    'layout-bottom': () => h(SchemaZoom),
  }),
  enhanceApp({ app }) {
    app.component('VakOverzicht', VakOverzicht);
    app.component('Oefenmodus', Oefenmodus);
    registreerSimulaties(app);
  },
  setup() {
    const route = useRoute();
    const { page } = useData();
    const verrijk = async () => {
      await nextTick();
      const inhoud = document.querySelector('.vp-doc');
      const link = `/${page.value.relativePath.replace(/(index)?\.md$/, '')}`;
      if (inhoud) voegQuizKnoppenToe(inhoud, link);
    };
    onMounted(verrijk);
    watch(() => route.path, verrijk, { flush: 'post' });
  },
};
