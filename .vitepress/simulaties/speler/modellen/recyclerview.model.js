const MODEL = {
 "type": "berichten",
 "titel": "RecyclerView hergebruikt rijen",
 "intro": "Wanneer wordt een rij gemaakt, en wanneer alleen opnieuw gevuld?",
 "bronnen": [
  {
   "naam": "Les 4 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/mobile-apps/lessen/Les%204%20-%20UI.md"
  }
 ],
 "theorie": [
  {
   "kop": "Twee methoden",
   "tekst": "onCreateViewHolder bouwt een lege rij. onBindViewHolder vult een rij."
  },
  {
   "kop": "Vereenvoudigd",
   "tekst": "Er passen hier maar twee rijen in beeld, en de echte RecyclerView houdt er enkele extra klaar."
  }
 ],
 "partijen": [
  {
   "naam": "RecyclerView",
   "icoon": "telefoon",
   "start": "leeg"
  },
  {
   "naam": "Adapter",
   "icoon": "database",
   "start": "klaar"
  }
 ],
 "rust": [
  "leeg",
  "klaar"
 ],
 "doelen": [
  "2 rij(en)"
 ],
 "scenarios": [
  {
   "naam": "Scherm vullen en scrollen",
   "doel": "Er worden geen nieuwe rijen meer gemaakt.",
   "stappen": [
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "getItemCount",
     "detail": "",
     "uitleg": "Eerst wil RecyclerView weten hoeveel items er zijn.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Adapter",
     "naar": "RecyclerView",
     "bericht": "1000",
     "detail": "",
     "uitleg": "De lijst telt duizend items.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onCreateViewHolder",
     "detail": "",
     "uitleg": "Er is nog geen rij, dus wordt er een gebouwd.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "RecyclerView": "1 rij(en)"
     }
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "positie 0",
     "uitleg": "De nieuwe rij krijgt de gegevens van dit item.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onCreateViewHolder",
     "detail": "",
     "uitleg": "Er is nog geen rij, dus wordt er een gebouwd.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "RecyclerView": "2 rij(en)"
     }
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "positie 1",
     "uitleg": "De nieuwe rij krijgt de gegevens van dit item.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "RecyclerView",
     "gebeurtenis": "gebruiker scrolt",
     "uitleg": "De bovenste rij schuift uit beeld en is vrij.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "oude rij, positie 2",
     "uitleg": "De vrije rij wordt hergebruikt: alleen vullen.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "RecyclerView",
     "gebeurtenis": "scrolt verder",
     "uitleg": "Weer komt er een rij vrij.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "oude rij, positie 3",
     "uitleg": "Ook bij duizend items blijft het bij een handvol rijen.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    }
   ]
  },
  {
   "naam": "Vergeten else",
   "doel": "Alleen favorieten horen groen te zijn; de code heeft geen else.",
   "stappen": [
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "getItemCount",
     "detail": "",
     "uitleg": "Eerst wil RecyclerView weten hoeveel items er zijn.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "Adapter",
     "naar": "RecyclerView",
     "bericht": "1000",
     "detail": "",
     "uitleg": "De lijst telt duizend items.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onCreateViewHolder",
     "detail": "",
     "uitleg": "Er is nog geen rij, dus wordt er een gebouwd.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "RecyclerView": "1 rij(en)"
     }
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "positie 0",
     "uitleg": "De nieuwe rij krijgt de gegevens van dit item.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onCreateViewHolder",
     "detail": "",
     "uitleg": "Er is nog geen rij, dus wordt er een gebouwd.",
     "hint": "Wie moet er nu iets weten, en van wie?",
     "toestand": {
      "RecyclerView": "2 rij(en)"
     }
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "positie 1",
     "uitleg": "De nieuwe rij krijgt de gegevens van dit item.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "Adapter",
     "gebeurtenis": "rij 0 wordt groen",
     "uitleg": "Item 0 is een favoriet.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "bij": "RecyclerView",
     "gebeurtenis": "gebruiker scrolt",
     "uitleg": "De bovenste rij schuift uit beeld en is vrij.",
     "hint": "Wie kan nu zelf iets doen?"
    },
    {
     "van": "RecyclerView",
     "naar": "Adapter",
     "bericht": "onBindViewHolder",
     "detail": "groene rij, positie 2",
     "uitleg": "Item 2 is geen favoriet, maar niemand zet de kleur terug.",
     "hint": "Wie moet er nu iets weten, en van wie?"
    },
    {
     "bij": "RecyclerView",
     "gebeurtenis": "toont item 2 groen",
     "uitleg": "Een hergebruikte rij houdt haar oude uiterlijk. Zet in onBindViewHolder altijd beide gevallen.",
     "hint": "Wie kan nu zelf iets doen?"
    }
   ]
  }
 ]
};
