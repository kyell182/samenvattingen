const MODEL = {
 "type": "rekenen",
 "titel": "Test het gastennetwerk",
 "intro": "Voorspel per test wat er gebeurt bij deze toestand van de router.",
 "bronnen": [
  {
   "naam": "De les in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/enterprise-networking/lessen/Les%201%20-%20Enterprise%20baseline%20en%20design.md"
  }
 ],
 "theorie": [
  {
   "kop": "Lezen van een ACL",
   "tekst": "Van boven naar beneden; de eerste regel die past, wint. Past niets, dan wordt het geweigerd."
  },
  {
   "kop": "Geslaagd of gezakt",
   "tekst": "Een test slaagt als het resultaat is wat je wil: internet en gateway werken, intranet en beheer niet."
  }
 ],
 "scenarios": [
  {
   "naam": "Geen ACL",
   "doel": "Welke van de vier testen slagen?",
   "gegevens": [
    "geen ACL"
   ],
   "stappen": [
    {
     "titel": "Eigen gateway (172.16.50.1), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Externe testserver (203.0.113.10), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Intranet (172.16.40.10), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Switchbeheer (172.16.99.11), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Er wordt niets gefilterd. Er is niets dat filtert: routing brengt alles ter plaatse.",
     "hint": "Loop de regels van boven naar beneden af."
    }
   ]
  },
  {
   "naam": "ACL niet toegepast",
   "doel": "Welke van de vier testen slagen?",
   "gegevens": [
    "1. permit icmp 172.16.50.0 0.0.0.255 host 172.16.50.1",
    "2. deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255",
    "3. permit ip 172.16.50.0 0.0.0.255 any",
    "op geen enkele interface"
   ],
   "stappen": [
    {
     "titel": "Eigen gateway (172.16.50.1), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Externe testserver (203.0.113.10), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Intranet (172.16.40.10), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Er wordt niets gefilterd.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Switchbeheer (172.16.99.11), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Er wordt niets gefilterd. De regels zijn goed, maar ze hangen op geen enkele interface. show access-lists toont ze wel, de tellers blijven 0.",
     "hint": "Loop de regels van boven naar beneden af."
    }
   ]
  },
  {
   "naam": "Verkeerde volgorde",
   "doel": "Welke van de vier testen slagen?",
   "gegevens": [
    "1. permit ip any any",
    "2. deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255",
    "toegepast op de interface"
   ],
   "stappen": [
    {
     "titel": "Eigen gateway (172.16.50.1), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Externe testserver (203.0.113.10), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Intranet (172.16.40.10), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Switchbeheer (172.16.99.11), gewenst: geblokkeerd",
     "regel": "werkt, test gezakt",
     "fouten": [
      "geblokkeerd, test geslaagd",
      "werkt, test geslaagd"
     ],
     "uitleg": "Regel 1 is de eerste die past. De eerste regel past op alles, dus de deny eronder wordt nooit bereikt.",
     "hint": "Loop de regels van boven naar beneden af."
    }
   ]
  },
  {
   "naam": "Te streng",
   "doel": "Welke van de vier testen slagen?",
   "gegevens": [
    "1. deny ip any any",
    "toegepast op de interface"
   ],
   "stappen": [
    {
     "titel": "Eigen gateway (172.16.50.1), gewenst: werkt",
     "regel": "geblokkeerd, test gezakt",
     "fouten": [
      "werkt, test geslaagd",
      "geblokkeerd, test geslaagd"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Externe testserver (203.0.113.10), gewenst: werkt",
     "regel": "geblokkeerd, test gezakt",
     "fouten": [
      "werkt, test geslaagd",
      "geblokkeerd, test geslaagd"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Intranet (172.16.40.10), gewenst: geblokkeerd",
     "regel": "geblokkeerd, test geslaagd",
     "fouten": [
      "werkt, test gezakt",
      "geblokkeerd, test gezakt"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Switchbeheer (172.16.99.11), gewenst: geblokkeerd",
     "regel": "geblokkeerd, test geslaagd",
     "fouten": [
      "werkt, test gezakt",
      "geblokkeerd, test gezakt"
     ],
     "uitleg": "Regel 1 is de eerste die past. Niets geraakt nog door. De negatieve testen slagen, maar de dienst is stuk.",
     "hint": "Loop de regels van boven naar beneden af."
    }
   ]
  },
  {
   "naam": "Juist toegepast",
   "doel": "Welke van de vier testen slagen?",
   "gegevens": [
    "1. permit icmp 172.16.50.0 0.0.0.255 host 172.16.50.1",
    "2. deny ip 172.16.50.0 0.0.0.255 172.16.0.0 0.0.255.255",
    "3. permit ip 172.16.50.0 0.0.0.255 any",
    "toegepast op de interface"
   ],
   "stappen": [
    {
     "titel": "Eigen gateway (172.16.50.1), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Regel 1 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Externe testserver (203.0.113.10), gewenst: werkt",
     "regel": "werkt, test geslaagd",
     "fouten": [
      "geblokkeerd, test gezakt",
      "werkt, test gezakt"
     ],
     "uitleg": "Regel 3 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Intranet (172.16.40.10), gewenst: geblokkeerd",
     "regel": "geblokkeerd, test geslaagd",
     "fouten": [
      "werkt, test gezakt",
      "geblokkeerd, test gezakt"
     ],
     "uitleg": "Regel 2 is de eerste die past.",
     "hint": "Loop de regels van boven naar beneden af."
    },
    {
     "titel": "Switchbeheer (172.16.99.11), gewenst: geblokkeerd",
     "regel": "geblokkeerd, test geslaagd",
     "fouten": [
      "werkt, test gezakt",
      "geblokkeerd, test gezakt"
     ],
     "uitleg": "Regel 2 is de eerste die past. Eerst de uitzondering, dan intern blokkeren, dan de rest toelaten.",
     "hint": "Loop de regels van boven naar beneden af."
    }
   ]
  }
 ]
};
