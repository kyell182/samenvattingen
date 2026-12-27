import NrziSimulatie from './nrzi/NrziSimulatie.vue';
import LoraSimulatie from './lora/LoraSimulatie.vue';
import './simulaties.css';

export function registreerSimulaties(app) {
  app.component('NrziSimulatie', NrziSimulatie);
  app.component('LoraSimulatie', LoraSimulatie);
}
