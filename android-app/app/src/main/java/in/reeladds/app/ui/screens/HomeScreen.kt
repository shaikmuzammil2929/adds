package `in`.reeladds.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import `in`.reeladds.app.data.model.VideoItem
import `in`.reeladds.app.ui.theme.*

@Composable
fun HomeScreen(
    videos: List<VideoItem>,
    onOpenReels: () -> Unit,
    onOpenMap: () -> Unit,
    onOpenLive: () -> Unit,
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(RAddsBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Text("R ADDS", fontSize = 22.sp, fontWeight = FontWeight.Black, color = Color.White)
                    Text("Create • Share • Go Live & Grow", fontSize = 11.sp, color = RAddsPink)
                }
                Button(
                    onClick = onOpenLive,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE11D48)),
                    shape = RoundedCornerShape(50),
                ) {
                    Icon(Icons.Default.Radio, contentDescription = "Go Live", modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Go Live", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Live Activity Banner
        item {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = RAddsCard),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Default.Bolt, contentDescription = null, tint = RAddsPink)
                        Text("Live Activity", fontWeight = FontWeight.Bold, color = Color.White)
                    }
                    Text("${videos.sumOf { it.rawViews }} views", color = Color(0xFF34D399), fontWeight = FontWeight.ExtraBold)
                }
            }
        }

        // Quick Actions (Reels & Mapbox Discovery)
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Card(
                    modifier = Modifier.weight(1f).clickable { onOpenReels() },
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = RAddsPurple),
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null, tint = Color.White)
                        Text("Watch Reels", fontWeight = FontWeight.Black, color = Color.White)
                        Text("Personalized For You", fontSize = 11.sp, color = Color.White.copy(alpha = 0.85f))
                    }
                }
                Card(
                    modifier = Modifier.weight(1f).clickable { onOpenMap() },
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1B4B)),
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Default.Map, contentDescription = null, tint = RAddsAmber)
                        Text("Nearby Map", fontWeight = FontWeight.Black, color = Color.White)
                        Text("Shops, Food & Spots", fontSize = 11.sp, color = RAddsTextSecondary)
                    }
                }
            }
        }

        // Creators Row
        item {
            Text("Featured Creators", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Color.White)
            Spacer(Modifier.height(8.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                items(videos.distinctBy { it.creator?.username ?: it.id }) { v ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        AsyncImage(
                            model = v.creator?.avatarUrl ?: v.thumbnailUrl,
                            contentDescription = v.creator?.username,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.size(62.dp).clip(CircleShape).background(RAddsCard),
                        )
                        Spacer(Modifier.height(4.dp))
                        Text("@${v.creator?.username ?: "creator"}", fontSize = 11.sp, color = RAddsTextSecondary)
                    }
                }
            }
        }

        // Latest Approved Videos
        item {
            Text("Trending Reels", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Color.White)
        }
        items(videos) { v ->
            Card(
                modifier = Modifier.fillMaxWidth().clickable { onOpenReels() },
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = RAddsSurface),
            ) {
                Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    AsyncImage(
                        model = v.thumbnailUrl,
                        contentDescription = v.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.size(width = 86.dp, height = 112.dp).clip(RoundedCornerShape(12.dp)).background(RAddsCard),
                    )
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(v.category.uppercase(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = RAddsPink)
                        Text(v.title, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Color.White)
                        Text(v.caption, fontSize = 12.sp, color = RAddsTextSecondary, maxLines = 2)
                        Text("♥ ${v.likesCount} • ${v.rawViews} views", fontSize = 11.sp, color = RAddsAmber)
                    }
                }
            }
        }
    }
}
