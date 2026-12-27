# R ADDS – Native Android App (Kotlin + Jetpack Compose + Material 3)

## Overview
- **Package**: `in.reeladds.app` (Android 10+ / `minSdk = 29`, `targetSdk = 35`)
- **UI**: Jetpack Compose + Material 3 (`HOME`, `REELS`, `MAP`, `CREATE`, `PROFILE` bottom navigation)
- **Video**: Media3 ExoPlayer vertical 9:16 Reels pager connected to `/api/v1/feed`, `/api/v1/videos/:id/like`, `/api/v1/videos/:id/comments`, `/api/v1/videos/:id/signal`
- **Maps**: Official **Mapbox Maps SDK for Android v11** (`Style.STANDARD` + `Style.SATELLITE_STREETS`) for Local Shops, Services, Food & Trending Places (**no real estate**)
- **Cloud Sync**: Shares the exact same `backend/` REST API and AWS S3 media storage (`reeladds` / `ap-south-2`) as the website & Admin Panel

---

## Configuration (`local.properties`)
1. Copy `local.properties.example` to `android-app/local.properties` (never commit `local.properties`):
   ```properties
   sdk.dir=C:\\Users\\<USER>\\AppData\\Local\\Android\\Sdk
   MAPBOX_ACCESS_TOKEN=your_mapbox_pk_token_here
   API_BASE_URL=https://your-hosted-backend-domain.com/api/v1/
   ```
   *(For Android Emulator testing against your local `backend/` on port `4000`, use `API_BASE_URL=http://10.0.2.2:4000/api/v1/`.)*

2. **Optional AWS Cognito / CloudFront / IVS**:
   - **Amazon S3 & CloudFront**: Already supported via `/api/v1/videos/upload-init` (`AWS_S3_BUCKET`, `AWS_REGION`, `CLOUDFRONT_DOMAIN` in `backend/.env`).
   - **Amazon Cognito / IVS**: Configure Cognito User Pool or IVS ingest endpoint in your backend environment when provisioning production AWS resources.

---

## Build APK & Release App Bundle (AAB)
Open `android-app/` in **Android Studio**, or run from terminal with Android Studio's JDK 17:
```powershell
# Debug APK
.\gradlew.bat assembleDebug

# Release AAB (requires keystore signing config in app/build.gradle.kts)
.\gradlew.bat bundleRelease
```
