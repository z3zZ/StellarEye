import { SpaceEvent, EventType } from '../types';

const TYPE_ICON: Record<EventType, string> = {
  neo: '☄',
  meteor_shower: '✦',
  eclipse: '◎',
  aurora: '⬡',
  planet: '◯',
};

const TYPE_LABEL: Record<EventType, string> = {
  neo: 'Near-Earth Object',
  meteor_shower: 'Meteor Shower',
  eclipse: 'Eclipse',
  aurora: 'Aurora',
  planet: 'Planet',
};

const VIS_BADGE: Record<string, { label: string; bg: string; fg: string }> = {
  naked_eye: { label: 'Naked Eye', bg: 'rgba(52,211,153,0.15)', fg: '#34d399' },
  binoculars: { label: 'Binoculars', bg: 'rgba(251,191,36,0.15)', fg: '#fbbf24' },
  telescope: { label: 'Telescope', bg: 'rgba(96,165,250,0.15)', fg: '#60a5fa' },
};

interface EventCardProps {
  event: SpaceEvent;
  isSelected: boolean;
  onClick: () => void;
}

export function EventCard({ event, isSelected, onClick }: EventCardProps) {
  const badge = VIS_BADGE[event.visibilityLevel];
  const daysUntil = Math.ceil(
    (new Date(event.date).getTime() - Date.now()) / 86400000
  );

  return (
    <button
      onClick={onClick}
      style={{
        all: 'unset',
        display: 'block',
        width: '100%',
        cursor: 'pointer',
        background: isSelected ? 'rgba(22,22,60,0.9)' : 'rgba(16,16,42,0.6)',
        border: `1px solid ${isSelected ? event.color + '60' : '#1a1a40'}`,
        borderLeft: `3px solid ${isSelected ? event.color : 'transparent'}`,
        borderRadius: 10,
        padding: '12px 14px',
        marginBottom: 8,
        transition: 'all 0.2s ease',
        boxShadow: isSelected ? `0 0 20px ${event.color}22` : 'none',
        animation: 'fadeIn 0.3s ease',
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLElement).style.background = 'rgba(20,20,50,0.8)';
          (e.currentTarget as HTMLElement).style.borderColor = event.color + '40';
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLElement).style.background = 'rgba(16,16,42,0.6)';
          (e.currentTarget as HTMLElement).style.borderColor = '#1a1a40';
        }
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8, flexShrink: 0,
          background: event.color + '22',
          border: `1px solid ${event.color}44`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, color: event.color,
        }}>
          {TYPE_ICON[event.type]}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600, color: '#e8eaf6',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {event.name}
          </div>
          <div style={{ fontSize: 11, color: '#8892b0', marginTop: 2 }}>
            {TYPE_LABEL[event.type]}
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: '#8892b0' }}>
            {daysUntil === 0 ? 'Today' : daysUntil < 0 ? `${Math.abs(daysUntil)}d ago` : `in ${daysUntil}d`}
          </div>
          {event.isHazardous && (
            <div style={{
              fontSize: 9, fontWeight: 700, color: '#ff4444',
              background: 'rgba(255,68,68,0.15)', borderRadius: 4,
              padding: '1px 5px', marginTop: 2, letterSpacing: '0.05em',
            }}>
              PHA
            </div>
          )}
        </div>
      </div>

      {/* Date and badges row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{
          fontFamily: 'Space Mono, monospace',
          fontSize: 11, color: '#8892b0',
        }}>
          {event.date}
          {event.endDate && event.endDate !== event.date ? `–${event.endDate.slice(5)}` : ''}
        </span>

        <span style={{ flex: 1 }} />

        <span style={{
          fontSize: 10, fontWeight: 600,
          background: badge.bg,
          color: badge.fg,
          borderRadius: 20, padding: '2px 8px',
          letterSpacing: '0.02em',
        }}>
          {badge.label}
        </span>

        {event.magnitude !== undefined && (
          <span style={{
            fontSize: 10, color: '#8892b0',
            fontFamily: 'Space Mono, monospace',
          }}>
            mag {event.magnitude}
          </span>
        )}
      </div>

      {/* NEO specific: miss distance */}
      {event.type === 'neo' && event.missDistance && (
        <div style={{
          marginTop: 8, paddingTop: 8,
          borderTop: '1px solid #1a1a40',
          display: 'flex', gap: 16,
        }}>
          <div>
            <div style={{ fontSize: 9, color: '#4a5275', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Miss Distance</div>
            <div style={{ fontSize: 12, color: '#e8eaf6', fontFamily: 'Space Mono, monospace', marginTop: 1 }}>
              {event.missDistance.lunar} LD
            </div>
          </div>
          {event.velocity && (
            <div>
              <div style={{ fontSize: 9, color: '#4a5275', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Velocity</div>
              <div style={{ fontSize: 11, color: '#e8eaf6', fontFamily: 'Space Mono, monospace', marginTop: 1 }}>
                {parseInt(event.velocity).toLocaleString()} km/h
              </div>
            </div>
          )}
        </div>
      )}
    </button>
  );
}
