package `in`.reeladds.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import `in`.reeladds.app.data.model.UserDto
import `in`.reeladds.app.data.model.VideoItem
import `in`.reeladds.app.data.network.ApiClient
import `in`.reeladds.app.ui.screens.*
import `in`.reeladds.app.ui.theme.RAddsPink
import `in`.reeladds.app.ui.theme.RAddsSurface
import `in`.reeladds.app.ui.theme.RAddsTheme
import kotlinx.coroutines.launch

enum class AppTab(val label: String) {
    HOME("Home"),
    REELS("Reels"),
    MAP("Map"),
    CREATE("Create"),
    PROFILE("Profile"),
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            RAddsTheme {
                RAddsRootApp()
            }
        }
    }
}

@Composable
fun RAddsRootApp() {
    val scope = rememberCoroutineScope()
    var currentUser by remember { mutableStateOf<UserDto?>(null) }
    var activeTab by remember { mutableStateOf(AppTab.HOME) }
    var showLive by remember { mutableStateOf(false) }
    var videos by remember { mutableStateOf<List<VideoItem>>(emptyList()) }

    fun loadFeed() {
        scope.launch {
            videos = runCatching { ApiClient.api.getReelsFeed(tab = "for_you", limit = 25).items }
                .getOrDefault(emptyList())
        }
    }

    LaunchedEffect(currentUser) {
        if (currentUser != null) loadFeed()
    }

    if (currentUser == null) {
        AuthScreen { user, _ ->
            currentUser = user
        }
        return
    }

    if (showLive) {
        LiveScreen(onBack = { showLive = false })
        return
    }

    Scaffold(
        bottomBar = {
            NavigationBar(containerColor = RAddsSurface) {
                val items = listOf(
                    Triple(AppTab.HOME, Icons.Default.Home, "Home"),
                    Triple(AppTab.REELS, Icons.Default.PlayCircle, "Reels"),
                    Triple(AppTab.MAP, Icons.Default.Map, "Map"),
                    Triple(AppTab.CREATE, Icons.Default.AddCircle, "Create"),
                    Triple(AppTab.PROFILE, Icons.Default.Person, "Profile"),
                )
                items.forEach { (tab, icon, label) ->
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = { Icon(icon, contentDescription = label) },
                        label = { Text(label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = RAddsPink,
                            selectedTextColor = RAddsPink,
                            unselectedIconColor = Color.White.copy(alpha = 0.65f),
                            unselectedTextColor = Color.White.copy(alpha = 0.65f),
                        ),
                    )
                }
            }
        },
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
            when (activeTab) {
                AppTab.HOME -> HomeScreen(
                    videos = videos,
                    onOpenReels = { activeTab = AppTab.REELS },
                    onOpenMap = { activeTab = AppTab.MAP },
                    onOpenLive = { showLive = true },
                )
                AppTab.REELS -> ReelsScreen(
                    videos = videos,
                    onVideosChanged = { videos = it },
                    onRefreshFeed = { loadFeed() },
                )
                AppTab.MAP -> MapScreen()
                AppTab.CREATE -> CreateScreen(onCreated = {
                    loadFeed()
                    activeTab = AppTab.REELS
                })
                AppTab.PROFILE -> ProfileScreen(
                    user = currentUser!!,
                    onLogout = {
                        ApiClient.accessToken = null
                        currentUser = null
                    },
                )
            }
        }
    }
}
