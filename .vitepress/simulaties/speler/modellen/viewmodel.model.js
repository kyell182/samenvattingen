const MODEL = {
 "type": "berichten",
 "titel": "ViewModel overleeft het draaien",
 "intro": "Waar blijft de teller als het scherm draait?",
 "bronnen": [
  {
   "naam": "Les 13 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%2013%20-%20Jetpack.md"
  }
 ],
 "theorie": [
  {
   "kop": "Draaien",
   "tekst": "De activity wordt afgebroken en opnieuw gemaakt."
  },
  {
   "kop": "ViewModel",
   "tekst": "Het blijft bestaan tot de activity echt weg is."
  }
 ],
 "partijen": [
  {
   "naam": "Gebruiker",
   "icoon": "gebruiker",
   "start": "kijkt"
  },
  {
   "naam": "Activity",
   "icoon": "telefoon",
   "start": "instantie 1"
  },
  {
   "naam": "ViewModel",
   "icoon": "database",
   "start": "leeg"
  }
 ],
 "rust": [
  "kijkt",
  "leeg"
 ],
 "doelen": [
  "teller 1"
 ],
 "scenarios": [
  {
   "naam": "Met ViewModel",
   "doel": "De teller staat in het ViewModel.",
   "stappen": [
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "tik",
     "detail": "+1",
     "uitleg": "De gebruiker verhoogt de teller.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Activity",
     "naar": "ViewModel",
     "bericht": "teller++",
     "detail": "",
     "uitleg": "De waarde staat buiten de activity.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "ViewModel": "teller 1"
     }
    },
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "draait scherm",
     "detail": "",
     "uitleg": "Android breekt de activity af.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Activity": "instantie 2"
     }
    },
    {
     "van": "Activity",
     "naar": "ViewModel",
     "bericht": "by viewModels()",
     "detail": "",
     "uitleg": "De nieuwe activity vraagt het ViewModel op en krijgt hetzelfde object.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "ViewModel",
     "naar": "Activity",
     "bericht": "teller = 1",
     "detail": "",
     "uitleg": "De waarde is er nog.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    }
   ]
  },
  {
   "naam": "Zonder ViewModel",
   "doel": "De teller is een veld in de activity.",
   "stappen": [
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "tik",
     "detail": "+1",
     "uitleg": "De gebruiker verhoogt de teller.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "Activity",
     "gebeurtenis": "veld teller = 1",
     "uitleg": "De waarde leeft in deze instantie.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "draait scherm",
     "detail": "",
     "uitleg": "De instantie verdwijnt, met haar velden.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Activity": "instantie 2"
     }
    },
    {
     "bij": "Activity",
     "gebeurtenis": "teller = 0",
     "uitleg": "De nieuwe instantie begint opnieuw.",
     "hint": "Wie kan nu zelf iets doen?"
    }
   ]
  },
  {
   "naam": "Scherm sluiten",
   "doel": "De gebruiker gaat terug.",
   "stappen": [
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "tik",
     "detail": "+1",
     "uitleg": "De gebruiker verhoogt de teller.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Activity",
     "naar": "ViewModel",
     "bericht": "teller++",
     "detail": "",
     "uitleg": "De waarde staat in het ViewModel.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "ViewModel": "teller 1"
     }
    },
    {
     "van": "Gebruiker",
     "naar": "Activity",
     "bericht": "terug-knop",
     "detail": "",
     "uitleg": "Nu verdwijnt de activity echt.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Activity": "weg"
     }
    },
    {
     "bij": "ViewModel",
     "gebeurtenis": "onCleared",
     "uitleg": "Dan ruimt ook het ViewModel zich op.",
     "hint": "Wie kan nu zelf iets doen?",
     "toestand": {
      "ViewModel": "leeg"
     }
    }
   ]
  }
 ]
};
