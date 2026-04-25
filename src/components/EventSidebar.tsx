import { useState } from 'react';
import { SpaceEvent, EventType } from '../types';
import { EventCard } from './EventCard';

type FilterType = EventType | 'all';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'neo', label: '☄ NEO' },
  { key: 'meteor_shower', label: '✦ Meteors' },
  { key: 'eclipse', label: '◎ Eclipses' },
  { key: 'planet', label: '◯ Planets' },
  { key: 'aurora', label: '⬡ Aurora' },
];

interface EventSidebarProps {
  events: SpaceEvent[];
  selectedEvent: SpaceEvent | null;
  onEventSelect: (event: SpaceEvent | null) => void;
}

export function EventSidebar({ events, selectedEvent, onEventSelect }: EventSidebarProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = events.filter((ev) => filter === 'all' || ev.type === filter);
  const sorted = [...filtered].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <aside style={{
      width: 340,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(4,4,15,0.92)',
      borderRight: '1px solid #1a1a40',
      backdropFilter: 'blur(16px)',
      zIndex: 5,
      flexShrink: 0,
    }}>
      {/* Filters */}
      <div style={{
        padding: '80px 16px 12px',
        borderBottom: '1px solid #1a1a40',
      }}>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 6,
        }}>
          {FILTERS.map(({ key, label }) => {
            const count = key === 'all' ? events.length : events.filter((e) => e.type === key).length;
            if (key !== 'all' && count === 0) return null;
            const active = filter === key;
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: active ? 600 : 400,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: active ? 'rgba(167,139,250,0.2)' : 'rgba(26,26,64,0.5)',
                  border: `1px solid ${active ? '#a78bfa66' : '#1a1a40'}`,
                  color: active ? '#a78bfa' : '#8892b0',
                  transition: 'all 0.15s ease',
                }}
              >
                {label}
                <span style={{
                  marginLeft: 5, fontSize: 10,
                  color: active ? '#a78bfa' : '#4a5275',
                  fontFamily: 'Space Mono, monospace',
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Event list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
        {sorted.length === 0 ? (
          <div style={{
            padding: '40px 0', textAlign: 'center',
            color: '#4a5275', fontSize: 13,
          }}>
            No events in this category
          </div>
        ) : (
          sorted.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              isSelected={selectedEvent?.id === ev.id}
              onClick={() => onEventSelect(selectedEvent?.id === ev.id ? null : ev)}
            />
          ))
        )}
      </div>

      {/* Selected event details */}
      {selectedEvent && (
        <div style={{
          borderTop: '1px solid #1a1a40',
          padding: '14px 16px',
          background: 'rgba(10,10,30,0.8)',
          animation: 'fadeIn 0.25s ease',
          maxHeight: '45%',
          overflowY: 'auto',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: 10,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: selectedEvent.color }}>
              Event Details
            </div>
            <button
              onClick={() => onEventSelect(null)}
              style={{
                all: 'unset', cursor: 'pointer',
                color: '#4a5275', fontSize: 16, lineHeight: 1,
                padding: '2px 6px',
                borderRadius: 4,
              }}
            >
              ×
            </button>
          </div>

          <div style={{ fontSize: 12, color: '#c4cde4', lineHeight: 1.6, marginBottom: 10 }}>
            {selectedEvent.description}
          </div>

          {selectedEvent.viewingTip && (
            <div style={{
              background: 'rgba(167,139,250,0.08)',
              border: '1px solid rgba(167,139,250,0.2)',
              borderRadius: 8, padding: '10px 12px',
              marginBottom: 10,
            }}>
              <div style={{
                fontSize: 9, color: '#a78bfa', textTransform: 'uppercase',
                letterSpacing: '0.1em', fontWeight: 600, marginBottom: 5,
              }}>
                Viewing Tip
              </div>
              <div style={{ fontSize: 11, color: '#c4cde4', lineHeight: 1.5 }}>
                {selectedEvent.viewingTip}
              </div>
            </div>
          )}

          {/* Key metrics */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {selectedEvent.hemisphere && (
              <Metric label="Hemisphere" value={selectedEvent.hemisphere === 'both' ? 'Global' : selectedEvent.hemisphere === 'north' ? 'Northern' : 'Southern'} />
            )}
            {selectedEvent.magnitude !== undefined && (
              <Metric label="Magnitude" value={String(selectedEvent.magnitude)} mono />
            )}
            {selectedEvent.missDistance && (
              <>
                <Metric label="Miss Distance" value={`${selectedEvent.missDistance.lunar} LD`} mono />
                <Metric label="Km" value={selectedEvent.missDistance.km} mono />
              </>
            )}
          </div>

        </div>
      )}

      {/* Footer */}
      <div style={{
        padding: '10px 16px',
        borderTop: '1px solid #1a1a40',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 10, color: '#2a2a60' }}>
          Data: NASA NeoWs · DONKI
        </span>
        <span style={{ fontSize: 10, color: '#2a2a60', fontFamily: 'Space Mono, monospace' }}>
          {new Date().toISOString().slice(0, 10)}
        </span>
      </div>
    </aside>
  );
}

function Metric({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{
      background: 'rgba(26,26,64,0.5)',
      borderRadius: 6, padding: '6px 10px',
    }}>
      <div style={{ fontSize: 9, color: '#4a5275', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </div>
      <div style={{
        fontSize: 12, color: '#e8eaf6', marginTop: 2,
        fontFamily: mono ? 'Space Mono, monospace' : 'inherit',
      }}>
        {value}
      </div>
    </div>
  );
}
