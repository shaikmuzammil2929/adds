package `in`.reeladds.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Radio
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import `in`.reeladds.app.ui.theme.*

@Composable
fun LiveScreen(onBack: () -> Unit) {
    var isStreaming by remember { mutableStateOf(false) }
    var streamTitle by remember { mutableStateOf("Live Creator Session") }

    Column(
        modifier = Modifier.fillMaxSize().background(RAddsBg).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
            }
            Text("Go Live (Amazon IVS Ready)", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color.White)
        }

        OutlinedTextField(
            value = streamTitle,
            onValueChange = { streamTitle = it },
            label = { Text("Live Stream Title") },
            modifier = Modifier.fillMaxWidth(),
        )

        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = RAddsCard),
            modifier = Modifier.fillMaxWidth().height(220.dp),
        ) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(
                        Icons.Default.Radio,
                        contentDescription = null,
                        tint = if (isStreaming) Color(0xFFEF4444) else RAddsTextSecondary,
                        modifier = Modifier.size(48.dp),
                    )
                    Text(
                        if (isStreaming) "LIVE: $streamTitle" else "Configure Amazon IVS Ingest Endpoint in Backend",
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                    )
                }
            }
        }

        Button(
            onClick = { isStreaming = !isStreaming },
            colors = ButtonDefaults.buttonColors(containerColor = if (isStreaming) Color(0xFFDC2626) else RAddsPink),
            modifier = Modifier.fillMaxWidth().height(50.dp),
        ) {
            Text(if (isStreaming) "End Live Session" else "Start Live Stream", fontWeight = FontWeight.Bold)
        }
    }
}
