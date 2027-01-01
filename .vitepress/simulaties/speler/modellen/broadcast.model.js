const MODEL = {
 "type": "berichten",
 "titel": "Normale en geordende broadcast",
 "intro": "Kan een ontvanger een bericht tegenhouden?",
 "bronnen": [
  {
   "naam": "Les 6 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%206%20-%20Broadcasts.md"
  }
 ],
 "theorie": [
  {
   "kop": "Normaal",
   "tekst": "sendBroadcast: iedereen krijgt het, in onbepaalde volgorde."
  },
  {
   "kop": "Geordend",
   "tekst": "sendOrderedBroadcast: een na een, volgens android:priority."
  }
 ],
 "partijen": [
  {
   "naam": "Zender",
   "icoon": "telefoon",
   "start": "wacht"
  },
  {
   "naam": "Prioriteit 100",
   "icoon": "chip",
   "start": "luistert"
  },
  {
   "naam": "Prioriteit 50",
   "icoon": "chip",
   "start": "luistert"
  }
 ],
 "rust": [
  "wacht",
  "luistert"
 ],
 "doelen": [
  "ontvangen"
 ],
 "scenarios": [
  {
   "naam": "Geordend, doorlaten",
   "doel": "De eerste ontvanger laat het bericht door.",
   "stappen": [
    {
     "van": "Zender",
     "naar": "Prioriteit 100",
     "bericht": "sendOrderedBroadcast",
     "detail": "",
     "uitleg": "De hoogste prioriteit komt eerst.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Prioriteit 100": "ontvangen"
     }
    },
    {
     "bij": "Prioriteit 100",
     "gebeurtenis": "onReceive, laat door",
     "uitleg": "Hij doet zijn werk en breekt niets af.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "van": "Prioriteit 100",
     "naar": "Prioriteit 50",
     "bericht": "broadcast",
     "detail": "",
     "uitleg": "Pas nu is de volgende aan de beurt.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Prioriteit 50": "ontvangen"
     }
    }
   ]
  },
  {
   "naam": "Geordend, tegenhouden",
   "doel": "Een filter wil een ongewenst bericht stoppen.",
   "stappen": [
    {
     "van": "Zender",
     "naar": "Prioriteit 100",
     "bericht": "sendOrderedBroadcast",
     "detail": "",
     "uitleg": "De filter staat op de hoogste prioriteit.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Prioriteit 100": "ontvangen"
     }
    },
    {
     "bij": "Prioriteit 100",
     "gebeurtenis": "abortBroadcast",
     "uitleg": "Het bericht stopt hier.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "bij": "Prioriteit 50",
     "gebeurtenis": "krijgt niets",
     "uitleg": "Na abortBroadcast komt er niemand meer aan de beurt.",
     "hint": "Wie kan nu zelf iets doen?",
     "toestand": {
      "Prioriteit 50": "niets"
     }
    }
   ]
  },
  {
   "naam": "Normaal",
   "doel": "Tegenhouden is hier niet mogelijk.",
   "stappen": [
    {
     "van": "Zender",
     "naar": "Prioriteit 100",
     "bericht": "sendBroadcast",
     "detail": "",
     "uitleg": "Het bericht gaat asynchroon naar alle ontvangers.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Prioriteit 100": "ontvangen"
     }
    },
    {
     "van": "Zender",
     "naar": "Prioriteit 50",
     "bericht": "sendBroadcast",
     "detail": "",
     "uitleg": "Ook deze krijgt het, los van de andere. De volgorde is niet gegarandeerd.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Prioriteit 50": "ontvangen"
     }
    }
   ]
  }
 ]
};
