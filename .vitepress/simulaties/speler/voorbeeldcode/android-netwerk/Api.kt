interface Api {
    @GET("apps.json")
    suspend fun alle(): List<App>
}
