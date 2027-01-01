const MODEL = {
 "type": "toestanden",
 "titel": "Transactie: alles of niets",
 "intro": "Oude boeken vervangen door nieuwe, ook als de app crasht.",
 "bronnen": [
  {
   "naam": "Les 7 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%207%20-%20Data%20persistentie.md"
  }
 ],
 "theorie": [
  {
   "kop": "Transactie",
   "tekst": "Tussen beginTransaction en endTransaction is niets definitief."
  },
  {
   "kop": "Markering",
   "tekst": "Alleen setTransactionSuccessful maakt de wijzigingen blijvend."
  }
 ],
 "breedte": 480,
 "hoogte": 280,
 "toestanden": [
  {
   "id": "oud",
   "naam": "Oude boeken",
   "x": 90,
   "y": 40
  },
  {
   "id": "open",
   "naam": "Transactie open",
   "x": 250,
   "y": 40
  },
  {
   "id": "gewist",
   "naam": "Gewist",
   "x": 250,
   "y": 110,
   "soort": "af"
  },
  {
   "id": "nieuw",
   "naam": "Nieuw toegevoegd",
   "x": 250,
   "y": 180
  },
  {
   "id": "klaar",
   "naam": "Gemarkeerd",
   "x": 250,
   "y": 250
  },
  {
   "id": "bewaard",
   "naam": "Nieuwe boeken",
   "x": 400,
   "y": 250,
   "soort": "op"
  }
 ],
 "overgangen": [
  [
   "oud",
   "open",
   {}
  ],
  [
   "open",
   "gewist",
   {}
  ],
  [
   "gewist",
   "nieuw",
   {}
  ],
  [
   "nieuw",
   "klaar",
   {}
  ],
  [
   "klaar",
   "bewaard",
   {}
  ],
  [
   "gewist",
   "oud",
   {
    "via": [
     [
      90,
      110
     ]
    ],
    "stippel": true
   }
  ],
  [
   "nieuw",
   "oud",
   {
    "via": [
     [
      90,
      180
     ]
    ],
    "stippel": true
   }
  ]
 ],
 "scenarios": [
  {
   "naam": "Alles lukt",
   "doel": "Wissen en toevoegen.",
   "start": "oud",
   "stappen": [
    {
     "titel": "Vervang alle boeken",
     "gegeven": true,
     "uitleg": "Eerst wissen, dan toevoegen."
    },
    {
     "naar": "open",
     "uitleg": "beginTransaction.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "gewist",
     "uitleg": "delete.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "nieuw",
     "uitleg": "insert.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "klaar",
     "uitleg": "setTransactionSuccessful.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "bewaard",
     "uitleg": "endTransaction: nu is het definitief.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Fout na het wissen",
   "doel": "De insert mislukt.",
   "start": "oud",
   "stappen": [
    {
     "titel": "Vervang alle boeken",
     "gegeven": true,
     "uitleg": "Eerst wissen, dan toevoegen."
    },
    {
     "naar": "open",
     "uitleg": "beginTransaction.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "gewist",
     "uitleg": "delete.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "oud",
     "uitleg": "De insert gooit een fout. finally roept endTransaction op: alles wordt teruggedraaid.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Markering vergeten",
   "doel": "setTransactionSuccessful ontbreekt.",
   "start": "oud",
   "stappen": [
    {
     "titel": "Vervang alle boeken",
     "gegeven": true,
     "uitleg": "Eerst wissen, dan toevoegen."
    },
    {
     "naar": "open",
     "uitleg": "beginTransaction.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "gewist",
     "uitleg": "delete.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "nieuw",
     "uitleg": "insert.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "oud",
     "uitleg": "endTransaction zonder markering: toch alles teruggedraaid.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  }
 ]
};
