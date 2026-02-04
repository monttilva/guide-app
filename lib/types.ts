export interface Location {
  lat: number;
  lng: number;
}

export interface Stop {
  id: string;
  name: string;
  location: Location;
  address: string;
  standingSpot: string;
  promptHints: string[];
}

export interface Tour {
  id: string;
  name: string;
  city: string;
  description: string;
  duration: string;
  distance: string;
  coverImage?: string;
  stops: Stop[];
}

export interface NarrationRequest {
  stopName: string;
  standingSpot: string;
  promptHints: string[];
  tourName: string;
  city: string;
}

export interface GeolocationState {
  position: Location | null;
  error: string | null;
  loading: boolean;
}
