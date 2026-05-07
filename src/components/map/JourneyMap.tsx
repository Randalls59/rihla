"use client";

/**
 * JourneyMap — renders a dark interactive route map.
 *
 * Uses MapLibre GL JS + CartoDB Dark Matter tiles (no token required).
 * Interface is intentionally identical to the Mapbox variant so we can
 * swap the implementation back by changing only this file.
 *
 * Props
 * ─────
 * pins: RoutePin[]   ordered list of stops; first = origin, last = destination
 */

import { useEffect, useRef } from "react";
import type { RoutePin } from "@/lib/types";

// Colour palette — keep in sync with design tokens in globals.css
const PIN_COLORS: Record<RoutePin["type"], string> = {
  origin: "#7c6eff",
  destination: "#d4a847",
  stop: "#3ecf8e",
};

// Free dark vector tile style — no API key required
const DARK_STYLE =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

interface JourneyMapProps {
  pins: RoutePin[];
}

export default function JourneyMap({ pins }: JourneyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Store the map instance so we can destroy it on unmount
  const mapRef = useRef<{ remove: () => void } | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Dynamic import keeps maplibre-gl out of the SSR bundle
    import("maplibre-gl").then(({ default: maplibregl }) => {
      if (!containerRef.current) return;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: DARK_STYLE,
        center: [120, 32],
        zoom: 1.8,
        interactive: true,
        attributionControl: false,
        // Subtle tilt gives depth without overwhelming the UI
        pitch: 15,
      });

      mapRef.current = map;

      // Compact attribution tucked into the corner
      map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        "bottom-right"
      );

      map.on("load", () => {
        // ── Route line ────────────────────────────────────────────────────
        const coords = pins.map((p) => [p.lng, p.lat]);

        if (coords.length >= 2) {
          map.addSource("route", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: coords },
            },
          });

          // Wide blurred glow pass
          map.addLayer({
            id: "route-glow",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#7c6eff",
              "line-width": 10,
              "line-opacity": 0.18,
              "line-blur": 8,
            },
          });

          // Crisp dashed line on top
          map.addLayer({
            id: "route-line",
            type: "line",
            source: "route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#a09bff",
              "line-width": 2.5,
              "line-dasharray": [4, 3],
              "line-opacity": 0.9,
            },
          });
        }

        // ── Markers ───────────────────────────────────────────────────────
        pins.forEach((pin) => {
          const color = PIN_COLORS[pin.type];
          const size = pin.type === "destination" ? 14 : 10;

          const el = document.createElement("div");
          el.style.cssText = [
            `width:${size}px`,
            `height:${size}px`,
            "border-radius:50%",
            `background:${color}`,
            "border:2.5px solid rgba(255,255,255,0.7)",
            `box-shadow:0 0 14px ${color},0 0 4px ${color}`,
            "cursor:pointer",
          ].join(";");

          const popup = new maplibregl.Popup({
            offset: 16,
            closeButton: false,
            closeOnClick: false,
            className: "voyai-popup",
          }).setHTML(
            `<div style="background:#0d0d1a;color:#ededf5;padding:6px 12px;border-radius:10px;font-size:12px;font-weight:600;border:1px solid rgba(255,255,255,0.1);white-space:nowrap;">${pin.label}</div>`
          );

          new maplibregl.Marker({ element: el })
            .setLngLat([pin.lng, pin.lat])
            .setPopup(popup)
            .addTo(map);
        });

        // ── Camera fit ────────────────────────────────────────────────────
        if (pins.length >= 2) {
          const lngs = pins.map((p) => p.lng);
          const lats = pins.map((p) => p.lat);
          map.fitBounds(
            [
              [Math.min(...lngs) - 10, Math.min(...lats) - 6],
              [Math.max(...lngs) + 10, Math.max(...lats) + 6],
            ],
            { padding: 56, duration: 1800, essential: true }
          );
        }
      });
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // pins is stable (mock data) — re-running on every render would recreate the map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ position: "relative", borderRadius: 20, overflow: "hidden" }}>
      {/* map canvas */}
      <div ref={containerRef} style={{ width: "100%", height: 320 }} />

      {/* legend */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 14,
          display: "flex",
          alignItems: "center",
          gap: 8,
          pointerEvents: "none",
        }}
      >
        {(["origin", "destination", "stop"] as RoutePin["type"][]).map((type) => (
          <div
            key={type}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              background: "rgba(7,7,15,0.75)",
              backdropFilter: "blur(8px)",
              padding: "4px 9px",
              borderRadius: 99,
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: PIN_COLORS[type],
                boxShadow: `0 0 5px ${PIN_COLORS[type]}`,
              }}
            />
            <span
              style={{
                fontSize: 11,
                color: "rgba(237,237,245,0.55)",
                textTransform: "capitalize",
              }}
            >
              {type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
