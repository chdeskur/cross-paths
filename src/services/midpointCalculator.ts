import type { Coordinates, TravelTimeResult, TravelMode } from '../types';
import { getTravelTimes } from './travelTime';

export function calculateGeographicMidpoint(a: Coordinates, b: Coordinates): Coordinates {
  // Simple average for small distances (NYC scale)
  return {
    lat: (a.lat + b.lat) / 2,
    lng: (a.lng + b.lng) / 2,
  };
}

export function generateCandidates(
  midpoint: Coordinates,
  spread: number = 0.01 // ~1km in NYC
): { id: string; coords: Coordinates }[] {
  const candidates: { id: string; coords: Coordinates }[] = [];

  // Center point
  candidates.push({
    id: 'center',
    coords: midpoint,
  });

  // Grid of points around the midpoint (3x3 grid minus center = 8 points)
  const offsets = [-spread, 0, spread];
  let index = 0;

  for (const latOffset of offsets) {
    for (const lngOffset of offsets) {
      if (latOffset === 0 && lngOffset === 0) continue; // Skip center, already added

      candidates.push({
        id: `candidate_${index++}`,
        coords: {
          lat: midpoint.lat + latOffset,
          lng: midpoint.lng + lngOffset,
        },
      });
    }
  }

  return candidates;
}

export async function findBestMidpoint(
  personA: Coordinates,
  personB: Coordinates,
  mode: TravelMode
): Promise<TravelTimeResult | null> {
  const geoMidpoint = calculateGeographicMidpoint(personA, personB);

  // Calculate spread based on distance between people
  const distance = Math.sqrt(
    Math.pow(personA.lat - personB.lat, 2) + Math.pow(personA.lng - personB.lng, 2)
  );
  const spread = Math.min(distance * 0.25, 0.02); // Max ~2km spread

  const candidates = generateCandidates(geoMidpoint, spread);

  const travelTimes = await getTravelTimes(personA, personB, candidates, mode);

  const results: TravelTimeResult[] = candidates
    .map((candidate) => {
      const times = travelTimes.get(candidate.id);
      if (!times || times.fromA === Infinity || times.fromB === Infinity) {
        return null;
      }

      return {
        candidateId: candidate.id,
        coords: candidate.coords,
        timeFromA: times.fromA,
        timeFromB: times.fromB,
        timeDifference: Math.abs(times.fromA - times.fromB),
        totalTime: times.fromA + times.fromB,
      };
    })
    .filter((r): r is TravelTimeResult => r !== null);

  if (results.length === 0) {
    return null;
  }

  // Sort by time difference (smallest first), then by total time
  results.sort((a, b) => {
    const diffComparison = a.timeDifference - b.timeDifference;
    if (Math.abs(diffComparison) < 60) {
      // Within 1 minute difference, prefer shorter total time
      return a.totalTime - b.totalTime;
    }
    return diffComparison;
  });

  return results[0];
}
