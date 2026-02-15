import type { Coordinates, TravelMode, TravelTimeLocation } from '../types';

const TRAVELTIME_BASE_URL = 'https://api.traveltimeapp.com/v4';

interface TimeFilterRequest {
  locations: TravelTimeLocation[];
  departure_searches: {
    id: string;
    departure_location_id: string;
    arrival_location_ids: string[];
    departure_time: string;
    transportation: { type: string };
    properties: string[];
  }[];
}

interface TimeFilterResponse {
  results: {
    search_id: string;
    locations: {
      id: string;
      properties: {
        travel_time: number;
      };
    }[];
  }[];
}

export async function getTravelTimes(
  personA: Coordinates,
  personB: Coordinates,
  candidates: { id: string; coords: Coordinates }[],
  mode: TravelMode
): Promise<Map<string, { fromA: number; fromB: number }>> {
  const appId = import.meta.env.VITE_TRAVELTIME_APP_ID;
  const apiKey = import.meta.env.VITE_TRAVELTIME_API_KEY;

  if (!appId || !apiKey || appId === 'your_app_id') {
    throw new Error('TravelTime API credentials not configured. Please add them to .env.local');
  }

  const locations: TravelTimeLocation[] = [
    { id: 'personA', coords: { lat: personA.lat, lng: personA.lng } },
    { id: 'personB', coords: { lat: personB.lat, lng: personB.lng } },
    ...candidates.map((c) => ({
      id: c.id,
      coords: { lat: c.coords.lat, lng: c.coords.lng },
    })),
  ];

  const candidateIds = candidates.map((c) => c.id);
  const departureTime = new Date().toISOString();

  const transportationType = mode === 'walking' ? 'walking' : 'public_transport';

  const request: TimeFilterRequest = {
    locations,
    departure_searches: [
      {
        id: 'fromA',
        departure_location_id: 'personA',
        arrival_location_ids: candidateIds,
        departure_time: departureTime,
        transportation: { type: transportationType },
        properties: ['travel_time'],
      },
      {
        id: 'fromB',
        departure_location_id: 'personB',
        arrival_location_ids: candidateIds,
        departure_time: departureTime,
        transportation: { type: transportationType },
        properties: ['travel_time'],
      },
    ],
  };

  const response = await fetch(`${TRAVELTIME_BASE_URL}/time-filter`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Application-Id': appId,
      'X-Api-Key': apiKey,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`TravelTime API error: ${response.status} - ${errorText}`);
  }

  const data: TimeFilterResponse = await response.json();

  const travelTimes = new Map<string, { fromA: number; fromB: number }>();

  // Initialize all candidates
  candidateIds.forEach((id) => {
    travelTimes.set(id, { fromA: Infinity, fromB: Infinity });
  });

  // Parse results from person A
  const fromAResult = data.results.find((r) => r.search_id === 'fromA');
  if (fromAResult) {
    fromAResult.locations.forEach((loc) => {
      const existing = travelTimes.get(loc.id);
      if (existing) {
        existing.fromA = loc.properties.travel_time;
      }
    });
  }

  // Parse results from person B
  const fromBResult = data.results.find((r) => r.search_id === 'fromB');
  if (fromBResult) {
    fromBResult.locations.forEach((loc) => {
      const existing = travelTimes.get(loc.id);
      if (existing) {
        existing.fromB = loc.properties.travel_time;
      }
    });
  }

  return travelTimes;
}

export function formatTravelTime(seconds: number): string {
  if (seconds === Infinity) {
    return 'N/A';
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}
