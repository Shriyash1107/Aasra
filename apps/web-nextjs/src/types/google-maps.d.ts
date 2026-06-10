/* eslint-disable */

declare namespace google {
  namespace maps {
    type TravelMode =
      | "DRIVING"
      | "WALKING"
      | "BICYCLING"
      | "TRANSIT"
      | string;

    type DirectionsStatus = "OK" | string;

    type Distance = { value: number; text: string };
    type Duration = { value: number; text: string };

    type DirectionsResult = {
      routes: Array<{
        legs?: Array<{
          distance?: Distance;
          duration?: Duration;
        }>;
        overview_polyline?: { points: string };
      }>;
    };

    type DirectionsRequest = {
      origin: google.maps.LatLngLiteral;
      destination: google.maps.LatLngLiteral;
      waypoints?: Array<{
        location: google.maps.LatLngLiteral;
        stopover?: boolean;
      }>;
      travelMode?: google.maps.TravelMode;
      optimizeWaypoints?: boolean;
    };

    type LatLngLiteral = {
      lat: number;
      lng: number;
    };

    type DirectionsCallback = (res: DirectionsResult | null, status: DirectionsStatus) => void;

    class Map {
      constructor(el: HTMLElement, options: any);
      setCenter(center: google.maps.LatLngLiteral): void;
    }

    class Marker {
      constructor(options: any);
      setMap(map: Map | null): void;
      setPosition(pos: google.maps.LatLngLiteral): void;
      setTitle(title: string): void;
    }

    class Polyline {
      constructor(options: any);
      setMap(map: Map | null): void;
      setPath(path: any): void;
    }

    class DirectionsService {
      route(request: DirectionsRequest, callback: DirectionsCallback): void;
    }

    const geometry: {
      encoding: {
        decodePath(points: string): any;
      };
    };

    type DirectionsStatus = string;
  }
}

