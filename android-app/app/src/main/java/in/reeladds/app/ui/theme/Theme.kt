package `in`.reeladds.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val RAddsBg = Color(0xFF07051A)
val RAddsSurface = Color(0xFF120926)
val RAddsCard = Color(0xFF1A103D)
val RAddsPurple = Color(0xFF7C3AED)
val RAddsPink = Color(0xFFEC4899)
val RAddsAmber = Color(0xFFFBBF24)
val RAddsTextSecondary = Color(0xFFB8B3CE)

private val DarkPalette = darkColorScheme(
    primary = RAddsPurple,
    secondary = RAddsPink,
    tertiary = RAddsAmber,
    background = RAddsBg,
    surface = RAddsSurface,
    surfaceVariant = RAddsCard,
    onPrimary = Color.White,
    onBackground = Color.White,
    onSurface = Color.White,
)

private val LightPalette = lightColorScheme(
    primary = RAddsPurple,
    secondary = RAddsPink,
    tertiary = RAddsAmber,
    background = Color(0xFFF7F5FF),
    surface = Color.White,
    surfaceVariant = Color(0xFFEDE9FE),
    onPrimary = Color.White,
    onBackground = Color(0xFF11092B),
    onSurface = Color(0xFF11092B),
)

@Composable
fun RAddsTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content,
    )
}
