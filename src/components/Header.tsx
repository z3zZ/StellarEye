interface HeaderProps {
  eventCount: number;
  nakedEyeCount: number;
  loading: boolean;
  error: string | null;
}

export function Header({ eventCount, nakedEyeCount, loading, error }: HeaderProps) {
  return (
    <header style={{
      position: 'absolute',
      top: 0, left: 0, right: 0,
      zIndex: 10,
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 24,
      background: 'linear-gradient(to bottom, rgba(4,4,15,0.95) 60%, transparent)',
      borderBottom: '1px solid rgba(26,26,64,0.5)',
    }}>
      {/* Logo / title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 36, height: 36,
          background: 'radial-gradient(circle at 35% 35%, #a78bfa, #3b0764)',
          borderRadius: '50%',
          boxShadow: '0 0 20px rgba(167,139,250,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16,
        }}>
          ✦
        </div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', color: '#e8eaf6' }}>
            Cosmos Watch
          </div>
          <div style={{ fontSize: 11, color: '#8892b0', letterSpacing: '0.06em', marginTop: -1 }}>
            NASA Space Event Predictor
          </div>
        </div>
      </div>

      {/* Stats */}
      {!loading && !error && (
        <div style={{ display: 'flex', gap: 20, marginLeft: 8 }}>
          <Stat label="Events Tracked" value={eventCount} color="#60a5fa" />
          <Stat label="Naked Eye" value={nakedEyeCount} color="#34d399" />
        </div>
      )}

      {/* Status */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#8892b0', fontSize: 12 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: '#60a5fa',
              animation: 'pulse 1.5s ease-in-out infinite',
            }} />
            Fetching NASA data…
          </div>
        )}
        {error && (
          <div style={{ fontSize: 11, color: '#fb923c' }}>
            ⚠ {error}
          </div>
        )}
        {!loading && !error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#34d399', fontSize: 11 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#34d399' }} />
            Live NASA Data
          </div>
        )}
      </div>
    </header>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div style={{ fontSize: 19, fontWeight: 700, color, fontFamily: 'Space Mono, monospace', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 10, color: '#8892b0', textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 2 }}>
        {label}
      </div>
    </div>
  );
}
