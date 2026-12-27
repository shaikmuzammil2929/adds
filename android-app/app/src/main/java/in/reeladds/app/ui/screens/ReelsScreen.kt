package `in`.reeladds.app.ui.screens

import android.view.ViewGroup
import androidx.annotation.OptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Comment
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import `in`.reeladds.app.data.model.CommentItem
import `in`.reeladds.app.data.model.VideoItem
import `in`.reeladds.app.data.network.ApiClient
import `in`.reeladds.app.ui.theme.*
import kotlinx.coroutines.launch

@kotlin.OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReelsScreen(
    videos: List<VideoItem>,
    onVideosChanged: (List<VideoItem>) -> Unit,
    onRefreshFeed: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    var muted by remember { mutableStateOf(false) }
    var commentVideoId by remember { mutableStateOf<String?>(null) }
    var comments by remember { mutableStateOf<List<CommentItem>>(emptyList()) }
    var newComment by remember { mutableStateOf("") }

    if (videos.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize().background(RAddsBg), contentAlignment = Alignment.Center) {
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("No approved reels yet", color = RAddsTextSecondary)
                Button(onClick = onRefreshFeed) { Text("Refresh Feed") }
            }
        }
        return
    }

    val pagerState = rememberPagerState(pageCount = { videos.size })

    Box(modifier = Modifier.fillMaxSize().background(Color.Black)) {
        VerticalPager(state = pagerState, modifier = Modifier.fillMaxSize()) { page ->
            val video = videos[page]
            val isActive = pagerState.currentPage == page

            ReelVideoPage(
                video = video,
                isActive = isActive,
                muted = muted,
                onToggleMute = { muted = !muted },
                onLike = {
                    scope.launch {
                        runCatching { ApiClient.api.toggleLike(video.id) }
                        onVideosChanged(
                            videos.map {
                                if (it.id == video.id) it.copy(
                                    isLiked = !it.isLiked,
                                    likesCount = if (it.isLiked) it.likesCount - 1 else it.likesCount + 1,
                                ) else it
                            }
                        )
                    }
                },
                onSave = {
                    scope.launch {
                        runCatching { ApiClient.api.toggleSave(video.id) }
                        onVideosChanged(videos.map { if (it.id == video.id) it.copy(isSaved = !it.isSaved) else it })
                    }
                },
                onOpenComments = {
                    commentVideoId = video.id
                    scope.launch {
                        comments = runCatching { ApiClient.api.getComments(video.id).items }.getOrDefault(emptyList())
                    }
                },
                onNotInterested = {
                    scope.launch {
                        runCatching { ApiClient.api.sendSignal(video.id, mapOf("isNotInterested" to true)) }
                        onVideosChanged(videos.filterNot { it.id == video.id })
                    }
                },
            )
        }

        // Top Bar
        Row(
            modifier = Modifier.fillMaxWidth().padding(16.dp).align(Alignment.TopCenter),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("R ADDS Reels", fontWeight = FontWeight.Black, fontSize = 18.sp, color = Color.White)
            IconButton(onClick = { muted = !muted }) {
                Icon(
                    if (muted) Icons.AutoMirrored.Filled.VolumeOff else Icons.AutoMirrored.Filled.VolumeUp,
                    contentDescription = "Mute",
                    tint = Color.White,
                )
            }
        }
    }

    if (commentVideoId != null) {
        ModalBottomSheet(onDismissRequest = { commentVideoId = null }, containerColor = RAddsSurface) {
            Column(modifier = Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Comments", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color.White)
                LazyColumn(modifier = Modifier.heightIn(max = 260.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(comments) { c ->
                        Text("@${c.user?.username ?: "user"}: ${c.text}", color = Color.White, fontSize = 13.sp)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = newComment,
                        onValueChange = { newComment = it },
                        placeholder = { Text("Add a comment...") },
                        modifier = Modifier.weight(1f),
                        singleLine = true,
                    )
                    Button(onClick = {
                        val txt = newComment.trim()
                        val vidId = commentVideoId ?: return@Button
                        if (txt.isEmpty()) return@Button
                        newComment = ""
                        scope.launch {
                            runCatching {
                                val posted = ApiClient.api.postComment(vidId, mapOf("text" to txt))
                                comments = listOf(posted) + comments
                            }
                        }
                    }) { Text("Post") }
                }
            }
        }
    }
}

@OptIn(UnstableApi::class)
@Composable
private fun ReelVideoPage(
    video: VideoItem,
    isActive: Boolean,
    muted: Boolean,
    onToggleMute: () -> Unit,
    onLike: () -> Unit,
    onSave: () -> Unit,
    onOpenComments: () -> Unit,
    onNotInterested: () -> Unit,
) {
    val context = LocalContext.current
    val player = remember(video.id) {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(video.playbackUrl))
            repeatMode = Player.REPEAT_MODE_ONE
            prepare()
        }
    }

    LaunchedEffect(isActive, muted) {
        player.volume = if (muted) 0f else 1f
        player.playWhenReady = isActive
    }

    DisposableEffect(video.id) {
        onDispose { player.release() }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    this.player = player
                    useController = false
                    resizeMode = AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT,
                    )
                }
            },
            modifier = Modifier.fillMaxSize(),
        )

        // Right Action Rail
        Column(
            modifier = Modifier.align(Alignment.BottomEnd).padding(end = 14.dp, bottom = 36.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            IconButton(onClick = onLike) {
                Icon(
                    Icons.Default.Favorite,
                    contentDescription = "Like",
                    tint = if (video.isLiked) RAddsPink else Color.White,
                    modifier = Modifier.size(30.dp),
                )
            }
            Text("${video.likesCount}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)

            IconButton(onClick = onOpenComments) {
                Icon(Icons.AutoMirrored.Filled.Comment, contentDescription = "Comments", tint = Color.White, modifier = Modifier.size(28.dp))
            }
            Text("${video.commentsCount}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)

            IconButton(onClick = onSave) {
                Icon(
                    Icons.Default.Bookmark,
                    contentDescription = "Save",
                    tint = if (video.isSaved) RAddsAmber else Color.White,
                    modifier = Modifier.size(28.dp),
                )
            }
            IconButton(onClick = onNotInterested) {
                Icon(Icons.Default.ThumbDown, contentDescription = "Not Interested", tint = Color.White.copy(alpha = 0.85f))
            }
        }

        // Bottom Creator Info
        Column(
            modifier = Modifier.align(Alignment.BottomStart).padding(start = 16.dp, end = 80.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                AsyncImage(
                    model = video.creator?.avatarUrl ?: video.thumbnailUrl,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.size(34.dp).clip(CircleShape).background(RAddsCard),
                )
                Text("@${video.creator?.username ?: "creator"}", color = Color.White, fontWeight = FontWeight.Bold)
            }
            Text(video.caption.ifBlank { video.title }, color = Color.White, fontSize = 14.sp)
            if (video.hashtags.isNotBlank()) {
                Text(video.hashtags, color = RAddsPink, fontSize = 12.sp)
            }
            Text("♪ ${video.soundTitle}", color = RAddsAmber, fontSize = 11.sp)
        }
    }
}
