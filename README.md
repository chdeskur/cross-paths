# Cross Paths

A web app that finds the perfect meeting spot between two people in New York City. Given two starting locations and a travel mode, it calculates the optimal midpoint based on travel time fairness and discovers nearby venues — cafes, restaurants, bars, and parks — ranked by how equal the commute is for both parties.

## How It Works

1. Enter two starting addresses in NYC
2. Choose a travel mode (public transit or walking)
3. The app generates candidate midpoints, queries the TravelTime API to evaluate each one, and selects the point that minimizes the travel time difference between both people
4. It then searches for nearby places within 500m and ranks them by fairness (smallest time difference first, with total travel time as a tiebreaker)

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Leaflet** / **React-Leaflet** for interactive maps
- **TravelTime API** for travel time calculations
- **Nominatim** (OpenStreetMap) for address geocoding
- **Overpass API** for place discovery

## Getting Started

### Prerequisites

- Node.js
- A [TravelTime API](https://traveltime.com/) account (app ID + API key)

### Setup

```bash
npm install
```

Create a `.env.local` file in the project root:

```
VITE_TRAVELTIME_APP_ID=your_app_id
VITE_TRAVELTIME_API_KEY=your_api_key
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Project Structure

```
src/
├── components/
│   ├── LocationInput.tsx        # Address search with autocomplete
│   ├── TravelModeSelector.tsx   # Transit / walking toggle
│   ├── MapView.tsx              # Interactive Leaflet map
│   ├── PlacesList.tsx           # Ranked list of meeting spots
│   └── PlaceCard.tsx            # Individual place card
├── services/
│   ├── geocoding.ts             # Nominatim address lookup
│   ├── midpointCalculator.ts    # Optimal midpoint selection
│   ├── placesSearch.ts          # Overpass API queries
│   └── travelTime.ts            # TravelTime API integration
├── types/
│   └── index.ts                 # TypeScript interfaces
├── App.tsx                      # Main application component
└── main.tsx                     # Entry point
```
