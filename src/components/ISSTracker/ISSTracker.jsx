import React from 'react';
import ISSMapView from '../Charts/ISSMapView';

function StatCard({ label, value, icon, accent = 'blue' }) {
  const accents = {
    blue:   'from-blue-500/10  to-blue-600/5  border-blue-500/20  text-blue-400',
    green:  'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20 text-emerald-400',
    violet: 'from-violet-500/10 to-violet-600/5 border-violet-500/20 text-violet-400',
    amber:  'from-amber-500/10 to-amber-600/5 border-amber-500/20 text-amber-400',
  };
  return (
    <div className={`relative rounded-2xl border bg-gradient-to-br p-4 ${accents[accent]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
          <p className="text-xl font-bold text-white font-mono leading-tight">{value}</p>
        </div>
        <div className="text-2xl opacity-80">{icon}</div>
      </div>
    </div>
  );
}

export default function ISSTracker({
  position, speed, locationName, positionHistory,
  astronauts, positionCount, loading, error, manualRefresh,
}) {
  const latValue = Number.isFinite(position?.lat) ? `${position.lat.toFixed(4)}°` : '—';
  const lonValue = Number.isFinite(position?.lon) ? `${position.lon.toFixed(4)}°` : '—';

  return (
    <section id="tracker" className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            🛸 ISS Live Tracker
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">Refreshes every 15 seconds automatically</p>
        </div>
        <button
          id="iss-refresh-btn"
          onClick={manualRefresh}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-300 hover:text-white text-sm font-semibold transition-all duration-200 active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m0 0a8.001 8.001 0 0115.356 2m.062-7-.062 7M20 20v-5h-.581m0 0a8.001 8.001 0 01-15.357-2m-.062 7 .062-7" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-medium">
          ⚠️ ISS data temporarily unavailable — {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Latitude"
          value={loading ? '—' : latValue}
          icon="🌐"
          accent="blue"
        />
        <StatCard
          label="Longitude"
          value={loading ? '—' : lonValue}
          icon="📍"
          accent="violet"
        />
        <StatCard
          label="Speed"
          value={loading ? '—' : `${speed.toLocaleString()} km/h`}
          icon="⚡"
          accent="amber"
        />
        <StatCard
          label="Positions Tracked"
          value={loading ? '—' : positionCount}
          icon="📡"
          accent="green"
        />
      </div>

      {/* Location */}
      <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/4 border border-white/8">
        <span className="text-xl">🗺️</span>
        <div>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">Nearest Region</p>
          <p className="text-base font-semibold text-white">{locationName}</p>
        </div>
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden border border-white/8 shadow-2xl">
        <ISSMapView currentPosition={position} positionHistory={positionHistory} />
      </div>

      {/* Astronauts */}
      <div className="rounded-2xl bg-white/3 border border-white/8 p-5">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span>👨‍🚀</span> People in Space ({astronauts.length})
        </h3>
        {astronauts.length === 0 ? (
          <p className="text-slate-500 text-sm">Loading astronaut data…</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {astronauts.map((a, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/4 border border-white/6 hover:bg-white/8 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {a.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{a.name}</p>
                  <p className="text-xs text-blue-400 font-medium">{a.craft}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
