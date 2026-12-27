package `in`.reeladds.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Directions
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.mapbox.geojson.Point
import com.mapbox.maps.CameraOptions
import com.mapbox.maps.MapView
import com.mapbox.maps.Style
import com.mapbox.maps.plugin.animation.flyTo
import `in`.reeladds.app.BuildConfig
import `in`.reeladds.app.data.model.MapSpot
import `in`.reeladds.app.ui.theme.*

private val DISCOVERY_SPOTS = listOf(
    MapSpot("1", "Spice Bazaar & Tiffins", "Food", "Hyderabad", "Popular street food & tiffins", 17.3850, 78.4867, "4.8"),
    MapSpot("2", "Velocity Motors", "Shop", "Hyderabad", "Two-wheeler & accessory showroom", 17.4400, 78.3489, "4.7"),
    MapSpot("3", "QuickFix Home Services", "Service", "Hyderabad", "Appliance repair & home care", 17.4126, 78.4400, "4.9"),
    MapSpot("4", "AudioHub Electronics", "Shop", "Mumbai", "Headphones, gadgets & creator gear", 19.0760, 72.8777, "4.6"),
    MapSpot("5", "Studio Pixel Creative", "Service", "Bangalore", "Video editing & creative studio", 12.9716, 77.5946, "4.8"),
    MapSpot("6", "India Gate Creator Spot", "Trending Place", "New Delhi", "Popular outdoor filming landmark", 28.6129, 77.2295, "4.9"),
)

@Composable
fun MapScreen() {
    val context = LocalContext.current
    var searchQuery by remember { mutableStateOf("") }
    var selectedCat by remember { mutableStateOf("All") }
    var satelliteMode by remember { mutableStateOf(false) }
    var selectedSpot by remember { mutableStateOf<MapSpot?>(null) }
    var mapViewRef by remember { mutableStateOf<MapView?>(null) }

    val categories = listOf("All", "Shop", "Service", "Food", "Trending Place")
    val filteredSpots = DISCOVERY_SPOTS.filter { spot ->
        (selectedCat == "All" || spot.category == selectedCat) &&
            (searchQuery.isBlank() || spot.name.contains(searchQuery, ignoreCase = true) || spot.city.contains(searchQuery, ignoreCase = true))
    }

    Column(modifier = Modifier.fillMaxSize().background(RAddsBg)) {
        // Search & Style Toggle
        Row(
            modifier = Modifier.fillMaxWidth().padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                placeholder = { Text("Search shops, services, places...", fontSize = 12.sp) },
                modifier = Modifier.weight(1f),
                singleLine = true,
            )
            IconButton(
                onClick = {
                    satelliteMode = !satelliteMode
                    mapViewRef?.mapboxMap?.loadStyle(
                        if (satelliteMode) Style.SATELLITE_STREETS else Style.STANDARD
                    )
                },
                modifier = Modifier.background(RAddsCard, RoundedCornerShape(12.dp)),
            ) {
                Icon(Icons.Default.Layers, contentDescription = "Satellite View", tint = if (satelliteMode) RAddsAmber else Color.White)
            }
        }

        LazyRow(
            modifier = Modifier.padding(horizontal = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(categories) { cat ->
                FilterChip(
                    selected = selectedCat == cat,
                    onClick = { selectedCat = cat },
                    label = { Text(cat, fontSize = 12.sp) },
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        // Official Mapbox Maps SDK View
        if (BuildConfig.MAPBOX_ACCESS_TOKEN.isBlank()) {
            Card(
                modifier = Modifier.fillMaxWidth().padding(12.dp),
                colors = CardDefaults.cardColors(containerColor = RAddsCard),
            ) {
                Text(
                    "Set MAPBOX_ACCESS_TOKEN in android-app/local.properties to render the live Mapbox map.",
                    modifier = Modifier.padding(16.dp),
                    color = RAddsAmber,
                    fontSize = 12.sp,
                )
            }
        } else {
            AndroidView(
                factory = { ctx ->
                    MapView(ctx).apply {
                        mapboxMap.loadStyle(Style.STANDARD)
                        mapboxMap.setCamera(
                            CameraOptions.Builder()
                                .center(Point.fromLngLat(78.4867, 17.3850))
                                .zoom(10.5)
                                .build()
                        )
                        mapViewRef = this
                    }
                },
                modifier = Modifier.fillMaxWidth().height(260.dp),
            )
        }

        // Nearby Locations List
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            items(filteredSpots) { spot ->
                Card(
                    modifier = Modifier.fillMaxWidth().clickable {
                        selectedSpot = spot
                        mapViewRef?.mapboxMap?.flyTo(
                            CameraOptions.Builder()
                                .center(Point.fromLngLat(spot.lng, spot.lat))
                                .zoom(13.5)
                                .build()
                        )
                    },
                    colors = CardDefaults.cardColors(containerColor = RAddsSurface),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(spot.name, fontWeight = FontWeight.Bold, color = Color.White)
                            Text("${spot.city} • ${spot.category} • ★ ${spot.rating}", fontSize = 12.sp, color = RAddsTextSecondary)
                            Text(spot.description, fontSize = 11.sp, color = RAddsPink)
                        }
                        IconButton(onClick = {
                            val uri = Uri.parse("geo:${spot.lat},${spot.lng}?q=${spot.lat},${spot.lng}(${Uri.encode(spot.name)})")
                            context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                        }) {
                            Icon(Icons.Default.Directions, contentDescription = "Navigate", tint = RAddsAmber)
                        }
                    }
                }
            }
        }
    }

    selectedSpot?.let { spot ->
        AlertDialog(
            onDismissRequest = { selectedSpot = null },
            title = { Text(spot.name, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${spot.category} • ${spot.city}")
                    Text(spot.description)
                    Text("Rating: ★ ${spot.rating}", color = RAddsAmber)
                }
            },
            confirmButton = {
                Button(onClick = {
                    val uri = Uri.parse("geo:${spot.lat},${spot.lng}?q=${Uri.encode(spot.name)}")
                    context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                    selectedSpot = null
                }) { Text("Directions") }
            },
            dismissButton = {
                TextButton(onClick = { selectedSpot = null }) { Text("Close") }
            },
        )
    }
}
