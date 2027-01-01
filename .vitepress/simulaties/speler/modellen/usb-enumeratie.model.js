const MODEL = {
 "type": "scene",
 "titel": "USB-enumeratie: van insteken tot configured",
 "intro": "Volg wie wat doet als je een apparaat insteekt.",
 "bronnen": [
  {
   "naam": "De les in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/iot-systems/lessen/Les%201%20-%20USB.md"
  }
 ],
 "theorie": [
  {
   "kop": "Toestanden",
   "tekst": "Het apparaat gaat van Powered over Default en Address naar Configured."
  }
 ],
 "partijen": [
  {
   "naam": "Host",
   "icoon": "pc",
   "start": "wacht"
  },
  {
   "naam": "Hub", "figuur": "hub",
   "icoon": "router",
   "start": "klaar"
  },
  {
   "naam": "Apparaat",
   "icoon": "chip",
   "start": "los"
  }
 ],
 "rust": [
  "wacht",
  "klaar",
  "los"
 ],
 "doelen": [
  "Configured"
 ],
 "scenarios": [
  {
   "naam": "Alle stappen",
   "doel": "Een High Speed apparaat wordt ingestoken.",
   "stappen": [
    {
     "van": "Hub",
     "naar": "Apparaat",
     "bericht": "Aansluiten",
     "detail": "voeding op VBUS",
     "uitleg": "Je steekt het apparaat in. De hub geeft voeding. Het apparaat mag nu hoogstens 100 mA trekken. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Apparaat",
     "naar": "Hub",
     "bericht": "Hub detecteert",
     "detail": "D+ of D- wordt hoog",
     "uitleg": "De pull-up van het apparaat wint van de pull-down van 15 kohm in de hub. Zo merkt de hub dat er iets is. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Hub",
     "naar": "Host",
     "bericht": "Host op de hoogte",
     "detail": "melding via interrupt endpoint",
     "uitleg": "Een hub kan niet zelf beginnen: de host vraagt zijn interrupt endpoint regelmatig op. Daarna stuurt de host \"Get Port Status\". Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Hub",
     "naar": "Host",
     "bericht": "Low of Full Speed",
     "detail": "poortstatus: welke snelheid",
     "uitleg": "De hub kijkt welke lijn hoog is (D- is Low, D+ is Full Speed) en antwoordt dat aan de host. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Host",
     "naar": "Hub",
     "bericht": "Reset",
     "detail": "Set Port Feature: reset",
     "uitleg": "De hub houdt D+ en D- minstens 10 ms laag (SE0). Daarna staat het apparaat in zijn beginstand. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Apparaat",
     "naar": "Hub",
     "bericht": "High Speed nagaan",
     "detail": "Chirp K, antwoord K J K J K J",
     "uitleg": "Dit gebeurt nog tijdens de reset, en enkel als het apparaat High Speed kan. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Hub",
     "bericht": "Reset voorbij",
     "detail": "Get Port Status",
     "uitleg": "De host controleert dat de poort uit reset is. Het apparaat luistert nu op adres 0. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Eerste 8 bytes",
     "detail": "Get Descriptor: device, 8 bytes",
     "uitleg": "Het achtste byte is bMaxPacketSize0: zo weet de host hoe groot de pakketten van EP0 mogen zijn. Windows reset daarna nog eens. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Adres geven",
     "detail": "Set Address",
     "uitleg": "Het apparaat krijgt een uniek adres van 1 tot 127. Zo komt adres 0 vrij voor het volgende apparaat. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "van": "Apparaat",
     "naar": "Host",
     "bericht": "Alles uitlezen",
     "detail": "alle descriptors",
     "uitleg": "De host vraagt nu de volledige device descriptor en de configuration descriptor met interfaces en endpoints. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "bij": "Host",
     "gebeurtenis": "zoek driver op klasse of VID en PID",
     "uitleg": "Windows zoekt het best passende INF-bestand: voor de klasse, of van de fabrikant met dit VID en PID. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Configureren",
     "detail": "Set Configuration",
     "uitleg": "De driver kiest een configuratie. De interfaces werken nu en het apparaat mag de gevraagde stroom trekken. Adres: 5 (voorbeeld). Maximale stroom: tot 500 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Configured"
     }
    }
   ]
  },
  {
   "naam": "Full Speed",
   "doel": "Dit apparaat kan geen High Speed: een stap valt weg.",
   "stappen": [
    {
     "van": "Hub",
     "naar": "Apparaat",
     "bericht": "Aansluiten",
     "detail": "voeding op VBUS",
     "uitleg": "Je steekt het apparaat in. De hub geeft voeding. Het apparaat mag nu hoogstens 100 mA trekken. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Apparaat",
     "naar": "Hub",
     "bericht": "Hub detecteert",
     "detail": "D+ of D- wordt hoog",
     "uitleg": "De pull-up van het apparaat wint van de pull-down van 15 kohm in de hub. Zo merkt de hub dat er iets is. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Hub",
     "naar": "Host",
     "bericht": "Host op de hoogte",
     "detail": "melding via interrupt endpoint",
     "uitleg": "Een hub kan niet zelf beginnen: de host vraagt zijn interrupt endpoint regelmatig op. Daarna stuurt de host \"Get Port Status\". Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Hub",
     "naar": "Host",
     "bericht": "Low of Full Speed",
     "detail": "poortstatus: welke snelheid",
     "uitleg": "De hub kijkt welke lijn hoog is (D- is Low, D+ is Full Speed) en antwoordt dat aan de host. Adres: nog geen. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Powered"
     }
    },
    {
     "van": "Host",
     "naar": "Hub",
     "bericht": "Reset",
     "detail": "Set Port Feature: reset",
     "uitleg": "De hub houdt D+ en D- minstens 10 ms laag (SE0). Daarna staat het apparaat in zijn beginstand. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Hub",
     "bericht": "Reset voorbij",
     "detail": "Get Port Status",
     "uitleg": "De host controleert dat de poort uit reset is. Het apparaat luistert nu op adres 0. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Eerste 8 bytes",
     "detail": "Get Descriptor: device, 8 bytes",
     "uitleg": "Het achtste byte is bMaxPacketSize0: zo weet de host hoe groot de pakketten van EP0 mogen zijn. Windows reset daarna nog eens. Adres: 0. Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Default"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Adres geven",
     "detail": "Set Address",
     "uitleg": "Het apparaat krijgt een uniek adres van 1 tot 127. Zo komt adres 0 vrij voor het volgende apparaat. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "van": "Apparaat",
     "naar": "Host",
     "bericht": "Alles uitlezen",
     "detail": "alle descriptors",
     "uitleg": "De host vraagt nu de volledige device descriptor en de configuration descriptor met interfaces en endpoints. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "bij": "Host",
     "gebeurtenis": "zoek driver op klasse of VID en PID",
     "uitleg": "Windows zoekt het best passende INF-bestand: voor de klasse, of van de fabrikant met dit VID en PID. Adres: 5 (voorbeeld). Maximale stroom: 100 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Address"
     }
    },
    {
     "van": "Host",
     "naar": "Apparaat",
     "bericht": "Configureren",
     "detail": "Set Configuration",
     "uitleg": "De driver kiest een configuratie. De interfaces werken nu en het apparaat mag de gevraagde stroom trekken. Adres: 5 (voorbeeld). Maximale stroom: tot 500 mA.",
     "hint": "Wie kan op dit moment iets weten of doen?",
     "toestand": {
      "Apparaat": "Configured"
     }
    }
   ]
  }
 ]
};
