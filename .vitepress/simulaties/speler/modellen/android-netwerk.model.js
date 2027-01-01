const MODEL = {
 "type": "codeflow",
 "titel": "Netwerk in Android: van knop tot scherm",
 "intro": "Volg welke functie welke oproept, en waar de fouten uitkomen.",
 "theorie": [
  {
   "kop": "Suspenderen",
   "tekst": "Een suspend-functie wacht zonder de main thread te blokkeren. Daarna gaat de code verder op de regel waar ze stond."
  },
  {
   "kop": "Vereenvoudigd",
   "tekst": "Dit is voorbeeldcode bij de les: de functies staan los van hun klassen. Retrofit maakt zelf de code achter de interface."
  }
 ],
 "banen": [
  {
   "id": "scherm",
   "naam": "Scherm",
   "kleur": "blauw"
  },
  {
   "id": "data",
   "naam": "Repository",
   "kleur": "groen"
  },
  {
   "id": "net",
   "naam": "Netwerk",
   "kleur": "oranje"
  }
 ],
 "functies": {
  "klik": {
   "naam": "klikLaad",
   "bestand": "MainActivity.kt",
   "zoek": "fun klikLaad",
   "baan": "scherm",
   "van": 1,
   "code": "fun klikLaad() {\n    lifecycleScope.launch {\n        try {\n            val apps = repository.haalApps()\n            toon(apps)\n        } catch (e: HttpException) {\n            toonFout(\"Serverfout ${e.code()}\")\n        } catch (e: IOException) {\n            toonFout(\"Geen verbinding\")\n        }\n    }\n}"
  },
  "haal": {
   "naam": "haalApps",
   "bestand": "Repository.kt",
   "zoek": "fun haalApps",
   "baan": "data",
   "van": 1,
   "code": "suspend fun haalApps(): List<App> {\n    val apps = api.alle()\n    return apps.sortedBy { it.naam }\n}"
  },
  "api": {
   "naam": "Api.alle",
   "bestand": "Api.kt",
   "zoek": "interface Api",
   "baan": "net",
   "van": 1,
   "code": "interface Api {\n    @GET(\"apps.json\")\n    suspend fun alle(): List<App>\n}"
  },
  "toon": {
   "naam": "toon",
   "bestand": "MainActivity.kt",
   "zoek": "fun toon(",
   "baan": "scherm",
   "van": 14,
   "code": "fun toon(apps: List<App>) {\n    lijst.text = apps.joinToString(\"\\n\") { it.naam }\n}"
  },
  "fout": {
   "naam": "toonFout",
   "bestand": "MainActivity.kt",
   "zoek": "fun toonFout",
   "baan": "scherm",
   "van": 18,
   "code": "fun toonFout(melding: String) {\n    Toast.makeText(this, melding, Toast.LENGTH_SHORT).show()\n}"
  }
 },
 "scenarios": [
  {
   "naam": "Lijst laden lukt",
   "doel": "De server antwoordt met 200.",
   "stappen": [
    {
     "naar": "klik",
     "uitleg": "De klik start een coroutine die bij het scherm hoort.",
     "regel": "repository.haalApps()",
     "gegeven": true
    },
    {
     "naar": "haal",
     "uitleg": "De repository vraagt de gegevens aan de API.",
     "regel": "api.alle()"
    },
    {
     "naar": "api",
     "uitleg": "Retrofit doet de GET op de achtergrond; de coroutine wacht.",
     "regel": "@GET",
     "bericht": "GET",
     "mee": "apps.json"
    },
    {
     "naar": "haal",
     "uitleg": "Met het antwoord gaat de repository verder en sorteert ze.",
     "regel": "sortedBy",
     "bericht": "200",
     "mee": "List<App>"
    },
    {
     "naar": "toon",
     "uitleg": "Terug op de main thread mag de tekst op het scherm.",
     "regel": "lijst.text",
     "mee": "apps"
    }
   ]
  },
  {
   "naam": "Bestand niet gevonden",
   "doel": "De server antwoordt met 404.",
   "stappen": [
    {
     "naar": "klik",
     "uitleg": "De klik start de coroutine.",
     "regel": "repository.haalApps()",
     "gegeven": true
    },
    {
     "naar": "haal",
     "uitleg": "De repository vraagt de gegevens aan de API.",
     "regel": "api.alle()"
    },
    {
     "naar": "api",
     "uitleg": "De GET vertrekt.",
     "regel": "@GET",
     "bericht": "GET",
     "mee": "apps.json"
    },
    {
     "naar": "fout",
     "uitleg": "Bij een suspend-functie geeft Retrofit een 404 als HttpException. Die vliegt door de repository tot in de catch.",
     "regel": "Toast.makeText",
     "bericht": "404",
     "mee": "Serverfout 404"
    }
   ]
  },
  {
   "naam": "Geen verbinding",
   "doel": "De gsm is offline.",
   "stappen": [
    {
     "naar": "klik",
     "uitleg": "De klik start de coroutine.",
     "regel": "repository.haalApps()",
     "gegeven": true
    },
    {
     "naar": "haal",
     "uitleg": "De repository vraagt de gegevens aan de API.",
     "regel": "api.alle()"
    },
    {
     "naar": "api",
     "uitleg": "Het verzoek kan niet vertrekken.",
     "regel": "@GET"
    },
    {
     "naar": "fout",
     "uitleg": "Er is geen antwoord, dus een IOException en de tweede catch.",
     "regel": "Toast.makeText",
     "mee": "Geen verbinding"
    }
   ]
  }
 ]
};
