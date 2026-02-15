import type { Coordinates, NominatimResult } from '../types';

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

// NYC bounding box for restricting results
const NYC_VIEWBOX = '-74.259,40.477,-73.700,40.917';

export async function searchAddresses(query: string): Promise<NominatimResult[]> {
  if (!query || query.length < 3) {
    return [];
  }

  const params = new URLSearchParams({
    q: query,
    format: 'json',
    addressdetails: '1',
    limit: '5',
    viewbox: NYC_VIEWBOX,
    bounded: '1',
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}/search?${params}`, {
    headers: {
      'User-Agent': 'CrossPaths/1.0',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to search addresses');
  }

  return response.json();
}

export async function geocodeAddress(address: string): Promise<Coordinates | null> {
  const results = await searchAddresses(address);

  if (results.length === 0) {
    return null;
  }

  const first = results[0];
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
  };
}

export function nominatimResultToCoords(result: NominatimResult): Coordinates {
  return {
    lat: parseFloat(result.lat),
    lng: parseFloat(result.lon),
  };
}
