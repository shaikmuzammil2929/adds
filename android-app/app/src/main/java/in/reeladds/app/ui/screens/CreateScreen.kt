package `in`.reeladds.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import `in`.reeladds.app.data.network.ApiClient
import `in`.reeladds.app.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

@Composable
fun CreateScreen(onCreated: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var title by remember { mutableStateOf("") }
    var caption by remember { mutableStateOf("") }
    var hashtags by remember { mutableStateOf("#radds #trending") }
    var category by remember { mutableStateOf("Entertainment") }
    var locationName by remember { mutableStateOf("Hyderabad, India") }
    var pickedUri by remember { mutableStateOf<Uri?>(null) }
    var uploading by remember { mutableStateOf(false) }
    var statusMsg by remember { mutableStateOf("") }

    val categories = listOf("Entertainment", "Dance", "Music", "Comedy", "Food", "Technology", "Fashion", "Local Business")
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        pickedUri = uri
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(RAddsBg)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Create & Upload Reel", fontSize = 22.sp, fontWeight = FontWeight.Black, color = Color.White)
        Text("Uploads directly to AWS S3 and syncs with the R ADDS Reels feed", fontSize = 12.sp, color = RAddsTextSecondary)

        OutlinedButton(onClick = { picker.launch("video/*") }, modifier = Modifier.fillMaxWidth()) {
            Text(if (pickedUri != null) "Video Selected ✓" else "Select Video from Gallery")
        }

        OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Reel Title") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = caption, onValueChange = { caption = it }, label = { Text("Caption") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = hashtags, onValueChange = { hashtags = it }, label = { Text("Hashtags") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = locationName, onValueChange = { locationName = it }, label = { Text("Location Tag") }, modifier = Modifier.fillMaxWidth())

        Text("Category: $category", fontSize = 12.sp, color = RAddsAmber)
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            categories.take(4).forEach { c ->
                FilterChip(selected = category == c, onClick = { category = c }, label = { Text(c, fontSize = 10.sp) })
            }
        }

        if (statusMsg.isNotEmpty()) {
            Text(statusMsg, color = RAddsAmber, fontSize = 12.sp)
        }

        Button(
            onClick = {
                scope.launch {
                    uploading = true
                    statusMsg = "Requesting secure S3 upload URL..."
                    try {
                        val init = ApiClient.api.uploadInit(
                            mapOf("filename" to "reel_${System.currentTimeMillis()}.mp4", "contentType" to "video/mp4", "durationSec" to 15)
                        )
                        val uri = pickedUri
                        if (uri != null && init.mode == "S3_PRESIGNED") {
                            statusMsg = "Uploading to AWS S3..."
                            withContext(Dispatchers.IO) {
                                val bytes = context.contentResolver.openInputStream(uri)?.readBytes() ?: ByteArray(0)
                                val req = Request.Builder()
                                    .url(init.uploadUrl)
                                    .put(bytes.toRequestBody("video/mp4".toMediaTypeOrNull()))
                                    .build()
                                OkHttpClient().newCall(req).execute().use { resp ->
                                    if (!resp.isSuccessful) throw RuntimeException("S3 upload failed (${resp.code})")
                                }
                            }
                        }
                        ApiClient.api.createVideo(
                            mapOf(
                                "title" to title.ifBlank { "New R ADDS Reel" },
                                "caption" to caption,
                                "category" to category,
                                "mediaType" to "REEL",
                                "playbackUrl" to init.playbackUrl,
                                "hashtags" to hashtags,
                                "locationName" to locationName,
                                "durationSec" to 15,
                            )
                        )
                        statusMsg = "Reel published and synced!"
                        onCreated()
                    } catch (e: Exception) {
                        statusMsg = e.message ?: "Upload failed"
                    } finally {
                        uploading = false
                    }
                }
            },
            enabled = !uploading,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = RAddsPink),
        ) {
            if (uploading) CircularProgressIndicator(color = Color.White, modifier = Modifier.size(20.dp))
            else Text("Publish Reel", fontWeight = FontWeight.Bold)
        }
    }
}
