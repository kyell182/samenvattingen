const MODEL = {
 "type": "codeflow",
 "titel": "Webserver op het F7-bord: van vinkje tot led",
 "intro": "Volg welke functie welke oproept, in de browser en op het bord.",
 "theorie": [
  {
   "kop": "Twee richtingen",
   "tekst": "netCGI_ProcessData brengt het formulier naar het bord. netCGI_Script brengt de toestand van het bord naar de pagina."
  },
  {
   "kop": "Vereenvoudigd",
   "tekst": "Dit is voorbeeldcode bij de les, niet het volledige Keil-project. Er is een led, en de pinnen dienen als voorbeeld."
  }
 ],
 "banen": [
  {
   "id": "browser",
   "naam": "Browser",
   "kleur": "blauw"
  },
  {
   "id": "server",
   "naam": "HTTP-server",
   "kleur": "groen"
  },
  {
   "id": "hardware",
   "naam": "Hardware",
   "kleur": "oranje"
  }
 ],
 "functies": {
  "klik": {
   "naam": "klikLed",
   "bestand": "script.js",
   "zoek": "function klikLed",
   "baan": "browser",
   "van": 1,
   "code": "function klikLed() {\n  document.forms.form1.submit();\n}"
  },
  "verwerk": {
   "naam": "netCGI_ProcessData",
   "bestand": "HTTP_Server_CGI.c",
   "zoek": "void netCGI_ProcessData",
   "baan": "server",
   "van": 1,
   "code": "void netCGI_ProcessData(uint8_t code, const char *data, uint32_t len) {\n  char var[40];\n  if (code != 0) {\n    return;                       // geen formulierdata\n  }\n  P2 = 0;                         // alle leds uit, een leeg vakje komt niet mee\n  do {\n    data = netCGI_GetEnvVar(data, var, sizeof(var));\n    if (strcmp(var, \"led0=on\") == 0) {\n      P2 |= 0x01;\n    }\n  } while (data);\n  LED_SetOut(P2);\n}"
  },
  "led": {
   "naam": "LED_SetOut",
   "bestand": "bord.c",
   "zoek": "void LED_SetOut",
   "baan": "hardware",
   "van": 1,
   "code": "void LED_SetOut(uint32_t waarde) {\n  HAL_GPIO_WritePin(GPIOI, GPIO_PIN_1, (waarde & 0x01) ? GPIO_PIN_SET : GPIO_PIN_RESET);\n}"
  },
  "vraag": {
   "naam": "vraagKnop",
   "bestand": "script.js",
   "zoek": "function vraagKnop",
   "baan": "browser",
   "van": 5,
   "code": "function vraagKnop() {\n  fetch('button.cgi')\n    .then((antwoord) => antwoord.text())\n    .then((res) => toonKnop(res));\n}"
  },
  "script": {
   "naam": "netCGI_Script",
   "bestand": "HTTP_Server_CGI.c",
   "zoek": "uint32_t netCGI_Script",
   "baan": "server",
   "van": 16,
   "code": "uint32_t netCGI_Script(const char *env, char *buf, uint32_t buflen, uint32_t *pcgi) {\n  uint32_t len = 0;\n  switch (env[0]) {\n    case 'z':                     // de letter na 'c' in button.cgi\n      len = (uint32_t)sprintf(buf, &env[1], get_button() ? \"checked\" : \"\");\n      break;\n  }\n  return len;\n}"
  },
  "knop": {
   "naam": "get_button",
   "bestand": "bord.c",
   "zoek": "uint32_t get_button",
   "baan": "hardware",
   "van": 5,
   "code": "uint32_t get_button(void) {\n  return HAL_GPIO_ReadPin(GPIOI, GPIO_PIN_11) == GPIO_PIN_SET;\n}"
  },
  "toon": {
   "naam": "toonKnop",
   "bestand": "script.js",
   "zoek": "function toonKnop",
   "baan": "browser",
   "van": 11,
   "code": "function toonKnop(res) {\n  const vakje = document.getElementById('checkboxButton');\n  if (res == 'checked') vakje.setAttribute('checked', '');\n  else vakje.removeAttribute('checked');\n}"
  }
 },
 "scenarios": [
  {
   "naam": "Led aanzetten",
   "doel": "Het vakje led0 wordt aangevinkt.",
   "stappen": [
    {
     "naar": "klik",
     "uitleg": "Je vinkt led0 aan; de pagina verstuurt het formulier.",
     "regel": "form1.submit",
     "gegeven": true
    },
    {
     "naar": "verwerk",
     "uitleg": "De server geeft de formulierdata aan jouw C-code. Bij led0=on wordt bit 0 gezet.",
     "regel": "P2 |= 0x01",
     "bericht": "POST",
     "mee": "led0=on"
    },
    {
     "naar": "led",
     "uitleg": "Pas na de lus gaat de waarde naar de pinnen.",
     "regel": "HAL_GPIO_WritePin",
     "mee": "P2 = 0x01"
    }
   ]
  },
  {
   "naam": "Vinkje uitzetten",
   "doel": "Een leeg vakje wordt niet meegestuurd.",
   "stappen": [
    {
     "naar": "klik",
     "uitleg": "Je haalt het vinkje weg; de pagina verstuurt het formulier.",
     "regel": "form1.submit",
     "gegeven": true
    },
    {
     "naar": "verwerk",
     "uitleg": "led0 zit niet in de data. Omdat P2 eerst 0 is gemaakt, blijft bit 0 uit.",
     "regel": "P2 = 0;",
     "bericht": "POST",
     "mee": "zonder led0"
    },
    {
     "naar": "led",
     "uitleg": "Met 0 gaat de led uit.",
     "regel": "HAL_GPIO_WritePin",
     "mee": "P2 = 0x00"
    }
   ]
  },
  {
   "naam": "Blauwe knop uitlezen",
   "doel": "De pagina vraagt om de 3 s de toestand op.",
   "stappen": [
    {
     "naar": "vraag",
     "uitleg": "Een timer in de browser vraagt button.cgi op, zonder de pagina te herladen.",
     "regel": "fetch('button.cgi')",
     "gegeven": true
    },
    {
     "naar": "script",
     "uitleg": "De regel c z in button.cgi komt uit bij case z.",
     "regel": "case 'z'",
     "bericht": "button.cgi",
     "mee": "z"
    },
    {
     "naar": "knop",
     "uitleg": "De server leest de pin van de knop.",
     "regel": "HAL_GPIO_ReadPin"
    },
    {
     "naar": "toon",
     "uitleg": "Het antwoord is checked of leeg; het script past alleen het vakje aan.",
     "regel": "res == 'checked'",
     "bericht": "checked",
     "mee": "res"
    }
   ]
  }
 ]
};
