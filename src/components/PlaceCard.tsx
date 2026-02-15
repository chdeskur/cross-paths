import type { Place } from '../types';
import { getPlaceTypeIcon, getPlaceTypeLabel } from '../services/placesSearch';
import { formatTravelTime } from '../services/travelTime';

interface PlaceCardProps {
  place: Place;
  onSelect: (place: Place) => void;
  isSelected: boolean;
}

export function PlaceCard({ place, onSelect, isSelected }: PlaceCardProps) {
  const icon = getPlaceTypeIcon(place.type);
  const typeLabel = getPlaceTypeLabel(place.type);

  return (
    <div
      className={`place-card ${isSelected ? 'place-card--selected' : ''}`}
      onClick={() => onSelect(place)}
    >
      <div className="place-card__header">
        <span className="place-card__icon">{icon}</span>
        <span className="place-card__name">{place.name}</span>
      </div>
      <div className="place-card__details">
        <span className="place-card__type">{typeLabel}</span>
        {place.timeFromA !== undefined && place.timeFromB !== undefined && (
          <div className="place-card__times">
            <span className="place-card__time place-card__time--a">
              A: {formatTravelTime(place.timeFromA)}
            </span>
            <span className="place-card__time place-card__time--b">
              B: {formatTravelTime(place.timeFromB)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
