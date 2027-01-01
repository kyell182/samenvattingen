const MODEL = {
 "type": "toestanden",
 "titel": "Fragment-lifecycle: object en view",
 "intro": "Wat verdwijnt er als je een fragment vervangt?",
 "bronnen": [
  {
   "naam": "Les 5 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%205%20-%20Fragment.md"
  }
 ],
 "theorie": [
  {
   "kop": "Twee dingen",
   "tekst": "Een fragment heeft een object en een view. Die kunnen los van elkaar verdwijnen."
  }
 ],
 "breedte": 440,
 "hoogte": 240,
 "toestanden": [
  {
   "id": "weg",
   "naam": "Bestaat niet",
   "x": 130,
   "y": 40
  },
  {
   "id": "gek",
   "naam": "Gekoppeld",
   "x": 130,
   "y": 120
  },
  {
   "id": "view",
   "naam": "Met view",
   "x": 130,
   "y": 200
  },
  {
   "id": "actief",
   "naam": "Actief",
   "x": 310,
   "y": 200,
   "soort": "op"
  }
 ],
 "overgangen": [
  [
   "weg",
   "gek",
   {}
  ],
  [
   "gek",
   "view",
   {}
  ],
  [
   "view",
   "actief",
   {
    "verschuif": -10
   }
  ],
  [
   "actief",
   "view",
   {
    "verschuif": 10,
    "stippel": true
   }
  ],
  [
   "view",
   "gek",
   {
    "via": [
     [
      45,
      200
     ],
     [
      45,
      120
     ]
    ],
    "stippel": true
   }
  ],
  [
   "gek",
   "weg",
   {
    "via": [
     [
      215,
      120
     ],
     [
      215,
      40
     ]
    ],
    "stippel": true
   }
  ]
 ],
 "scenarios": [
  {
   "naam": "Toevoegen en tonen",
   "doel": "Het fragment komt op het scherm.",
   "start": "weg",
   "stappen": [
    {
     "titel": "Je voegt het fragment toe",
     "gegeven": true,
     "uitleg": "De FragmentManager gaat aan de slag."
    },
    {
     "naar": "gek",
     "uitleg": "onAttach en onCreate: het object bestaat.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "view",
     "uitleg": "onCreateView en onViewCreated: de view wordt gebouwd.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "actief",
     "uitleg": "onStart en onResume: zichtbaar en bruikbaar.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Vervangen met back stack",
   "doel": "Je vervangt met addToBackStack en keert terug.",
   "start": "actief",
   "stappen": [
    {
     "titel": "Een ander fragment vervangt dit",
     "gegeven": true,
     "uitleg": "Met addToBackStack."
    },
    {
     "naar": "view",
     "uitleg": "onPause en onStop.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "gek",
     "uitleg": "onDestroyView: de view gaat weg, het object blijft. Zet hier _binding = null.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "titel": "Je drukt op terug",
     "gegeven": true,
     "uitleg": "Het object komt van de back stack."
    },
    {
     "naar": "view",
     "uitleg": "Opnieuw onCreateView: er is een nieuwe view nodig.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "actief",
     "uitleg": "onStart en onResume.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Vervangen zonder back stack",
   "doel": "Je kan niet meer terug.",
   "start": "actief",
   "stappen": [
    {
     "titel": "Een ander fragment vervangt dit",
     "gegeven": true,
     "uitleg": "Zonder addToBackStack."
    },
    {
     "naar": "view",
     "uitleg": "onPause en onStop.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "gek",
     "uitleg": "onDestroyView.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "weg",
     "uitleg": "onDestroy en onDetach: ook het object is weg.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  }
 ]
};
