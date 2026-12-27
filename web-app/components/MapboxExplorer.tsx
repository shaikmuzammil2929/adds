"use client";

import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Navigation, Search, Store } from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN } from "../app/types";

export function getMapboxToken(): string {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("radds_mapbox_token");
    if (saved && saved.trim()) return saved.trim();
  }
  return process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
}

export interface MapSpot {
  id: string;
  name: string;
  type: "SHOP" | "SERVICE" | "PLACE";
  city: string;
  category: string;
  lat: number;
  lng: number;
  rating: string;
  whatsapp?: string;
}

export const DEFAULT_MAP_SPOTS: MapSpot[] = [
  { id: "m1", name: "Spice Bazaar & Tiffins", type: "SHOP", city: "Hyderabad, India", category: "Food & Local Shop", lat: 17.385, lng: 78.4867, rating: "4.8", whatsapp: "919000000003" },
  { id: "m2", name: "Velocity Motors Showroom", type: "SHOP", city: "Hyderabad, India", category: "Bike & Auto", lat: 17.44, lng: 78.3489, rating: "4.7", whatsapp: "919000000005" },
  { id: "m3", name: "QuickFix Home Services", type: "SERVICE", city: "Hyderabad, India", category: "Plumbing & AC", lat: 17.4126, lng: 78.44, rating: "4.9", whatsapp: "919000000004" },
  { id: "m4", name: "AudioHub Electronics", type: "SHOP", city: "Mumbai, India", category: "Electronics", lat: 19.076, lng: 72.8777, rating: "4.6", whatsapp: "919000000003" },
  { id: "m5", name: "Studio Pixel Creative", type: "SERVICE", city: "Bangalore, India", category: "AI & Design", lat: 12.9716, lng: 77.5946, rating: "4.8", whatsapp: "919000000004" },
  { id: "m6", name: "Taj Mahal Heritage Zone", type: "PLACE", city: "Agra, India", category: "Trending Place", lat: 27.1751, lng: 78.0421, rating: "4.9" },
  { id: "m7", name: "India Gate Creator Spot", type: "PLACE", city: "New Delhi, India", category: "Trending Place", lat: 28.6129, lng: 77.2295, rating: "4.8" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export function MapboxExplorer({
  spots = DEFAULT_MAP_SPOTS,
  compact = false,
  onSelectSpot,
}: {
  spots?: MapSpot[];
  compact?: boolean;
  onSelectSpot?: (spot: MapSpot) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "SHOP" | "SERVICE" | "PLACE">("ALL");
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedId, setSelectedId] = useState<string>(spots[0]?.id || "");
  const [locMsg, setLocMsg] = useState("");
  const [tokenMissing, setTokenMissing] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [mapStyle, setMapStyle] = useState<"streets-v12" | "satellite-streets-v12" | "dark-v11">("streets-v12");

  const visibleSpots = spots.filter((s) => {
    if (filterType !== "ALL" && s.type !== filterType) return false;
    if (
      query.trim() &&
      !s.name.toLowerCase().includes(query.toLowerCase()) &&
      !s.city.toLowerCase().includes(query.toLowerCase()) &&
      !s.category.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

const OSM_RASTER_STYLE: mapboxgl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm-tiles", type: "raster", source: "osm", minzoom: 0, maxzoom: 19 }],
};

  const initMap = (token: string) => {
    if (!containerRef.current || mapRef.current) return;
    setTokenMissing(false);
    let fellBackToOsm = false;
    mapboxgl.accessToken = token || "pk.placeholder";
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: token ? `mapbox://styles/mapbox/${mapStyle}` : OSM_RASTER_STYLE,
      center: [78.4867, 17.385],
      zoom: compact ? 11.5 : 12.5,
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", () => map.resize());
    map.on("error", () => {
      if (!fellBackToOsm) {
        fellBackToOsm = true;
        map.setStyle(OSM_RASTER_STYLE);
      }
    });
    setTimeout(() => map.resize(), 350);
    mapRef.current = map;
  };

  useEffect(() => {
    initMap(getMapboxToken());

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [compact]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    visibleSpots.forEach((spot) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = `w-7 h-7 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-black text-white ${
        spot.type === "SHOP" ? "bg-pink-500" : spot.type === "SERVICE" ? "bg-emerald-500" : "bg-amber-500"
      }`;
      el.textContent = spot.type === "SHOP" ? "S" : spot.type === "SERVICE" ? "W" : "P";
      el.onclick = () => {
        setSelectedId(spot.id);
        map.flyTo({ center: [spot.lng, spot.lat], zoom: 12, essential: true });
        onSelectSpot?.(spot);
      };

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([spot.lng, spot.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 18 }).setHTML(
            `<div style="color:#111;font-size:12px;"><strong>${spot.name}</strong><br/>${spot.city} • ★ ${spot.rating}</div>`
          )
        )
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [visibleSpots, onSelectSpot]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocMsg("Geolocation is not supported on this device.");
      return;
    }
    setLocMsg("Finding your GPS location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLoc({ lat, lng });
        setLocMsg("Centered on your live GPS location.");
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 12, essential: true });
      },
      () => {
        setLocMsg("Location permission denied — showing Hyderabad & Pan-India spots.");
      }
    );
  };

  const focusSpot = (spot: MapSpot) => {
    setSelectedId(spot.id);
    mapRef.current?.flyTo({ center: [spot.lng, spot.lat], zoom: 12, essential: true });
    onSelectSpot?.(spot);
  };

  const searchMapboxPlace = async () => {
    const qText = query.trim();
    if (!qText) return;
    const token = getMapboxToken();
    try {
      if (token) {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(qText)}.json?autocomplete=true&limit=1&access_token=${encodeURIComponent(token)}`
        );
        const data = await res.json();
        const feat = data?.features?.[0];
        if (feat?.center?.length === 2) {
          const [lng, lat] = feat.center;
          setLocMsg(`Map centered on: ${feat.place_name}`);
          mapRef.current?.flyTo({ center: [lng, lat], zoom: 13, essential: true });
          return;
        }
      }
      const osmRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(qText)}`
      );
      const osmData = await osmRes.json();
      if (Array.isArray(osmData) && osmData[0]) {
        const lat = Number(osmData[0].lat);
        const lng = Number(osmData[0].lon);
        setLocMsg(`Map centered on: ${osmData[0].display_name}`);
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 13, essential: true });
      }
    } catch {
      // Keep local spot filtering
    }
  };

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[180px] bg-white/5 border border-purple-400/30 rounded-full px-3.5 h-10">
          <Search className="w-4 h-4 text-purple-300 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchMapboxPlace()}
            placeholder="Search any city, shop, service or place..."
            className="w-full bg-transparent text-xs text-white placeholder:text-purple-300/60 outline-none"
          />
          {query.trim() && (
            <button type="button" onClick={searchMapboxPlace} className="text-[11px] font-bold text-amber-300 shrink-0">
              Go
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={locateMe}
          className={`px-3.5 h-10 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 ${GRADIENT_BTN}`}
        >
          <Navigation className="w-3.5 h-3.5" /> Near Me
        </button>
      </div>

      {/* Style Switcher + Filter Pills */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: "ALL", label: "All Pins" },
              { id: "SHOP", label: "Shops" },
              { id: "SERVICE", label: "Services" },
              { id: "PLACE", label: "Places" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                filterType === f.id ? GRADIENT_BTN : GLASS_CARD
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 shrink-0">
          {(
            [
              { id: "dark-v11" as const, label: "Dark" },
              { id: "streets-v12" as const, label: "Streets" },
              { id: "satellite-streets-v12" as const, label: "Satellite" },
            ]
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setMapStyle(st.id);
                mapRef.current?.setStyle(`mapbox://styles/mapbox/${st.id}`);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                mapStyle === st.id ? "bg-amber-400 text-black" : "bg-white/10 text-purple-200"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {locMsg && <div className="text-[11px] text-amber-300">{locMsg}</div>}

      {tokenMissing && (
        <div className={`${GLASS_CARD} rounded-2xl p-3 space-y-2 text-xs border-amber-400/40`}>
          <div className="font-bold text-amber-300">Mapbox Token Required</div>
          <p className="text-[11px] text-purple-200/80">
            Set <code className="text-white">NEXT_PUBLIC_MAPBOX_TOKEN</code> in Vercel Environment Variables, or paste your public <code className="text-white">pk.*</code> token below:
          </p>
          <div className="flex gap-2">
            <input
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="pk.eyJ1..."
              className="flex-1 h-9 px-3 rounded-xl bg-white/5 border border-white/15 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!tokenInput.trim()) return;
                localStorage.setItem("radds_mapbox_token", tokenInput.trim());
                initMap(tokenInput.trim());
              }}
              className={`px-4 h-9 rounded-xl font-bold ${GRADIENT_BTN}`}
            >
              Load Map
            </button>
          </div>
        </div>
      )}

      {/* Mapbox Canvas */}
      <div
        ref={containerRef}
        className={`w-full rounded-2xl overflow-hidden border border-purple-400/35 shadow-xl ${
          compact ? "h-52" : "h-72"
        }`}
      />

      {/* Interactive Pin List */}
      <div className="space-y-2">
        {visibleSpots.map((spot) => {
          const dist = userLoc ? `${haversineKm(userLoc.lat, userLoc.lng, spot.lat, spot.lng)} km` : null;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => focusSpot(spot)}
              className={`${GLASS_CARD} w-full rounded-2xl p-3 flex items-center justify-between gap-2 text-left transition ${
                selectedId === spot.id ? "border-pink-400 bg-purple-600/20" : ""
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5 truncate">
                  {spot.type === "SHOP" ? (
                    <Store className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                  <span className="truncate">{spot.name}</span>
                </div>
                <div className="text-[11px] text-purple-200/80 mt-0.5">
                  {spot.city} • {spot.category} • ★ {spot.rating}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-bold text-amber-300 shrink-0">
                {dist || "Focus Pin"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
