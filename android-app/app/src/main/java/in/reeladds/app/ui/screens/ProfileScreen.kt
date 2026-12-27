package `in`.reeladds.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import `in`.reeladds.app.data.model.UserDto
import `in`.reeladds.app.ui.theme.*

@Composable
fun ProfileScreen(
    user: UserDto,
    onLogout: () -> Unit,
) {
    var privateAccount by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().background(RAddsBg).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        AsyncImage(
            model = user.avatarUrl ?: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300",
            contentDescription = user.displayName,
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(92.dp).clip(CircleShape).background(RAddsCard),
        )
        Text(user.displayName, fontSize = 20.sp, fontWeight = FontWeight.Black, color = Color.White)
        Text("@${user.username} • ${user.role}", fontSize = 13.sp, color = RAddsPink)
        if (!user.bio.isNullOrBlank()) {
            Text(user.bio, fontSize = 12.sp, color = RAddsTextSecondary)
        }

        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = RAddsSurface),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("${user.followersCount}", fontWeight = FontWeight.Black, color = Color.White)
                    Text("Followers", fontSize = 11.sp, color = RAddsTextSecondary)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("${user.followingCount}", fontWeight = FontWeight.Black, color = Color.White)
                    Text("Following", fontSize = 11.sp, color = RAddsTextSecondary)
                }
            }
        }

        Card(
            shape = RoundedCornerShape(18.dp),
            colors = CardDefaults.cardColors(containerColor = RAddsSurface),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Private Account", color = Color.White, fontWeight = FontWeight.SemiBold)
                Switch(checked = privateAccount, onCheckedChange = { privateAccount = it })
            }
        }

        Spacer(Modifier.weight(1f))
        Button(
            onClick = onLogout,
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
            modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
            Text("Logout", fontWeight = FontWeight.Bold)
        }
    }
}
