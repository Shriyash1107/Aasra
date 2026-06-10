export type LatLngLiteral = {
  lat: number;
  lng: number;
};

export type MapMarker = {
  id: string;
  position: LatLngLiteral;
  title?: string;
  // You can extend with custom icon URL or marker styling later.
};

export type RouteRenderRequest = {
  // When backend provides route geometry/polyline, pass it via encodedPolyline.
  // Otherwise, set origin/destination to have the component request a directions route.
  encodedPolyline?: string;

  origin?: LatLngLiteral;
  destination?: LatLngLiteral;

  // Optional waypoints for route rendering.
  waypoints?: LatLngLiteral[];

  // Common configuration
  travelMode?:
    | "DRIVING"
    | "WALKING"
    | "BICYCLING"
    | "TRANSIT"
    | string;

};

export type DistanceEtaResult = {
  distanceMeters?: number;
  distanceText?: string;
  durationSeconds?: number;
  durationText?: string;
};

export function isValidLatLng(value: unknown): value is LatLngLiteral {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<LatLngLiteral>;
  return typeof v.lat === "number" && typeof v.lng === "number" && !Number.isNaN(v.lat) && !Number.isNaN(v.lng);
}

export function metersToMiles(meters: number): number {
  return meters / 1609.344;
}

export function metersToKm(meters: number): number {
  return meters / 1000;
}

