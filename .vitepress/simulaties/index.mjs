import NrziSimulatie from './nrzi/NrziSimulatie.vue';
import LoraSimulatie from './lora/LoraSimulatie.vue';
import QuizVraag from './quiz/QuizVraag.vue';
import KlassenSimulatie from './klassen/KlassenSimulatie.vue';
import BerichtOntleden from './bericht/BerichtOntleden.vue';
import JoinStappen from './join/JoinStappen.vue';
import StappenSpeler from './stappen/StappenSpeler.vue';
import UsbSnelheid from './usbsnelheid/UsbSnelheid.vue';
import UsbTekenen from './usbsnelheid/UsbTekenen.vue';
import EnumeratieSimulatie from './enumeratie/EnumeratieSimulatie.vue';
import ZoneSimulatie from './zonetest/ZoneSimulatie.vue';
import SpelerSimulatie from './speler/SpelerSimulatie.vue';
import SimulatieOverzicht from './overzicht/SimulatieOverzicht.vue';
import './simulaties.css';
import './onderdelen.css';

const onderdelen = { NrziSimulatie, LoraSimulatie, QuizVraag, KlassenSimulatie, BerichtOntleden, JoinStappen, StappenSpeler, UsbSnelheid, UsbTekenen, EnumeratieSimulatie, ZoneSimulatie, SpelerSimulatie, SimulatieOverzicht };

export function registreerSimulaties(app) {
  for (const [naam, onderdeel] of Object.entries(onderdelen)) app.component(naam, onderdeel);
}
