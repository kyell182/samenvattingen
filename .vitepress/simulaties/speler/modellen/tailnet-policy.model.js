const MODEL = {
 "type": "rekenen",
 "titel": "Mag dit verkeer door in de tailnet?",
 "intro": "Wat nergens past, is geweigerd.",
 "bronnen": [
  {
   "naam": "Les 6 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/enterprise-networking/lessen/Les%206%20-%20VPN%20policy%20en%20routed%20access.md"
  }
 ],
 "theorie": [
  {
   "kop": "Deny by omission",
   "tekst": "Je schrijft geen verbodsregels: zonder passende accept is het dicht."
  }
 ],
 "scenarios": [
  {
   "naam": "Sam naar de website",
   "doel": "Sam opent poort 80 van de webserver.",
   "gegevens": [
    "groups: group:planners = sam, kim",
    "accept: group:planners -> tag:webserver:80",
    "geen andere regels"
   ],
   "stappen": [
    {
     "titel": "Wie is de bron?",
     "regel": "sam zit in group:planners",
     "fouten": [
      "sam is geen bron in een regel",
      "sam is een tag"
     ],
     "uitleg": "De group is alleen een naam in de policy.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Past het doel en de poort?",
     "regel": "tag:webserver:80 past",
     "fouten": [
      "tag:webserver:80 past niet",
      "80 is het VLAN-nummer"
     ],
     "uitleg": "Het getal is de poort.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "toegelaten door de accept",
     "fouten": [
      "geweigerd door weglaten",
      "geweigerd door een deny-regel"
     ],
     "uitleg": "Bron, doel en poort kloppen.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "Sam met SSH",
   "doel": "Sam probeert poort 22 van dezelfde server.",
   "gegevens": [
    "groups: group:planners = sam, kim",
    "accept: group:planners -> tag:webserver:80",
    "geen andere regels"
   ],
   "stappen": [
    {
     "titel": "Wie is de bron?",
     "regel": "sam zit in group:planners",
     "fouten": [
      "sam is geen bron in een regel",
      "sam is een tag"
     ],
     "uitleg": "De bron klopt.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Past het doel en de poort?",
     "regel": "poort 22 staat in geen regel",
     "fouten": [
      "poort 22 valt onder poort 80",
      "de group mag alle poorten"
     ],
     "uitleg": "Een regel geldt alleen voor wat erin staat.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "geweigerd door weglaten",
     "fouten": [
      "toegelaten door de accept",
      "geweigerd door een deny-regel"
     ],
     "uitleg": "Er is geen deny nodig.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "Nieuwe stagiair",
   "doel": "Lee zit niet in de group en opent poort 80.",
   "gegevens": [
    "groups: group:planners = sam, kim",
    "accept: group:planners -> tag:webserver:80",
    "geen andere regels"
   ],
   "stappen": [
    {
     "titel": "Wie is de bron?",
     "regel": "lee zit in geen group uit de regel",
     "fouten": [
      "lee is lid, dus in group:planners",
      "lee is een tag"
     ],
     "uitleg": "Lidmaatschap van de tailnet zet niemand in een group.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Past het doel en de poort?",
     "regel": "geen regel met lee als bron",
     "fouten": [
      "tag:webserver:80 past voor iedereen",
      "poort 80 staat altijd open"
     ],
     "uitleg": "Bron en doel moeten samen kloppen.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "geweigerd door weglaten",
     "fouten": [
      "toegelaten door de accept",
      "geweigerd door een deny-regel"
     ],
     "uitleg": "Voeg lee toe aan de group om toegang te geven.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  }
 ]
};
