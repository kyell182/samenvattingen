const MODEL = {
 "type": "rekenen",
 "titel": "Welke firewallregel beslist?",
 "intro": "Lees de ACL van boven naar beneden.",
 "bronnen": [
  {
   "naam": "Les 3 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/enterprise-networking/lessen/Les%203%20-%20Security%20architecture.md"
  }
 ],
 "theorie": [
  {
   "kop": "Eerste treffer",
   "tekst": "De eerste regel die past, beslist. De rest wordt niet meer gelezen."
  },
  {
   "kop": "Impliciete deny",
   "tekst": "Past niets, dan wordt het pakket geweigerd."
  }
 ],
 "scenarios": [
  {
   "naam": "Gast naar intern",
   "doel": "Mag 172.16.50.20 naar 172.16.40.10?",
   "gegevens": [
    "regel 1: deny ip 172.16.50.0/24 -> 172.16.0.0/16",
    "regel 2: permit ip 172.16.50.0/24 -> any",
    "onzichtbaar: deny ip any any"
   ],
   "stappen": [
    {
     "titel": "Regel 1",
     "regel": "past: bron is gast, doel begint met 172.16",
     "fouten": [
      "past niet: 40 is een ander subnet dan 50",
      "overslaan: deny komt later"
     ],
     "uitleg": "Wildcard 0.0.255.255 dekt alles wat met 172.16 begint.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "geweigerd door regel 1",
     "fouten": [
      "toegelaten door regel 2",
      "geweigerd door de impliciete deny"
     ],
     "uitleg": "Regel 2 wordt nooit gelezen voor dit pakket.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "Gast naar internet",
   "doel": "Mag 172.16.50.20 naar 203.0.113.9?",
   "gegevens": [
    "regel 1: deny ip 172.16.50.0/24 -> 172.16.0.0/16",
    "regel 2: permit ip 172.16.50.0/24 -> any",
    "onzichtbaar: deny ip any any"
   ],
   "stappen": [
    {
     "titel": "Regel 1",
     "regel": "past niet: doel is niet 172.16",
     "fouten": [
      "past: de bron is een gast",
      "geweigerd"
     ],
     "uitleg": "Bron en doel moeten allebei kloppen.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Regel 2",
     "regel": "past: any dekt elk doel",
     "fouten": [
      "past niet",
      "niet gelezen"
     ],
     "uitleg": "any is elk adres.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "toegelaten door regel 2",
     "fouten": [
      "geweigerd door de impliciete deny",
      "geweigerd door regel 1"
     ],
     "uitleg": "De eerste treffer is regel 2.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "Volgorde omgedraaid",
   "doel": "Iemand zet permit bovenaan. Mag de gast nu naar 172.16.40.10?",
   "gegevens": [
    "regel 1: permit ip 172.16.50.0/24 -> any",
    "regel 2: deny ip 172.16.50.0/24 -> 172.16.0.0/16"
   ],
   "stappen": [
    {
     "titel": "Regel 1",
     "regel": "past: any dekt ook interne adressen",
     "fouten": [
      "past niet: any is alleen internet",
      "overslaan: deny gaat voor"
     ],
     "uitleg": "Er bestaat geen voorrang voor deny; alleen de volgorde telt.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Besluit",
     "regel": "toegelaten, de deny wordt nooit bereikt",
     "fouten": [
      "geweigerd door regel 2",
      "geweigerd door de impliciete deny"
     ],
     "uitleg": "Zet de specifieke deny boven de brede permit.",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  }
 ]
};
