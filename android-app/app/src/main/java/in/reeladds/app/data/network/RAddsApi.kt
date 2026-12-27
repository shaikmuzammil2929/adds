package `in`.reeladds.app.data.network

import `in`.reeladds.app.BuildConfig
import `in`.reeladds.app.data.model.*
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*

interface RAddsApi {
    @POST("auth/login")
    suspend fun login(@Body body: Map<String, String>): AuthResponse

    @POST("auth/register")
    suspend fun register(@Body body: Map<String, Any>): AuthResponse

    @POST("auth/send-email-otp")
    suspend fun sendEmailOtp(@Body body: Map<String, String>): Map<String, Any>

    @POST("auth/verify-email-otp")
    suspend fun verifyEmailOtp(@Body body: Map<String, String>): Map<String, Any>

    @POST("auth/forgot-password")
    suspend fun forgotPassword(@Body body: Map<String, String>): Map<String, Any>

    @GET("feed")
    suspend fun getReelsFeed(
        @Query("tab") tab: String = "for_you",
        @Query("limit") limit: Int = 20,
        @Query("cursor") cursor: String? = null,
    ): FeedResponse

    @POST("videos/{id}/like")
    suspend fun toggleLike(@Path("id") id: String): Map<String, Any>

    @POST("videos/{id}/save")
    suspend fun toggleSave(@Path("id") id: String): Map<String, Any>

    @GET("videos/{id}/comments")
    suspend fun getComments(@Path("id") id: String): CommentsResponse

    @POST("videos/{id}/comments")
    suspend fun postComment(@Path("id") id: String, @Body body: Map<String, String>): CommentItem

    @POST("videos/{id}/signal")
    suspend fun sendSignal(@Path("id") id: String, @Body body: Map<String, Any>): Map<String, Any>

    @POST("videos/{id}/report")
    suspend fun reportVideo(@Path("id") id: String, @Body body: Map<String, String>): Map<String, Any>

    @POST("users/{id}/follow")
    suspend fun toggleFollow(@Path("id") id: String): Map<String, Any>

    @POST("videos/upload-init")
    suspend fun uploadInit(@Body body: Map<String, Any>): UploadInitResponse

    @POST("videos")
    suspend fun createVideo(@Body body: Map<String, Any>): VideoItem

    @GET("admin/live-sessions")
    suspend fun getLiveSessions(): Map<String, List<LiveSessionItem>>
}

object ApiClient {
    @Volatile
    var accessToken: String? = null

    private val client = OkHttpClient.Builder()
        .addInterceptor { chain ->
            val reqBuilder = chain.request().newBuilder()
            accessToken?.let { reqBuilder.addHeader("Authorization", "Bearer $it") }
            chain.proceed(reqBuilder.build())
        }
        .build()

    val api: RAddsApi by lazy {
        Retrofit.Builder()
            .baseUrl(BuildConfig.API_BASE_URL)
            .client(client)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(RAddsApi::class.java)
    }
}
