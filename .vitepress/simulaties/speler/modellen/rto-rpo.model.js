const MODEL = {
 "type": "rekenen",
 "titel": "RTO en RPO uitrekenen",
 "intro": "Vooruit kijken voor herstel, terug voor dataverlies.",
 "bronnen": [
  {
   "naam": "Les 4 in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/enterprise-networking/lessen/Les%204%20-%20High%20availability%20en%20secure%20management.md"
  }
 ],
 "theorie": [
  {
   "kop": "RTO",
   "tekst": "Hoe lang herstel mag duren."
  },
  {
   "kop": "RPO",
   "tekst": "Hoeveel gegevens je mag verliezen."
  }
 ],
 "scenarios": [
  {
   "naam": "Orderverwerking",
   "doel": "Wordt RTO en RPO gehaald voor orderverwerking?",
   "gegevens": [
    "storing om 14.00",
    "RTO: 60 minuten",
    "RPO: 15 minuten",
    "laatste back-up: 13.50",
    "weer online: 14.45"
   ],
   "stappen": [
    {
     "titel": "Uiterste hersteltijd",
     "regel": "14.00 + 60 min = 15.00",
     "fouten": [
      "14.00 - 60 min = 13.00",
      "14.00 + 15 min = 14.15"
     ],
     "uitleg": "RTO kijkt vooruit vanaf de storing.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oudste aanvaardbare herstelpunt",
     "regel": "14.00 - 15 min = 13.45",
     "fouten": [
      "14.00 + 15 min = 14.15",
      "14.00 - 60 min = 13.00"
     ],
     "uitleg": "RPO kijkt terug.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Verloren gegevens",
     "regel": "14.00 - 13.50 = 10 min",
     "fouten": [
      "14.45 - 14.00 = 45 min",
      "14.45 - 13.50 = 55 min"
     ],
     "uitleg": "Alles na de laatste back-up is weg.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oordeel",
     "regel": "RTO gehaald, RPO gehaald",
     "fouten": [
      "RTO gehaald, RPO niet gehaald",
      "RTO niet gehaald, RPO gehaald"
     ],
     "uitleg": "Herstel duurde 45 minuten (grens 60); verlies 10 minuten (grens 15).",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "Netwerkbeheer",
   "doel": "Wordt RTO en RPO gehaald voor netwerkbeheer?",
   "gegevens": [
    "storing om 09.00",
    "RTO: 30 minuten",
    "RPO: 60 minuten",
    "laatste back-up: 08.30",
    "weer online: 09.45"
   ],
   "stappen": [
    {
     "titel": "Uiterste hersteltijd",
     "regel": "09.00 + 30 min = 09.30",
     "fouten": [
      "09.00 - 30 min = 08.30",
      "09.00 + 60 min = 10.00"
     ],
     "uitleg": "RTO kijkt vooruit vanaf de storing.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oudste aanvaardbare herstelpunt",
     "regel": "09.00 - 60 min = 08.00",
     "fouten": [
      "09.00 + 60 min = 10.00",
      "09.00 - 30 min = 08.30"
     ],
     "uitleg": "RPO kijkt terug.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Verloren gegevens",
     "regel": "09.00 - 08.30 = 30 min",
     "fouten": [
      "09.45 - 09.00 = 45 min",
      "09.45 - 08.30 = 75 min"
     ],
     "uitleg": "Alles na de laatste back-up is weg.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oordeel",
     "regel": "RTO niet gehaald, RPO gehaald",
     "fouten": [
      "RTO gehaald, RPO gehaald",
      "RTO gehaald, RPO niet gehaald"
     ],
     "uitleg": "Herstel duurde 45 minuten (grens 30); verlies 30 minuten (grens 60).",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  },
  {
   "naam": "De webwinkel",
   "doel": "Wordt RTO en RPO gehaald voor de webwinkel?",
   "gegevens": [
    "storing om 16.00",
    "RTO: 60 minuten",
    "RPO: 15 minuten",
    "laatste back-up: 15.00",
    "weer online: 16.45"
   ],
   "stappen": [
    {
     "titel": "Uiterste hersteltijd",
     "regel": "16.00 + 60 min = 17.00",
     "fouten": [
      "16.00 - 60 min = 15.00",
      "16.00 + 15 min = 16.15"
     ],
     "uitleg": "RTO kijkt vooruit vanaf de storing.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oudste aanvaardbare herstelpunt",
     "regel": "16.00 - 15 min = 15.45",
     "fouten": [
      "16.00 + 15 min = 16.15",
      "16.00 - 60 min = 15.00"
     ],
     "uitleg": "RPO kijkt terug.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Verloren gegevens",
     "regel": "16.00 - 15.00 = 60 min",
     "fouten": [
      "16.45 - 16.00 = 45 min",
      "16.45 - 15.00 = 105 min"
     ],
     "uitleg": "Alles na de laatste back-up is weg.",
     "hint": "Lees de gegevens en de theorie nog eens."
    },
    {
     "titel": "Oordeel",
     "regel": "RTO gehaald, RPO niet gehaald",
     "fouten": [
      "RTO gehaald, RPO gehaald",
      "RTO niet gehaald, RPO gehaald"
     ],
     "uitleg": "Herstel duurde 45 minuten (grens 60); verlies 60 minuten (grens 15).",
     "hint": "Lees de gegevens en de theorie nog eens."
    }
   ]
  }
 ]
};
