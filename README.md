# Cosmos Watch

An interactive 3D space-event tracker built with React, Three.js, and the NASA public APIs. Spin a textured Earth globe and explore upcoming meteor showers, eclipses, near-Earth asteroid flybys, aurora events, and planetary oppositions — all plotted as glowing markers in real time.

![Cosmos Watch screenshot](https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg)

## Features

- **3D Earth Globe** — photorealistic texture with rotating cloud layer and atmospheric glow (React Three Fiber + Three.js)
- **Live NASA Data** — Near-Earth Objects from [NeoWs](https://api.nasa.gov/#NeoWs) and geomagnetic storms from [DONKI](https://api.nasa.gov/#DONKI), refreshed on every load
- **Curated 2026 Events** — hand-picked meteor showers, eclipses, and planetary oppositions as a static baseline
- **Event Sidebar** — filterable, date-sorted list with visibility badge (naked eye / binoculars / telescope), countdown, and NEO miss-distance stats
- **Interactive Markers** — pulsing glowing spheres; hover for tooltip, click to highlight and show full details
- **Hazardous Asteroid Callout** — potentially hazardous asteroids (PHA) flagged in red with a PHA badge
- **Fallback Earth** — if textures fail to load a simple colored sphere is shown instead

## Tech Stack

| Layer | Library |
|---|---|
| UI | React 18, TypeScript |
| 3D | Three.js, @react-three/fiber, @react-three/drei |
| Data fetching | Axios |
| Date utilities | date-fns |
| Build | Vite 5 |

## Getting Started

### Prerequisites

- Node.js ≥ 18
- A free [NASA API key](https://api.nasa.gov) (optional — works without one via `DEMO_KEY`, but rate limits apply)

### Installation

```bash
git clone https://github.com/your-username/cosmos-watch.git
cd cosmos-watch
npm install
```

### Environment Variables

Copy the example env file and add your API key:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_NASA_API_KEY=your_nasa_api_key_here
```

If you skip this step the app will still run using NASA's public `DEMO_KEY` — you may hit rate limits and see a warning banner.

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── EarthGlobe.tsx    # Three.js canvas, Earth mesh, event markers
│   ├── EventCard.tsx     # Sidebar event list item
│   ├── EventSidebar.tsx  # Filterable sidebar + detail panel
│   └── Header.tsx        # Top bar with stats and live-data status
├── data/
│   └── events.ts         # Curated 2026 astronomical events
├── services/
│   └── nasaApi.ts        # NASA NeoWs + DONKI API calls
├── types/
│   └── index.ts          # Shared TypeScript types
├── utils/
│   └── astronomy.ts      # Magnitude/visibility calculations, lat-lng → 3D vector
├── App.tsx               # Root component, data orchestration
├── main.tsx              # React entry point
└── index.css             # Global styles and CSS variables
```

## NASA API Usage

The app calls two endpoints:

| Endpoint | Data | Docs |
|---|---|---|
| `GET /neo/rest/v1/feed` | Near-Earth Objects for the next 7 days | [NeoWs](https://api.nasa.gov/#NeoWs) |
| `GET /DONKI/GST` | Geomagnetic storm events for the next 30 days | [DONKI](https://api.nasa.gov/#DONKI) |

Both calls are fire-and-forget — if either fails the app falls back to the static event list.

## License

MIT
