"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type MarkerData = {
  id: string;
  enlem: number;
  boylam: number;
  label: string;
  popup?: string;
  color?: "blue" | "green" | "red" | "orange" | "gray";
  isMain?: boolean;
};

type VehicleMapProps = {
  markers: MarkerData[];
  height?: string;
  zoom?: number;
  showRoute?: boolean;
};

const MARKER_COLORS: Record<string, string> = {
  blue: "#3b82f6",
  green: "#22c55e",
  red: "#ef4444",
  orange: "#f97316",
  gray: "#6b7280",
};

function createIcon(color: string, isMain: boolean) {
  const size = isMain ? 14 : 10;
  const border = isMain ? 3 : 2;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;background:${color};border:${border}px solid white;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,0.4);"></div>`,
    iconSize: [size + border * 2, size + border * 2],
    iconAnchor: [(size + border * 2) / 2, (size + border * 2) / 2],
  });
}

export default function VehicleMap({ markers, height = "400px", zoom, showRoute = false }: VehicleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || markers.length === 0) return;

    // Clean up previous map
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, {
      scrollWheelZoom: true,
      zoomControl: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      maxZoom: 19,
    }).addTo(map);

    const leafletMarkers: L.Marker[] = [];

    markers.forEach((m) => {
      const color = MARKER_COLORS[m.color || "blue"];
      const icon = createIcon(color, m.isMain || false);
      const marker = L.marker([m.enlem, m.boylam], { icon }).addTo(map);
      if (m.popup) {
        marker.bindPopup(`<div style="font-size:13px;min-width:150px"><strong>${m.label}</strong><br/>${m.popup}</div>`);
      } else {
        marker.bindPopup(`<strong>${m.label}</strong>`);
      }
      if (m.isMain) marker.openPopup();
      leafletMarkers.push(marker);
    });

    // Draw route line if requested
    if (showRoute && markers.length > 1) {
      const routeCoords: L.LatLngExpression[] = markers.map((m) => [m.enlem, m.boylam]);
      L.polyline(routeCoords, { color: "#3b82f6", weight: 3, opacity: 0.6, dashArray: "8, 6" }).addTo(map);
    }

    // Fit bounds
    if (markers.length === 1) {
      map.setView([markers[0].enlem, markers[0].boylam], zoom || 14);
    } else {
      const bounds = L.latLngBounds(markers.map((m) => [m.enlem, m.boylam]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: zoom || 15 });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [markers, zoom, showRoute]);

  if (markers.length === 0) return null;

  return (
    <div
      ref={mapRef}
      style={{ height, width: "100%", borderRadius: "0.5rem", overflow: "hidden" }}
      className="border border-border"
    />
  );
}
