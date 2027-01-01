const MODEL = {
 "type": "berichten",
 "titel": "LoRaWAN join: wie heeft welke sleutel?",
 "intro": "Volg de join en kijk welke sleutels waar staan.",
 "bronnen": [
  {
   "naam": "De les in de cursus",
   "url": "https://github.com/kyell182/samenvattingen/blob/main/3de-jaar/iot-systems/lessen/Les%203%20-%20LoRaWAN.md"
  }
 ],
 "theorie": [
  {
   "kop": "Voor de join",
   "tekst": "Toestel en serverkant kennen allebei de AppKey. Sessiesleutels bestaan nog niet."
  }
 ],
 "partijen": [
  {
   "naam": "End device",
   "icoon": "chip",
   "start": "AppKey"
  },
  {
   "naam": "Netwerkserver",
   "icoon": "server",
   "start": "AppKey"
  },
  {
   "naam": "Applicatieserver",
   "icoon": "database",
   "start": "geen"
  }
 ],
 "rust": [
  "AppKey",
  "geen"
 ],
 "doelen": [
  "NwkSKey",
  "AppSKey",
  "sessiesleutels"
 ],
 "scenarios": [
  {
   "naam": "Join lukt",
   "doel": "Het toestel en de server kennen dezelfde AppKey.",
   "stappen": [
    {
     "van": "End device",
     "naar": "Netwerkserver",
     "bericht": "Join-request",
     "detail": "AppEUI + DevEUI",
     "uitleg": "Het toestel stuurt AppEUI en DevEUI. De AppKey gaat niet mee.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "bij": "Netwerkserver",
     "gebeurtenis": "maakt sessiesleutels",
     "toestand": {
      "Netwerkserver": "Nwk + AppSKey"
     },
     "uitleg": "De netwerkserver maakt NwkSKey en AppSKey aan.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "van": "Netwerkserver",
     "naar": "End device",
     "bericht": "Join-accept",
     "detail": "zonder sleutels",
     "uitleg": "Het toestel krijgt het antwoord, zonder sleutels erin.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "van": "Netwerkserver",
     "naar": "Applicatieserver",
     "bericht": "AppSKey",
     "detail": "",
     "toestand": {
      "Netwerkserver": "NwkSKey",
      "Applicatieserver": "AppSKey"
     },
     "uitleg": "De netwerkserver houdt de NwkSKey en geeft de AppSKey door.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "bij": "End device",
     "gebeurtenis": "berekent sleutels",
     "toestand": {
      "End device": "sessiesleutels"
     },
     "uitleg": "Het toestel berekent dezelfde sessiesleutels. Nu kan het data versturen.",
     "hint": "Denk aan wie welke sleutel al heeft."
    }
   ]
  },
  {
   "naam": "Join-accept gaat verloren",
   "doel": "Het antwoord komt niet aan.",
   "stappen": [
    {
     "van": "End device",
     "naar": "Netwerkserver",
     "bericht": "Join-request",
     "detail": "AppEUI + DevEUI",
     "uitleg": "Het toestel stuurt AppEUI en DevEUI. De AppKey gaat niet mee.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "bij": "Netwerkserver",
     "gebeurtenis": "maakt sessiesleutels",
     "toestand": {
      "Netwerkserver": "Nwk + AppSKey"
     },
     "uitleg": "De netwerkserver maakt NwkSKey en AppSKey aan.",
     "hint": "Denk aan wie welke sleutel al heeft."
    },
    {
     "van": "Netwerkserver",
     "naar": "End device",
     "bericht": "Join-accept",
     "detail": "zonder sleutels",
     "uitleg": "Het antwoord gaat verloren. Het toestel heeft nog geen sessiesleutels en moet opnieuw een join-request sturen.",
     "hint": "Denk aan wie welke sleutel al heeft.",
     "verloren": true
    },
    {
     "van": "End device",
     "naar": "Netwerkserver",
     "bericht": "Join-request",
     "detail": "AppEUI + DevEUI",
     "uitleg": "Het toestel probeert de join opnieuw.",
     "hint": "Denk aan wie welke sleutel al heeft."
    }
   ]
  }
 ]
};
