import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import Mapbox from '@rnmapbox/maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../src/theme/colors';

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN || '';
if (MAPBOX_TOKEN) {
  Mapbox.setAccessToken(MAPBOX_TOKEN);
}

const NEARBY_CATEGORIES = [
  { key: 'restaurant', label: 'Restaurants', icon: 'restaurant' },
  { key: 'cafe', label: 'Cafes', icon: 'cafe' },
  { key: 'shopping', label: 'Shopping', icon: 'bag-handle' },
  { key: 'hospital', label: 'Hospitals', icon: 'medkit' },
  { key: 'school', label: 'Schools', icon: 'school' },
  { key: 'park', label: 'Parks', icon: 'leaf' },
  { key: 'tourist attraction', label: 'Tourist', icon: 'camera' },
  { key: 'atm', label: 'ATMs', icon: 'card' },
] as const;

interface PlaceResult {
  id: string;
  name: string;
  address: string;
  coords: [number, number];
  distanceKm: number | null;
  category: string;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export default function MapScreen() {
  const cameraRef = useRef<Mapbox.Camera>(null);
  const [center, setCenter] = useState<[number, number]>([78.4867, 17.385]);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'checking' | 'granted' | 'denied' | 'disabled'>('checking');
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite' | 'terrain'>('street');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceResult | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(false);

  const requestAndLocate = async () => {
    setPermissionStatus('checking');
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setPermissionStatus('disabled');
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionStatus('denied');
        return;
      }
      setPermissionStatus('granted');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];
      setUserCoords(coords);
      setCenter(coords);
      cameraRef.current?.setCamera({ centerCoordinate: coords, zoomLevel: 14, animationDuration: 700 });
    } catch {
      setPermissionStatus('denied');
    }
  };

  useEffect(() => {
    requestAndLocate();
  }, []);

  const searchMapboxPlaces = async (query: string, categoryLabel = 'Place') => {
    if (!query.trim() || !MAPBOX_TOKEN) return;
    setLoadingPlaces(true);
    try {
      const proximity = userCoords ? `&proximity=${userCoords[0]},${userCoords[1]}` : `&proximity=${center[0]},${center[1]}`;
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
        query.trim()
      )}.json?access_token=${MAPBOX_TOKEN}&types=poi,address,place,locality&limit=10${proximity}`;
      const res = await fetch(url);
      const json = await res.json();
      const features = Array.isArray(json.features) ? json.features : [];
      const refCoords = userCoords || center;
      const mapped: PlaceResult[] = features.map((f: any) => ({
        id: f.id,
        name: f.text || f.place_name,
        address: f.place_name,
        coords: f.center as [number, number],
        distanceKm: haversineKm(refCoords[1], refCoords[0], f.center[1], f.center[0]),
        category: categoryLabel,
      }));
      setPlaces(mapped);
      if (mapped[0]) {
        setSelectedPlace(mapped[0]);
        cameraRef.current?.setCamera({ centerCoordinate: mapped[0].coords, zoomLevel: 14, animationDuration: 700 });
      }
    } catch {
      setPlaces([]);
    } finally {
      setLoadingPlaces(false);
    }
  };

  const openDirections = (place: PlaceResult) => {
    const [lng, lat] = place.coords;
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${lat},${lng}`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url);
  };

  const styleUrl =
    mapStyle === 'satellite'
      ? Mapbox.StyleURL.SatelliteStreet
      : mapStyle === 'terrain'
      ? Mapbox.StyleURL.Outdoors
      : Mapbox.StyleURL.Street;

  if (!MAPBOX_TOKEN) {
    return (
      <View style={styles.fallbackRoot}>
        <Ionicons name="map-outline" size={44} color={COLORS.pink} />
        <Text style={styles.fallbackTitle}>Mapbox Token Required</Text>
        <Text style={styles.fallbackSub}>
          Set EXPO_PUBLIC_MAPBOX_TOKEN in mobile/.env to enable the interactive Mapbox map.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Mapbox.MapView style={StyleSheet.absoluteFill} styleURL={styleUrl} compassEnabled rotateEnabled>
        <Mapbox.Camera ref={cameraRef} zoomLevel={13} centerCoordinate={center} />
        {permissionStatus === 'granted' && <Mapbox.UserLocation visible showsUserHeadingIndicator />}
        {places.map((p) => (
          <Mapbox.PointAnnotation key={p.id} id={p.id} coordinate={p.coords} onSelected={() => setSelectedPlace(p)}>
            <View style={styles.markerPin}>
              <Ionicons name="location" size={20} color="#fff" />
            </View>
          </Mapbox.PointAnnotation>
        ))}
      </Mapbox.MapView>

      {/* Top Search & Categories */}
      <View style={styles.topOverlay}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search places, addresses, restaurants..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => searchMapboxPlaces(searchQuery, 'Search')}
            returnKeyType="search"
          />
          {loadingPlaces && <ActivityIndicator size="small" color={COLORS.pink} />}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {NEARBY_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catChip, active && styles.catChipActive]}
                onPress={() => {
                  setSelectedCategory(cat.key);
                  searchMapboxPlaces(cat.key, cat.label);
                }}
              >
                <Ionicons name={cat.icon as any} size={14} color={COLORS.text} />
                <Text style={styles.catChipText}>{cat.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {permissionStatus === 'denied' && (
          <TouchableOpacity style={styles.permBanner} onPress={requestAndLocate}>
            <Text style={styles.permText}>
              Location permission denied. Tap to enable GPS for nearby discovery.
            </Text>
          </TouchableOpacity>
        )}
        {permissionStatus === 'disabled' && (
          <View style={styles.permBanner}>
            <Text style={styles.permText}>Device location services are disabled. Enable GPS in settings.</Text>
          </View>
        )}
      </View>

      {/* Right Controls: Style Switcher & Recenter */}
      <View style={styles.controlsCol}>
        <TouchableOpacity
          style={styles.ctrlBtn}
          onPress={() => setMapStyle((s) => (s === 'street' ? 'satellite' : s === 'satellite' ? 'terrain' : 'street'))}
        >
          <Ionicons name="layers-outline" size={20} color={COLORS.text} />
          <Text style={styles.ctrlLabel}>{mapStyle}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ctrlBtn} onPress={requestAndLocate}>
          <Ionicons name="locate" size={22} color={COLORS.pink} />
        </TouchableOpacity>
      </View>

      {/* Selected Place Card */}
      {selectedPlace && (
        <View style={styles.placeSheet}>
          <View style={{ flex: 1 }}>
            <Text style={styles.placeName}>{selectedPlace.name}</Text>
            <Text style={styles.placeAddr} numberOfLines={2}>
              {selectedPlace.address}
            </Text>
            {selectedPlace.distanceKm !== null && (
              <Text style={styles.placeDist}>{selectedPlace.distanceKm} km away</Text>
            )}
          </View>
          <TouchableOpacity style={styles.dirBtn} onPress={() => openDirections(selectedPlace)}>
            <Ionicons name="navigate" size={16} color={COLORS.text} />
            <Text style={styles.dirText}>Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ padding: 6 }} onPress={() => setSelectedPlace(null)}>
            <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  fallbackRoot: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  fallbackTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800', marginTop: 12 },
  fallbackSub: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 6 },
  topOverlay: { position: 'absolute', top: 44, left: 12, right: 12, gap: 8 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(14,7,36,0.92)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14 },
  catScroll: { gap: 8, paddingVertical: 2 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(14,7,36,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  catChipActive: { backgroundColor: COLORS.purple, borderColor: COLORS.pink },
  catChipText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  permBanner: {
    backgroundColor: 'rgba(127,29,29,0.92)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  permText: { color: '#FECACA', fontSize: 12, fontWeight: '600' },
  controlsCol: { position: 'absolute', right: 12, bottom: 130, gap: 10, alignItems: 'center' },
  ctrlBtn: {
    backgroundColor: 'rgba(14,7,36,0.92)',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
  },
  ctrlLabel: { color: COLORS.textSecondary, fontSize: 9, fontWeight: '700', textTransform: 'uppercase', marginTop: 2 },
  markerPin: {
    backgroundColor: COLORS.pink,
    padding: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#fff',
  },
  placeSheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 20,
    backgroundColor: 'rgba(14,7,36,0.96)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  placeName: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  placeAddr: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  placeDist: { color: COLORS.gold, fontSize: 12, fontWeight: '700', marginTop: 4 },
  dirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  dirText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
});
