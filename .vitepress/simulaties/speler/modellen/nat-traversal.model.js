const MODEL = {
 "type": "scene",
 "titel": "NAT traversal: direct of via DERP",
 "intro": "Twee laptops achter NAT zoeken een rechtstreeks pad.",
 "bronnen": [
  {
   "naam": "Les 7 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/enterprise-networking/lessen/Les%207%20-%20VPN%20security%20en%20NAT%20traversal.md"
  }
 ],
 "theorie": [
  {
   "kop": "Het probleem",
   "tekst": "Beide routers laten geen ongevraagd verkeer binnen."
  },
  {
   "kop": "Vereenvoudigd",
   "tekst": "STUN zit hier op de DERP-server. De STUN-vraag van B en de peer relay zijn niet getekend."
  }
 ],
 "partijen": [
  {
   "naam": "Laptop A",
   "icoon": "laptop",
   "start": "zoekt"
  },
  {
   "naam": "Coordinatie",
   "icoon": "server",
   "start": "klaar",
   "toonToestand": false
  },
  {
   "naam": "Laptop B",
   "icoon": "laptop",
   "start": "zoekt"
  },
  {
   "naam": "DERP",
   "icoon": "server",
   "start": "klaar",
   "toonToestand": false
  }
 ],
 "rust": [
  "zoekt",
  "klaar"
 ],
 "doelen": [
  "direct"
 ],
 "scenarios": [
  {
   "naam": "Hole punching lukt",
   "doel": "Beide routers kiezen steeds dezelfde poort.",
   "stappen": [
    {
     "van": "Laptop A",
     "naar": "DERP",
     "bericht": "STUN: wie ben ik?",
     "detail": "UDP 3478",
     "uitleg": "A kent alleen zijn lokale adres (192.168.x.x). NAT vervangt dat onderweg, en alleen iemand buiten het netwerk ziet door wat.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "extra": true
    },
    {
     "van": "DERP",
     "naar": "Laptop A",
     "bericht": "203.0.113.5:41641",
     "detail": "zo zie ik jou",
     "uitleg": "Dit is het publieke adres en de poort die NAT A koos. Pas nu kan A aan B vertellen waar hij te bereiken is.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "extra": true
    },
    {
     "van": "Laptop A",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "A stuurt zijn kandidaten: het lokale adres (voor wie in hetzelfde netwerk zit) en het publieke adres, dat hij via STUN kent.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Laptop B",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "B stuurt zijn kandidaten. De coordinatie bewaart ze, maar stuurt er geen verkeer mee.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop A",
     "bericht": "adressen van B",
     "detail": "",
     "uitleg": "De control plane wisselt alleen adressen uit.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop B",
     "bericht": "adressen van A",
     "detail": "",
     "uitleg": "Nu kennen beide kanten elkaars kandidaten.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "Laptop A",
     "gebeurtenis": "start via DERP",
     "uitleg": "Een nieuwe verbinding begint via de relay, zodat je meteen kan werken.",
     "hint": "Wie kan nu zelf iets doen?",
     "toestand": {
      "Laptop A": "via DERP",
      "Laptop B": "via DERP"
     }
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "UDP",
     "detail": "maakt mapping in NAT A",
     "uitleg": "Dit pakket wordt bij B nog tegengehouden, maar de router van A verwacht nu antwoord van B.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true,
     "gat": "NAT A"
    },
    {
     "van": "Laptop B",
     "naar": "Laptop A",
     "bericht": "UDP",
     "detail": "maakt mapping in NAT B",
     "uitleg": "Voor de router van A lijkt dit een antwoord, dus het mag binnen.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "gat": "NAT B"
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "WireGuard",
     "detail": "rechtstreeks",
     "uitleg": "Nu is ook bij B een gaatje geprikt. Het verkeer schakelt vanzelf over.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "Laptop A": "direct",
      "Laptop B": "direct"
     }
    }
   ]
  },
  {
   "naam": "Hard NAT: het blijft DERP",
   "doel": "De router van B kiest per bestemming een andere poort.",
   "stappen": [
    {
     "van": "Laptop A",
     "naar": "DERP",
     "bericht": "STUN: wie ben ik?",
     "detail": "UDP 3478",
     "uitleg": "A kent alleen zijn lokale adres (192.168.x.x). NAT vervangt dat onderweg, en alleen iemand buiten het netwerk ziet door wat.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "extra": true
    },
    {
     "van": "DERP",
     "naar": "Laptop A",
     "bericht": "203.0.113.5:41641",
     "detail": "zo zie ik jou",
     "uitleg": "Dit is het publieke adres en de poort die NAT A koos. Pas nu kan A aan B vertellen waar hij te bereiken is.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "extra": true
    },
    {
     "van": "Laptop A",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "A stuurt zijn kandidaten: het lokale adres (voor wie in hetzelfde netwerk zit) en het publieke adres, dat hij via STUN kent.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Laptop B",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "B stuurt zijn kandidaten. De coordinatie bewaart ze, maar stuurt er geen verkeer mee.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop A",
     "bericht": "adressen van B",
     "detail": "",
     "uitleg": "De control plane wisselt alleen adressen uit.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop B",
     "bericht": "adressen van A",
     "detail": "",
     "uitleg": "Nu kennen beide kanten elkaars kandidaten.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "Laptop A",
     "gebeurtenis": "start via DERP",
     "uitleg": "Een nieuwe verbinding begint via de relay, zodat je meteen kan werken.",
     "hint": "Wie kan nu zelf iets doen?",
     "toestand": {
      "Laptop A": "via DERP",
      "Laptop B": "via DERP"
     }
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "UDP",
     "detail": "naar de STUN-poort van B",
     "uitleg": "De poort die B via STUN ontdekte, geldt niet voor A.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true,
     "gat": "NAT A"
    },
    {
     "van": "Laptop B",
     "naar": "Laptop A",
     "bericht": "UDP",
     "detail": "vanaf een andere poort",
     "uitleg": "De router van A verwacht een andere poort en houdt dit tegen.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true,
     "gat": "NAT B"
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "via DERP",
     "detail": "TCP 443, versleuteld",
     "uitleg": "Er is geen direct pad. DERP blijft en ontsleutelt niets.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "via": [
      "NAT A",
      "DERP",
      "NAT B"
     ]
    }
   ]
  },
  {
   "naam": "UDP geblokkeerd",
   "doel": "Een netwerk laat alleen TCP 443 door.",
   "stappen": [
    {
     "van": "Laptop A",
     "naar": "DERP",
     "bericht": "STUN: wie ben ik?",
     "detail": "UDP 3478",
     "uitleg": "STUN werkt over UDP. Het netwerk van A blokkeert dat, dus A komt zijn publieke adres niet te weten.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true,
     "stopt": "NAT A",
     "extra": true
    },
    {
     "van": "Laptop A",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "alleen lokaal",
     "uitleg": "UDP is hier geblokkeerd, ook voor STUN. A kent daarom alleen zijn lokale adres.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Laptop B",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "B doet hetzelfde.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop A",
     "bericht": "adressen van B",
     "detail": "",
     "uitleg": "De control plane wisselt alleen adressen uit.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Coordinatie",
     "naar": "Laptop B",
     "bericht": "adressen van A",
     "detail": "",
     "uitleg": "Nu kennen beide kanten elkaars kandidaten.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "Laptop A",
     "gebeurtenis": "start via DERP",
     "uitleg": "Een nieuwe verbinding begint via de relay, zodat je meteen kan werken.",
     "hint": "Wie kan nu zelf iets doen?",
     "toestand": {
      "Laptop A": "via DERP",
      "Laptop B": "via DERP"
     }
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "UDP",
     "detail": "WireGuard",
     "uitleg": "De firewall blokkeert UDP, dus direct kan niet.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true,
     "stopt": "NAT A"
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "via DERP",
     "detail": "TCP 443",
     "uitleg": "Poort 443 staat bijna overal open. Het werkt, maar langs een omweg.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "via": [
      "NAT A",
      "DERP",
      "NAT B"
     ]
    }
   ]
  }
 ],
 "scene": {
  "plekken": {
   "Coordinatie": {
    "x": 220,
    "y": 112,
    "sprite": "server"
   },
   "DERP": {
    "x": 220,
    "y": 196,
    "sprite": "server"
   },
   "NAT A": {
    "x": 108,
    "y": 276,
    "sprite": "router"
   },
   "NAT B": {
    "x": 332,
    "y": 276,
    "sprite": "router"
   },
   "Laptop A": {
    "x": 52,
    "y": 342,
    "sprite": "laptop"
   },
   "Laptop B": {
    "x": 388,
    "y": 342,
    "sprite": "laptop"
   }
  },
  "kabels": [
   [
    "Laptop A",
    "NAT A"
   ],
   [
    "Laptop B",
    "NAT B"
   ],
   [
    "NAT A",
    "NAT B"
   ],
   [
    "NAT A",
    "Coordinatie"
   ],
   [
    "NAT B",
    "Coordinatie"
   ],
   [
    "NAT A",
    "DERP"
   ],
   [
    "NAT B",
    "DERP"
   ]
  ],
  "routes": {
   "Laptop A>Coordinatie": [
    "NAT A"
   ],
   "Laptop B>Coordinatie": [
    "NAT B"
   ],
   "Coordinatie>Laptop A": [
    "NAT A"
   ],
   "Coordinatie>Laptop B": [
    "NAT B"
   ],
   "Laptop A>Laptop B": [
    "NAT A",
    "NAT B"
   ],
   "Laptop B>Laptop A": [
    "NAT B",
    "NAT A"
   ],
   "Laptop A>DERP": [
    "NAT A"
   ],
   "DERP>Laptop A": [
    "NAT A"
   ]
  },
  "hoeken": {
   "Laptop A>NAT A": [
    [
     82,
     342
    ],
    [
     82,
     276
    ]
   ],
   "Laptop B>NAT B": [
    [
     358,
     342
    ],
    [
     358,
     276
    ]
   ],
   "NAT A>Coordinatie": [
    [
     96,
     276
    ],
    [
     96,
     112
    ]
   ],
   "NAT B>Coordinatie": [
    [
     344,
     276
    ],
    [
     344,
     112
    ]
   ],
   "NAT A>DERP": [
    [
     124,
     276
    ],
    [
     124,
     196
    ]
   ],
   "NAT B>DERP": [
    [
     316,
     276
    ],
    [
     316,
     196
    ]
   ]
  },
  "zones": [
   {
    "x": 6,
    "naam": "netwerk A"
   },
   {
    "x": 284,
    "naam": "netwerk B"
   }
  ],
  "opschriften": [
   {
    "x": 220,
    "y": 300,
    "tekst": "internet"
   }
  ]
 }
};
