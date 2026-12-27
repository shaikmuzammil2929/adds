# R ADDS Implementation Audit

- **Repository**: `https://github.com/shaikmuzammil2929/adds` (`main`, backup branch `backup/pre-kit-integration`)
- **Live Deployment**: `https://adds-pxua.vercel.app/` (static export built via `scripts/build-vercel.mjs` -> `dist/`)
- **Detected Stack**:
  - `web-app/`: Next.js 15.1.0 (static export), React 19, Tailwind CSS, Mapbox GL JS v3, `hls.js`
  - `admin-panel/`: Next.js 15.1.0 (static export at `/admin`), React 19, Tailwind CSS
  - `business-portal/`: Next.js 15.1.0 (static export at `/business`)
  - `mobile/`: Expo ~52.0.0, React Native 0.76.5, `@shopify/flash-list`, `@rnmapbox/maps@10.1.39`, `expo-av`, `expo-location`
  - `backend/`: Node.js + Express + Prisma v5.22.0 + Vitest + `@aws-sdk/client-s3` + `@aws-sdk/s3-presigner` + `@aws-sdk/s3-presigned-post` + `meilisearch`

## Root Causes Identified & Fixed
1. **Reels Playback & Audio**: Multiple `<video>` elements + unstable `IntersectionObserver` dependency (`onWatchSignal`) caused playback resets and muted-only stalls. Replaced with a single active `<ActivePlayer>` (`r.id === active`) supporting HLS (`hls.js` + native HLS) and MP4 fallback, direct user-gesture unmute, buffering/error/retry states, and accurate playback `watchMs` measurement.
2. **Mapbox Dark Empty Box**: Defaulted `MapboxExplorer` to `streets-v12` with `OSM_RASTER_STYLE` (`tile.openstreetmap.org`) and Nominatim fallback on error/missing token.
3. **Admin-to-Website Media Sync**: Added `/api/v1/media/public`, `/api/upload`, `/api/v1/media/upload-intent`, `/api/v1/media/complete`, and direct S3 file upload across Admin Media Library, Reels, and Photos/Stories.
