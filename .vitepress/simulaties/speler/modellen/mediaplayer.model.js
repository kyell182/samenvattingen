const MODEL = {
 "type": "toestanden",
 "titel": "MediaPlayer is een toestandsmachine",
 "intro": "Welke oproep mag in welke toestand?",
 "bronnen": [
  {
   "naam": "Les 9 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%209%20-%20Multimedia%20en%20notificaties.md"
  }
 ],
 "theorie": [
  {
   "kop": "Volgorde telt",
   "tekst": "start voor prepare werkt niet."
  },
  {
   "kop": "Vrijgeven",
   "tekst": "release geeft geheugen en hardware vrij."
  }
 ],
 "breedte": 445,
 "hoogte": 250,
 "toestanden": [
  {
   "id": "idle",
   "naam": "Idle",
   "x": 70,
   "y": 50
  },
  {
   "id": "init",
   "naam": "Initialized",
   "x": 210,
   "y": 50
  },
  {
   "id": "prep",
   "naam": "Prepared",
   "x": 350,
   "y": 50
  },
  {
   "id": "start",
   "naam": "Started",
   "x": 350,
   "y": 140,
   "soort": "op"
  },
  {
   "id": "pauze",
   "naam": "Paused",
   "x": 210,
   "y": 140,
   "soort": "af"
  },
  {
   "id": "fout",
   "naam": "Fout",
   "x": 210,
   "y": 220,
   "soort": "einde"
  },
  {
   "id": "los",
   "naam": "Released",
   "x": 70,
   "y": 140,
   "soort": "zij"
  }
 ],
 "overgangen": [
  [
   "idle",
   "init",
   {}
  ],
  [
   "init",
   "prep",
   {}
  ],
  [
   "prep",
   "start",
   {}
  ],
  [
   "start",
   "pauze",
   {
    "verschuif": -10
   }
  ],
  [
   "pauze",
   "start",
   {
    "verschuif": 10
   }
  ],
  [
   "start",
   "idle",
   {
    "via": [
     [
      430,
      140
     ],
     [
      430,
      12
     ],
     [
      70,
      12
     ]
    ],
    "stippel": true
   }
  ],
  [
   "init",
   "fout",
   {
    "via": [
     [
      140,
      70
     ],
     [
      140,
      220
     ]
    ]
   }
  ],
  [
   "idle",
   "los",
   {}
  ]
 ],
 "scenarios": [
  {
   "naam": "Afspelen en pauzeren",
   "doel": "De goede volgorde.",
   "start": "idle",
   "stappen": [
    {
     "titel": "new MediaPlayer()",
     "gegeven": true,
     "uitleg": "De speler is leeg."
    },
    {
     "naar": "init",
     "uitleg": "setDataSource.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "prep",
     "uitleg": "prepare.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "start",
     "uitleg": "start.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "pauze",
     "uitleg": "pause.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "start",
     "uitleg": "start gaat verder waar je was.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "start zonder prepare",
   "doel": "Een methode in de verkeerde toestand.",
   "start": "idle",
   "stappen": [
    {
     "titel": "new MediaPlayer()",
     "gegeven": true,
     "uitleg": "De speler is leeg."
    },
    {
     "naar": "init",
     "uitleg": "setDataSource.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "fout",
     "uitleg": "start in Initialized geeft een fout.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Opnieuw beginnen en vrijgeven",
   "doel": "Je scherm sluit.",
   "start": "start",
   "stappen": [
    {
     "titel": "Het nummer speelt",
     "gegeven": true,
     "uitleg": "De speler is in Started."
    },
    {
     "naar": "idle",
     "uitleg": "reset: terug naar leeg.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "los",
     "uitleg": "release: het object is niet meer bruikbaar.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  }
 ]
};
