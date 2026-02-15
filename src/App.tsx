import { useState } from 'react';
import type { Location, TravelMode, Place, Coordinates, TravelTimeResult } from './types';
import { LocationInput } from './components/LocationInput';
import { TravelModeSelector } from './components/TravelModeSelector';
import { MapView } from './components/MapView';
import { PlacesList } from './components/PlacesList';
import { findBestMidpoint } from './services/midpointCalculator';
import { searchPlacesNearby } from './services/placesSearch';
import { getTravelTimes } from './services/travelTime';
import { formatTravelTime } from './services/travelTime';
import './App.css';

function App() {
  const [locationA, setLocationA] = useState<Location | null>(null);
  const [locationB, setLocationB] = useState<Location | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>('public_transport');
  const [midpoint, setMidpoint] = useState<Coordinates | null>(null);
  const [midpointResult, setMidpointResult] = useState<TravelTimeResult | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSearch = locationA !== null && locationB !== null;

  const handleFindMeetingSpot = async () => {
    if (!locationA || !locationB) return;

    setLoading(true);
    setError(null);
    setPlaces([]);
    setMidpoint(null);
    setMidpointResult(null);
    setSelectedPlaceId(null);

    try {
      // Step 1: Find the best midpoint
      const result = await findBestMidpoint(locationA.coords, locationB.coords, travelMode);

      if (!result) {
        setError('Could not find a reachable meeting point. Try different locations.');
        setLoading(false);
        return;
      }

      setMidpoint(result.coords);
      setMidpointResult(result);

      // Step 2: Search for places near the midpoint
      const nearbyPlaces = await searchPlacesNearby(result.coords, 500);

      if (nearbyPlaces.length === 0) {
        setPlaces([]);
        setLoading(false);
        return;
      }

      // Step 3: Get travel times to each place
      const placeCandidates = nearbyPlaces.map((p) => ({
        id: p.id,
        coords: p.coords,
      }));

      const travelTimes = await getTravelTimes(
        locationA.coords,
        locationB.coords,
        placeCandidates,
        travelMode
      );

      // Enrich places with travel times
      const enrichedPlaces = nearbyPlaces.map((place) => {
        const times = travelTimes.get(place.id);
        return {
          ...place,
          timeFromA: times?.fromA,
          timeFromB: times?.fromB,
        };
      });

      // Sort by smallest time difference, then total time
      enrichedPlaces.sort((a, b) => {
        const diffA =
          a.timeFromA !== undefined && a.timeFromB !== undefined
            ? Math.abs(a.timeFromA - a.timeFromB)
            : Infinity;
        const diffB =
          b.timeFromA !== undefined && b.timeFromB !== undefined
            ? Math.abs(b.timeFromA - b.timeFromB)
            : Infinity;

        if (Math.abs(diffA - diffB) < 60) {
          const totalA = (a.timeFromA || Infinity) + (a.timeFromB || Infinity);
          const totalB = (b.timeFromA || Infinity) + (b.timeFromB || Infinity);
          return totalA - totalB;
        }

        return diffA - diffB;
      });

      setPlaces(enrichedPlaces);
    } catch (err) {
      console.error('Error finding meeting spot:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlace = (place: Place) => {
    setSelectedPlaceId(place.id);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Cross Paths</h1>
        <p className="app-subtitle">Find the perfect meeting spot in NYC</p>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          <div className="sidebar__inputs">
            <LocationInput
              label="Person A"
              placeholder="Enter address or landmark..."
              value={locationA}
              onChange={setLocationA}
            />

            <LocationInput
              label="Person B"
              placeholder="Enter address or landmark..."
              value={locationB}
              onChange={setLocationB}
            />

            <TravelModeSelector value={travelMode} onChange={setTravelMode} />

            <button
              className="find-button"
              onClick={handleFindMeetingSpot}
              disabled={!canSearch || loading}
            >
              {loading ? 'Finding...' : 'Find Meeting Spot'}
            </button>

            {error && <div className="error-message">{error}</div>}

            {midpointResult && (
              <div className="midpoint-info">
                <h3>Optimal Meeting Area</h3>
                <p>
                  <span className="time-badge time-badge--a">
                    A: {formatTravelTime(midpointResult.timeFromA)}
                  </span>
                  <span className="time-badge time-badge--b">
                    B: {formatTravelTime(midpointResult.timeFromB)}
                  </span>
                </p>
              </div>
            )}
          </div>

          <PlacesList
            places={places}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={handleSelectPlace}
          />
        </aside>

        <div className="map-wrapper">
          <MapView
            locationA={locationA}
            locationB={locationB}
            midpoint={midpoint}
            midpointTimeFromA={midpointResult?.timeFromA}
            midpointTimeFromB={midpointResult?.timeFromB}
            places={places}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={handleSelectPlace}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
