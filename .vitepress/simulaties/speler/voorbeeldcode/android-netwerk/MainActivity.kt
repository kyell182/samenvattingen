fun klikLaad() {
    lifecycleScope.launch {
        try {
            val apps = repository.haalApps()
            toon(apps)
        } catch (e: HttpException) {
            toonFout("Serverfout ${e.code()}")
        } catch (e: IOException) {
            toonFout("Geen verbinding")
        }
    }
}

fun toon(apps: List<App>) {
    lijst.text = apps.joinToString("\n") { it.naam }
}

fun toonFout(melding: String) {
    Toast.makeText(this, melding, Toast.LENGTH_SHORT).show()
}
