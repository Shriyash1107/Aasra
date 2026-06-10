"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

import type { LatLngLiteral, MapMarker } from "../../lib/maps";




type GoogleMapProps = {
  className?: string;
  center: LatLngLiteral;
  zoom?: number;
  markers?: MapMarker[];
  // If provided, the map will render the route.
  routePolylineEncoded?: string;
  onRouteComputed?: (result: { distance?: unknown | null; duration?: unknown | null }) => void;
};



function MarkerLayer({ map, markers }: { map: google.maps.Map; markers: MapMarker[] }) {
  const markerRefs = useRef<Map<string, google.maps.Marker>>(new Map());

  useEffect(() => {
    if (!markers) return;

    const next = new Set(markers.map((m) => m.id));

    // Remove markers that no longer exist.
    for (const [id, marker] of markerRefs.current.entries()) {
      if (!next.has(id)) {
        marker.setMap(null);
        markerRefs.current.delete(id);
      }
    }

    for (const marker of markers) {
      const existing = markerRefs.current.get(marker.id);
      if (existing) {
        existing.setPosition(marker.position);
        existing.setTitle(marker.title ?? "");
        continue;
      }

      const gm = new google.maps.Marker({
        map,
        position: marker.position,
        title: marker.title,
      });

      markerRefs.current.set(marker.id, gm);
    }
  }, [map, markers]);

  return null;
}

function PolylineLayer({
  map,
  encodedPolyline,
}: {
  map: google.maps.Map;
  encodedPolyline?: string;
}) {
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!encodedPolyline) {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
      return;
    }

    try {
      const decoded = google.maps.geometry.encoding.decodePath(encodedPolyline);

      if (!polylineRef.current) {
        polylineRef.current = new google.maps.Polyline({
          map,
          path: decoded,
          strokeColor: "#2563eb", // blue-600
          strokeOpacity: 0.9,
          strokeWeight: 5,
        });
      } else {
        polylineRef.current.setPath(decoded);
      }
    } catch {
      // TODO: backend may provide encoded polyline; if decode fails, fallback to directions service in RouteMap.
    }
  }, [map, encodedPolyline]);

  return null;
}

export default function GoogleMap({
  className,
  center,
  zoom = 15,
  markers,
  routePolylineEncoded,
  onRouteComputed,
}: GoogleMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const centerMemo = useMemo(() => center, [center.lat, center.lng]);

  useEffect(() => {
    if (!containerRef.current) return;

    const gm = new google.maps.Map(containerRef.current, {
      center: centerMemo,
      zoom,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    setMap(gm);

    return () => {
      // Let GC handle map; markers/polyline layers will clear when component unmounts.
    };
  }, [centerMemo, zoom]);

  useEffect(() => {
    if (!map) return;
    map.setCenter(centerMemo);
  }, [map, centerMemo]);

  return (
    <div className={className} ref={containerRef} style={{ width: "100%", height: "100%" }}>
      {map && markers ? <MarkerLayer map={map} markers={markers} /> : null}
      {map && routePolylineEncoded ? <PolylineLayer map={map} encodedPolyline={routePolylineEncoded} /> : null}
    </div>
  );
}

