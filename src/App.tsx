import { useState, useEffect, useCallback } from 'react';
import { SpaceEvent, DonkiGstEvent } from './types';
import { fetchNearEarthObjects, fetchGeomagneticStorms } from './services/nasaApi';
import { neoToSpaceEvent, kpIndexToVisibility, kpToLatitude } from './utils/astronomy';
import { STATIC_EVENTS } from './data/events';
import { EarthGlobe } from './components/EarthGlobe';
import { EventSidebar } from './components/EventSidebar';
import { Header } from './components/Header';

function gstToSpaceEvent(gst: DonkiGstEvent): SpaceEvent | null {
  const maxKp = Math.max(...(gst.allKpIndex?.map((k) => k.kpIndex) ?? [0]));
  if (maxKp < 3) return null;

  const visibility = kpIndexToVisibility(maxKp);
  const minLat = kpToLatitude(maxKp);

  return {
    id: `gst-${gst.gstID}`,
    type: 'aurora',
    name: `Geomagnetic Storm (Kp ${maxKp})`,
    date: gst.startTime.slice(0, 10),
    description: `Solar wind interaction causing aurora displays. Kp-index: ${maxKp}. Aurora visible from latitudes above ${minLat}°. Look north (or south) for green/purple curtains of light.`,
    visibilityLevel: visibility,
    hemisphere: 'both',
    viewingTip: `Visible from latitudes above ${minLat}°N or below ${minLat}°S. Face toward the pole after dark. Look for green, purple, or red ribbons low on the horizon. Turn off any nearby lights.`,
    lat: minLat,
    lng: 0,
    color: '#34d399',
  };
}

export default function App() {
  const [events, setEvents] = useState<SpaceEvent[]>(STATIC_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<SpaceEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNasaData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [neoData, gstData] = await Promise.allSettled([
        fetchNearEarthObjects(),
        fetchGeomagneticStorms(),
      ]);

      const neoEvents: SpaceEvent[] = [];
      if (neoData.status === 'fulfilled') {
        for (const dayNeos of Object.values(neoData.value.near_earth_objects)) {
          for (const neo of dayNeos) {
            neoEvents.push(neoToSpaceEvent(neo));
          }
        }
      } else {
        setError('NEO data unavailable (DEMO_KEY rate limited). Showing static events.');
      }

      const auroraEvents: SpaceEvent[] = [];
      if (gstData.status === 'fulfilled') {
        for (const gst of gstData.value) {
          const ev = gstToSpaceEvent(gst);
          if (ev) auroraEvents.push(ev);
        }
      }

      setEvents([...STATIC_EVENTS, ...neoEvents, ...auroraEvents]);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch NASA data. Showing static events.');
      setEvents(STATIC_EVENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNasaData();
  }, [loadNasaData]);

  const nakedEyeCount = events.filter((e) => e.visibilityLevel === 'naked_eye').length;

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'radial-gradient(ellipse at 30% 20%, #0a0520 0%, #04040f 60%)',
      overflow: 'hidden',
      position: 'relative',
    }}>
      <Header
        eventCount={events.length}
        nakedEyeCount={nakedEyeCount}
        loading={loading}
        error={error}
      />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', paddingTop: 0 }}>
        <EventSidebar
          events={events}
          selectedEvent={selectedEvent}
          onEventSelect={setSelectedEvent}
        />

        {/* Globe container */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <EarthGlobe
            events={events}
            selectedEvent={selectedEvent}
            onEventClick={(ev) => setSelectedEvent(prev => prev?.id === ev.id ? null : ev)}
          />

          {/* Overlay: globe controls hint */}
          <div style={{
            position: 'absolute',
            bottom: 20, right: 24,
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5,
            pointerEvents: 'none',
          }}>
            {[
              ['Drag', 'Rotate'],
              ['Scroll', 'Zoom'],
              ['Click marker', 'Select event'],
            ].map(([key, val]) => (
              <div key={key} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{
                  fontSize: 10, color: '#4a5275',
                  background: '#1a1a40',
                  padding: '2px 6px', borderRadius: 4,
                  fontFamily: 'Space Mono, monospace',
                }}>
                  {key}
                </span>
                <span style={{ fontSize: 10, color: '#4a5275' }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{
            position: 'absolute',
            bottom: 20, left: 24,
            background: 'rgba(4,4,15,0.75)',
            border: '1px solid #1a1a40',
            borderRadius: 10,
            padding: '10px 14px',
            backdropFilter: 'blur(10px)',
            pointerEvents: 'none',
          }}>
            <div style={{ fontSize: 9, color: '#4a5275', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Marker Legend
            </div>
            {[
              { color: '#a78bfa', label: 'Meteor Shower' },
              { color: '#22d3ee', label: 'Eclipse' },
              { color: '#34d399', label: 'Aurora' },
              { color: '#fbbf24', label: 'Planet Event' },
              { color: '#fb923c', label: 'NEO — Bright' },
              { color: '#ff4444', label: 'NEO — Hazardous' },
              { color: '#60a5fa', label: 'NEO — Faint' },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: color,
                  boxShadow: `0 0 6px ${color}`,
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 11, color: '#8892b0' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
