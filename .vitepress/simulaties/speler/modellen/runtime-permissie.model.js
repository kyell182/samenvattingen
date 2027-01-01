const MODEL = {
 "type": "toestanden",
 "titel": "Runtime-permissie vragen",
 "intro": "Wat gebeurt er als je op Bellen tikt?",
 "bronnen": [
  {
   "naam": "Les 8 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%208%20-%20ContentProvider%20en%20permissies.md"
  }
 ],
 "theorie": [
  {
   "kop": "Gevaarlijke permissie",
   "tekst": "CALL_PHONE staat in het manifest en wordt ook tijdens het gebruik gevraagd."
  },
  {
   "kop": "Twee keer weigeren",
   "tekst": "Daarna toont Android de dialoog niet meer."
  }
 ],
 "breedte": 480,
 "hoogte": 200,
 "toestanden": [
  {
   "id": "niet",
   "naam": "Niet toegestaan",
   "x": 80,
   "y": 60
  },
  {
   "id": "dialoog",
   "naam": "Dialoog open",
   "x": 240,
   "y": 60
  },
  {
   "id": "ja",
   "naam": "Toegestaan",
   "x": 400,
   "y": 60,
   "soort": "op"
  },
  {
   "id": "geweigerd",
   "naam": "Een keer geweigerd",
   "x": 120,
   "y": 160,
   "soort": "af"
  },
  {
   "id": "nooit",
   "naam": "Niet meer vragen",
   "x": 400,
   "y": 160,
   "soort": "einde"
  }
 ],
 "overgangen": [
  [
   "niet",
   "dialoog",
   {}
  ],
  [
   "dialoog",
   "ja",
   {}
  ],
  [
   "dialoog",
   "geweigerd",
   {}
  ],
  [
   "geweigerd",
   "dialoog",
   {
    "via": [
     [
      240,
      160
     ]
    ],
    "stippel": true
   }
  ],
  [
   "dialoog",
   "nooit",
   {}
  ],
  [
   "ja",
   "niet",
   {
    "via": [
     [
      400,
      20
     ],
     [
      80,
      20
     ]
    ],
    "stippel": true
   }
  ]
 ],
 "scenarios": [
  {
   "naam": "Toestaan",
   "doel": "De eerste keer meteen toestaan.",
   "start": "niet",
   "stappen": [
    {
     "titel": "Je tikt op Bellen",
     "gegeven": true,
     "uitleg": "checkSelfPermission zegt: niet toegestaan."
    },
    {
     "naar": "dialoog",
     "uitleg": "launcher.launch toont de systeemdialoog.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "ja",
     "uitleg": "De callback krijgt true en belt.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Eerst weigeren, dan toestaan",
   "doel": "De tweede kans.",
   "start": "niet",
   "stappen": [
    {
     "titel": "Je tikt op Bellen",
     "gegeven": true,
     "uitleg": "Nog niet toegestaan."
    },
    {
     "naar": "dialoog",
     "uitleg": "De dialoog verschijnt.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "geweigerd",
     "uitleg": "false: de app legt uit waarom ze niet kan bellen.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "titel": "Je tikt opnieuw",
     "gegeven": true,
     "uitleg": "De app controleert opnieuw."
    },
    {
     "naar": "dialoog",
     "uitleg": "Android mag nog een keer vragen.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "ja",
     "uitleg": "Nu is het toegestaan.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Twee keer weigeren",
   "doel": "Daarna komt er geen dialoog meer.",
   "start": "niet",
   "stappen": [
    {
     "titel": "Je tikt op Bellen",
     "gegeven": true,
     "uitleg": "Nog niet toegestaan."
    },
    {
     "naar": "dialoog",
     "uitleg": "De dialoog verschijnt.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "geweigerd",
     "uitleg": "Eerste weigering.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "titel": "Je tikt opnieuw",
     "gegeven": true,
     "uitleg": "De app controleert weer eerst."
    },
    {
     "naar": "dialoog",
     "uitleg": "Laatste keer dat Android vraagt.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "nooit",
     "uitleg": "Verwijs de gebruiker nu naar de instellingen.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  },
  {
   "naam": "Later intrekken",
   "doel": "De gebruiker trekt de toestemming in via de instellingen.",
   "start": "ja",
   "stappen": [
    {
     "titel": "Intrekken in de instellingen",
     "gegeven": true,
     "uitleg": "Dat kan altijd."
    },
    {
     "naar": "niet",
     "uitleg": "Daarom controleer je voor elke oproep opnieuw.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "titel": "Je tikt op Bellen",
     "gegeven": true,
     "uitleg": "De controle zegt: niet toegestaan."
    },
    {
     "naar": "dialoog",
     "uitleg": "De app vraagt het opnieuw.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    },
    {
     "naar": "ja",
     "uitleg": "Weer toegestaan.",
     "hint": "Volg de pijlen vanaf de huidige toestand."
    }
   ]
  }
 ]
};
