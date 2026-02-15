import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Coordinates, Place, Location } from '../types';
import { getPlaceTypeIcon } from '../services/placesSearch';
import { formatTravelTime } from '../services/travelTime';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// @ts-expect-error - Leaflet's internal _getIconUrl
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom icons with refined styling
const createColoredIcon = (color: string, label?: string) =>
  new L.DivIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 14px;
      color: white;
      font-weight: 400;
    ">${label || ''}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

const createEmojiIcon = (emoji: string) =>
  new L.DivIcon({
    className: 'emoji-marker',
    html: `<div style="
      width: 28px;
      height: 28px;
      background: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      border: 1px solid rgba(0,0,0,0.08);
    ">${emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

// Colors matching the CSS variables (high contrast)
const personAIcon = createColoredIcon('#1e4d8c', 'A');
const personBIcon = createColoredIcon('#a33608', 'B');
const midpointIcon = createColoredIcon('#1a5c3f');

interface MapViewProps {
  locationA: Location | null;
  locationB: Location | null;
  midpoint: Coordinates | null;
  midpointTimeFromA?: number;
  midpointTimeFromB?: number;
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
}

// Component to handle map bounds
function MapBoundsUpdater({
  locationA,
  locationB,
  midpoint,
}: {
  locationA: Location | null;
  locationB: Location | null;
  midpoint: Coordinates | null;
}) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = [];

    if (locationA) {
      points.push([locationA.coords.lat, locationA.coords.lng]);
    }
    if (locationB) {
      points.push([locationB.coords.lat, locationB.coords.lng]);
    }
    if (midpoint) {
      points.push([midpoint.lat, midpoint.lng]);
    }

    if (points.length >= 2) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [60, 60] });
    } else if (points.length === 1) {
      map.setView(points[0], 14);
    }
  }, [map, locationA, locationB, midpoint]);

  return null;
}

export function MapView({
  locationA,
  locationB,
  midpoint,
  midpointTimeFromA,
  midpointTimeFromB,
  places,
  onSelectPlace,
}: MapViewProps) {
  // NYC center
  const defaultCenter: [number, number] = [40.7128, -74.006];
  const defaultZoom = 12;

  return (
    <MapContainer
      center={defaultCenter}
      zoom={defaultZoom}
      className="map-container"
      scrollWheelZoom={true}
    >
      {/* CartoDB Positron - clean, minimal map style */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />

      <MapBoundsUpdater locationA={locationA} locationB={locationB} midpoint={midpoint} />

      {locationA && (
        <Marker position={[locationA.coords.lat, locationA.coords.lng]} icon={personAIcon}>
          <Popup>
            <strong>Person A</strong>
            {locationA.address.split(',').slice(0, 2).join(',')}
          </Popup>
        </Marker>
      )}

      {locationB && (
        <Marker position={[locationB.coords.lat, locationB.coords.lng]} icon={personBIcon}>
          <Popup>
            <strong>Person B</strong>
            {locationB.address.split(',').slice(0, 2).join(',')}
          </Popup>
        </Marker>
      )}

      {midpoint && (
        <Marker position={[midpoint.lat, midpoint.lng]} icon={midpointIcon}>
          <Popup>
            <strong>Meeting Point</strong>
            {midpointTimeFromA !== undefined && midpointTimeFromB !== undefined && (
              <>
                From A: {formatTravelTime(midpointTimeFromA)}
                <br />
                From B: {formatTravelTime(midpointTimeFromB)}
              </>
            )}
          </Popup>
        </Marker>
      )}

      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.coords.lat, place.coords.lng]}
          icon={createEmojiIcon(getPlaceTypeIcon(place.type))}
          eventHandlers={{
            click: () => onSelectPlace(place),
          }}
        >
          <Popup>
            <strong>{place.name}</strong>
            {place.timeFromA !== undefined && place.timeFromB !== undefined && (
              <>
                From A: {formatTravelTime(place.timeFromA)}
                <br />
                From B: {formatTravelTime(place.timeFromB)}
              </>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
