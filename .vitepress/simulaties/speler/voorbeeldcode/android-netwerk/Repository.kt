suspend fun haalApps(): List<App> {
    val apps = api.alle()
    return apps.sortedBy { it.naam }
}
