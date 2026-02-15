import type { Place } from '../types';
import { PlaceCard } from './PlaceCard';

interface PlacesListProps {
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
}

export function PlacesList({ places, selectedPlaceId, onSelectPlace }: PlacesListProps) {
  if (places.length === 0) {
    return null;
  }

  return (
    <div className="places-list">
      <h3 className="places-list__title">Meeting Spots</h3>
      <div className="places-list__items">
        {places.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            onSelect={onSelectPlace}
            isSelected={place.id === selectedPlaceId}
          />
        ))}
      </div>
    </div>
  );
}
