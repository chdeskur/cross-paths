export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Location {
  coords: Coordinates;
  address: string;
}

export interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export interface TravelTimeLocation {
  id: string;
  coords: {
    lat: number;
    lng: number;
  };
}

export interface TravelTimeResult {
  candidateId: string;
  coords: Coordinates;
  timeFromA: number; // seconds
  timeFromB: number; // seconds
  timeDifference: number; // absolute difference
  totalTime: number; // sum of both
}

export interface Place {
  id: string;
  name: string;
  type: PlaceType;
  coords: Coordinates;
  timeFromA?: number;
  timeFromB?: number;
}

export type PlaceType = 'cafe' | 'restaurant' | 'bar' | 'park';

export type TravelMode = 'public_transport' | 'walking';

export interface AppState {
  locationA: Location | null;
  locationB: Location | null;
  travelMode: TravelMode;
  midpoint: Coordinates | null;
  places: Place[];
  loading: boolean;
  error: string | null;
}
