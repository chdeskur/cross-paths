import type { Coordinates, Place, PlaceType } from '../types';

const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: {
    name?: string;
    amenity?: string;
    leisure?: string;
    [key: string]: string | undefined;
  };
}

interface OverpassResponse {
  elements: OverpassElement[];
}

export async function searchPlacesNearby(
  center: Coordinates,
  radiusMeters: number = 500
): Promise<Place[]> {
  // Overpass QL query for cafes, restaurants, bars, and parks
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="cafe"](around:${radiusMeters},${center.lat},${center.lng});
      node["amenity"="restaurant"](around:${radiusMeters},${center.lat},${center.lng});
      node["amenity"="bar"](around:${radiusMeters},${center.lat},${center.lng});
      node["leisure"="park"](around:${radiusMeters},${center.lat},${center.lng});
      way["amenity"="cafe"](around:${radiusMeters},${center.lat},${center.lng});
      way["amenity"="restaurant"](around:${radiusMeters},${center.lat},${center.lng});
      way["amenity"="bar"](around:${radiusMeters},${center.lat},${center.lng});
      way["leisure"="park"](around:${radiusMeters},${center.lat},${center.lng});
    );
    out center;
  `;

  const response = await fetch(OVERPASS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!response.ok) {
    throw new Error('Failed to search for places');
  }

  const data: OverpassResponse = await response.json();

  const places: Place[] = data.elements
    .filter((el) => el.tags?.name) // Only include named places
    .map((el) => {
      const lat = el.lat ?? el.center?.lat ?? 0;
      const lon = el.lon ?? el.center?.lon ?? 0;

      let type: PlaceType = 'cafe';
      if (el.tags?.amenity === 'restaurant') type = 'restaurant';
      else if (el.tags?.amenity === 'bar') type = 'bar';
      else if (el.tags?.leisure === 'park') type = 'park';

      return {
        id: `${el.type}_${el.id}`,
        name: el.tags!.name!,
        type,
        coords: { lat, lng: lon },
      };
    })
    .filter((place) => place.coords.lat !== 0 && place.coords.lng !== 0);

  // Sort by distance from center
  places.sort((a, b) => {
    const distA = Math.sqrt(
      Math.pow(a.coords.lat - center.lat, 2) + Math.pow(a.coords.lng - center.lng, 2)
    );
    const distB = Math.sqrt(
      Math.pow(b.coords.lat - center.lat, 2) + Math.pow(b.coords.lng - center.lng, 2)
    );
    return distA - distB;
  });

  return places.slice(0, 20); // Limit to 20 places
}

export function getPlaceTypeIcon(type: PlaceType): string {
  switch (type) {
    case 'cafe':
      return '☕';
    case 'restaurant':
      return '🍽️';
    case 'bar':
      return '🍸';
    case 'park':
      return '🌳';
    default:
      return '📍';
  }
}

export function getPlaceTypeLabel(type: PlaceType): string {
  switch (type) {
    case 'cafe':
      return 'Cafe';
    case 'restaurant':
      return 'Restaurant';
    case 'bar':
      return 'Bar';
    case 'park':
      return 'Park';
    default:
      return 'Place';
  }
}
