package `in`.reeladds.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import `in`.reeladds.app.data.model.UserDto
import `in`.reeladds.app.data.network.ApiClient
import `in`.reeladds.app.ui.theme.*
import kotlinx.coroutines.launch

@Composable
fun AuthScreen(onAuthenticated: (UserDto, String) -> Unit) {
    val scope = rememberCoroutineScope()
    var isSignUp by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var displayName by remember { mutableStateOf("") }
    var otpInput by remember { mutableStateOf("") }
    var otpSent by remember { mutableStateOf(false) }
    var emailVerified by remember { mutableStateOf(false) }
    var selectedRole by remember { mutableStateOf("Content Creator") }
    var statusMsg by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }

    val roles = listOf(
        "Individual User",
        "Content Creator",
        "Influencer",
        "Shop Owner / Retailer",
        "Local Service Provider",
        "Brand / Startup",
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(RAddsBg, Color(0xFF160B3F), RAddsBg)))
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text("R ADDS", fontSize = 32.sp, fontWeight = FontWeight.Black, color = Color.White)
        Text("Create • Share • Go Live & Grow", fontSize = 13.sp, color = RAddsTextSecondary)
        Spacer(Modifier.height(24.dp))

        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = RAddsSurface),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { isSignUp = false },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = if (!isSignUp) RAddsPink else RAddsCard),
                    ) { Text("Login") }
                    Button(
                        onClick = { isSignUp = true },
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = if (isSignUp) RAddsPink else RAddsCard),
                    ) { Text("Sign Up") }
                }

                if (isSignUp) {
                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("Full Name") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it; otpSent = false; emailVerified = false },
                        label = { Text("Email Address") },
                        modifier = Modifier.weight(1f),
                        singleLine = true,
                    )
                    if (isSignUp && !emailVerified) {
                        Button(onClick = {
                            scope.launch {
                                try {
                                    ApiClient.api.sendEmailOtp(mapOf("email" to email.trim()))
                                    otpSent = true
                                    statusMsg = "6-digit verification code sent to $email"
                                } catch (e: Exception) {
                                    statusMsg = e.message ?: "Could not send OTP"
                                }
                            }
                        }) { Text("Verify") }
                    }
                }

                if (isSignUp && otpSent && !emailVerified) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = otpInput,
                            onValueChange = { otpInput = it },
                            label = { Text("6-digit Email OTP") },
                            modifier = Modifier.weight(1f),
                            singleLine = true,
                        )
                        Button(onClick = {
                            scope.launch {
                                try {
                                    ApiClient.api.verifyEmailOtp(mapOf("email" to email.trim(), "code" to otpInput.trim()))
                                    emailVerified = true
                                    statusMsg = "Email verified!"
                                } catch (e: Exception) {
                                    statusMsg = e.message ?: "Invalid OTP"
                                }
                            }
                        }) { Text("Confirm") }
                    }
                }

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                )

                if (isSignUp) {
                    Text("Account Type: $selectedRole", fontSize = 12.sp, color = RAddsAmber)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        roles.take(3).forEach { r ->
                            FilterChip(
                                selected = selectedRole == r,
                                onClick = { selectedRole = r },
                                label = { Text(r.substringBefore(" "), fontSize = 10.sp) },
                            )
                        }
                    }
                } else {
                    TextButton(
                        onClick = {
                            scope.launch {
                                if (!email.contains("@")) {
                                    statusMsg = "Enter your email first to send reset link"
                                    return@launch
                                }
                                try {
                                    ApiClient.api.forgotPassword(mapOf("email" to email.trim()))
                                    statusMsg = "Password reset link sent to $email"
                                } catch (e: Exception) {
                                    statusMsg = e.message ?: "Could not send reset email"
                                }
                            }
                        },
                        modifier = Modifier.align(Alignment.End),
                    ) { Text("Forgot Password?", color = RAddsPink, fontSize = 12.sp) }
                }

                if (statusMsg.isNotEmpty()) {
                    Text(statusMsg, color = RAddsAmber, fontSize = 12.sp)
                }

                Button(
                    onClick = {
                        scope.launch {
                            loading = true
                            statusMsg = ""
                            try {
                                val res = if (isSignUp) {
                                    val uname = email.substringBefore("@").replace(Regex("[^a-zA-Z0-9_]"), "").ifBlank { "radds_user" }
                                    ApiClient.api.register(
                                        mapOf(
                                            "username" to uname,
                                            "displayName" to displayName.ifBlank { uname },
                                            "email" to email.trim(),
                                            "password" to password,
                                            "primaryAccountType" to selectedRole,
                                            "emailVerified" to emailVerified,
                                        )
                                    )
                                } else {
                                    ApiClient.api.login(mapOf("identifier" to email.trim(), "password" to password))
                                }
                                ApiClient.accessToken = res.accessToken
                                onAuthenticated(res.user, res.accessToken)
                            } catch (e: Exception) {
                                statusMsg = e.message ?: "Authentication failed"
                            } finally {
                                loading = false
                            }
                        }
                    },
                    enabled = !loading,
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = RAddsPurple),
                ) {
                    if (loading) CircularProgressIndicator(color = Color.White, modifier = Modifier.size(20.dp))
                    else Text(if (isSignUp) "Create Account" else "Sign In", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
