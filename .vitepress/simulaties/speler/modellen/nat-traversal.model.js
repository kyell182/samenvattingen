const MODEL = {
 "type": "berichten",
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
   "tekst": "STUN en de peer relay zijn niet apart getekend."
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
   "start": "klaar"
  },
  {
   "naam": "Laptop B",
   "icoon": "laptop",
   "start": "zoekt"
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
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "A verzamelt kandidaten. Zijn publieke adres kent hij dankzij een STUN-server.",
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
     "detail": "maakt mapping in NAT A",
     "uitleg": "Dit pakket wordt bij B nog tegengehouden, maar de router van A verwacht nu antwoord van B.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true
    },
    {
     "van": "Laptop B",
     "naar": "Laptop A",
     "bericht": "UDP",
     "detail": "maakt mapping in NAT B",
     "uitleg": "Voor de router van A lijkt dit een antwoord, dus het mag binnen.",
     "hint": "Wie moet er nu iets weten, en van wie?"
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
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "A verzamelt kandidaten. Zijn publieke adres kent hij dankzij een STUN-server.",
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
     "detail": "naar de STUN-poort van B",
     "uitleg": "De poort die B via STUN ontdekte, geldt niet voor A.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true
    },
    {
     "van": "Laptop B",
     "naar": "Laptop A",
     "bericht": "UDP",
     "detail": "vanaf een andere poort",
     "uitleg": "De router van A verwacht een andere poort en houdt dit tegen.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "verloren": true
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "via DERP",
     "detail": "TCP 443, versleuteld",
     "uitleg": "Er is geen direct pad. DERP blijft en ontsleutelt niets.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    }
   ]
  },
  {
   "naam": "UDP geblokkeerd",
   "doel": "Een netwerk laat alleen TCP 443 door.",
   "stappen": [
    {
     "van": "Laptop A",
     "naar": "Coordinatie",
     "bericht": "mijn adressen",
     "detail": "lokaal + publiek",
     "uitleg": "A verzamelt kandidaten. Zijn publieke adres kent hij dankzij een STUN-server.",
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
     "verloren": true
    },
    {
     "van": "Laptop A",
     "naar": "Laptop B",
     "bericht": "via DERP",
     "detail": "TCP 443",
     "uitleg": "Poort 443 staat bijna overal open. Het werkt, maar langs een omweg.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    }
   ]
  }
 ]
};
