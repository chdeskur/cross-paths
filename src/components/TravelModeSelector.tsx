import type { TravelMode } from '../types';

interface TravelModeSelectorProps {
  value: TravelMode;
  onChange: (mode: TravelMode) => void;
}

export function TravelModeSelector({ value, onChange }: TravelModeSelectorProps) {
  return (
    <div className="travel-mode-selector">
      <label className="travel-mode-selector__label">Travel Mode</label>
      <div className="travel-mode-selector__buttons">
        <button
          className={`travel-mode-selector__button ${
            value === 'public_transport' ? 'travel-mode-selector__button--active' : ''
          }`}
          onClick={() => onChange('public_transport')}
          type="button"
        >
          🚇 Transit
        </button>
        <button
          className={`travel-mode-selector__button ${
            value === 'walking' ? 'travel-mode-selector__button--active' : ''
          }`}
          onClick={() => onChange('walking')}
          type="button"
        >
          🚶 Walking
        </button>
      </div>
    </div>
  );
}
