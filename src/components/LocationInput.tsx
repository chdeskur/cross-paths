import { useState, useEffect, useRef, useCallback } from 'react';
import type { NominatimResult, Location } from '../types';
import { searchAddresses, nominatimResultToCoords } from '../services/geocoding';

interface LocationInputProps {
  label: string;
  placeholder: string;
  value: Location | null;
  onChange: (location: Location | null) => void;
}

export function LocationInput({ label, placeholder, value, onChange }: LocationInputProps) {
  const [inputValue, setInputValue] = useState(value?.address || '');
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const debouncedSearch = useCallback((query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    debounceRef.current = window.setTimeout(async () => {
      try {
        const results = await searchAddresses(query);
        setSuggestions(results);
        setIsOpen(results.length > 0);
      } catch (error) {
        console.error('Search error:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 500); // 500ms debounce to stay well under Nominatim's 1/sec limit
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(null); // Clear the selection when typing
    debouncedSearch(newValue);
  };

  const handleSelect = (result: NominatimResult) => {
    const coords = nominatimResultToCoords(result);
    const location: Location = {
      coords,
      address: result.display_name,
    };
    setInputValue(result.display_name);
    onChange(location);
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="location-input" ref={containerRef}>
      <label className="location-input__label">{label}</label>
      <div className="location-input__wrapper">
        <input
          type="text"
          className="location-input__field"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {isLoading && <span className="location-input__spinner">⌛</span>}
        {value && <span className="location-input__check">✓</span>}
      </div>
      {isOpen && suggestions.length > 0 && (
        <ul className="location-input__suggestions">
          {suggestions.map((result) => (
            <li
              key={result.place_id}
              className="location-input__suggestion"
              onClick={() => handleSelect(result)}
            >
              {result.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
