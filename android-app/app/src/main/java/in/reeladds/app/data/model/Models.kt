package `in`.reeladds.app.data.model

data class UserDto(
    val id: String,
    val username: String,
    val displayName: String,
    val email: String? = null,
    val avatarUrl: String? = null,
    val bio: String? = null,
    val role: String = "USER",
    val isVerified: Boolean = false,
    val emailVerified: Boolean = false,
    val followersCount: Int = 0,
    val followingCount: Int = 0,
)

data class AuthResponse(
    val user: UserDto,
    val accessToken: String,
    val refreshToken: String? = null,
)

data class CreatorDto(
    val id: String,
    val username: String,
    val displayName: String,
    val avatarUrl: String? = null,
    val isVerified: Boolean = false,
)

data class VideoItem(
    val id: String,
    val title: String,
    val caption: String = "",
    val category: String = "Entertainment",
    val mediaType: String = "REEL",
    val playbackUrl: String,
    val thumbnailUrl: String? = null,
    val durationSec: Int = 15,
    val hashtags: String = "",
    val soundTitle: String = "Original Sound - R ADDS",
    val locationName: String? = null,
    val rawViews: Int = 0,
    val verifiedViews: Int = 0,
    val likesCount: Int = 0,
    val commentsCount: Int = 0,
    val sharesCount: Int = 0,
    val isLiked: Boolean = false,
    val isSaved: Boolean = false,
    val creator: CreatorDto? = null,
)

data class FeedResponse(
    val items: List<VideoItem> = emptyList(),
    val nextCursor: String? = null,
    val algorithmEnabled: Boolean = true,
)

data class CommentItem(
    val id: String,
    val text: String,
    val createdAt: String? = null,
    val user: CreatorDto? = null,
)

data class CommentsResponse(
    val items: List<CommentItem> = emptyList(),
)

data class UploadInitResponse(
    val mode: String,
    val storageProvider: String,
    val storageKey: String,
    val uploadUrl: String,
    val playbackUrl: String,
)

data class MapSpot(
    val id: String,
    val name: String,
    val category: String, // Shop, Service, Food, Entertainment, Trending Place
    val city: String,
    val description: String,
    val lat: Double,
    val lng: Double,
    val rating: String = "4.8",
)

data class LiveSessionItem(
    val id: String,
    val title: String,
    val status: String,
    val viewerCount: Int,
)
