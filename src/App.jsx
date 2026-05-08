import React, { useState, useEffect, useMemo } from 'react';
import './App.css';

import Navbar           from './components/Navbar/Navbar';
import ISSTracker       from './components/ISSTracker/ISSTracker';
import NewsPanel        from './components/NewsPanel/NewsPanel';
import SpeedLineChart   from './components/Charts/SpeedLineChart';
import NewsDonutChart   from './components/Charts/NewsDonutChart';
import Chatbot          from './components/Chatbot/Chatbot';
import ToastContainer   from './components/Toast/ToastContainer';

import { useISS }   from './hooks/useISS';
import { useNews }  from './hooks/useNews';
import { useToast } from './hooks/useToast';

export default function App() {
  /* ── Theme ────────────────────────────────────── */
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  /* ── Toast ────────────────────────────────────── */
  const { toasts, toast, dismiss } = useToast();

  /* ── ISS Data ─────────────────────────────────── */
  const {
    position, speed, locationName,
    positionHistory, speedHistory,
    astronauts, positionCount,
    loading: issLoading, error: issError,
    manualRefresh,
  } = useISS();

  // Toast on each ISS update (after first)
  const [issUpdateCount, setIssUpdateCount] = useState(0);
  useEffect(() => {
    if (position) {
      setIssUpdateCount((n) => {
        if (n > 0) toast.info('🛸 ISS position updated', 2500);
        return n + 1;
      });
    }
  }, [position]);

  /* ── News Data ────────────────────────────────── */
  const { articlesByCategory, loading: newsLoading, errors: newsErrors, loadAll, refresh, CATEGORIES } = useNews();
  const [categoryFilter, setCategoryFilter] = useState(null);

  // All articles flat for chatbot context
  const allArticles = useMemo(
    () => Object.values(articlesByCategory).flat(),
    [articlesByCategory]
  );

  /* ── Chatbot context props ────────────────────── */
  const issData = useMemo(() => ({
    position, speed, locationName,
    positionHistory, astronauts,
  }), [position, speed, locationName, positionHistory, astronauts]);

  const newsData = useMemo(() => ({ articles: allArticles }), [allArticles]);

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 dark:bg-[#0d1117] dark:text-slate-100">
      {/* Fixed Navbar */}
      <Navbar isDark={isDark} toggleTheme={toggleTheme} />

      {/* Hero gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-600/8 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full bg-violet-600/6 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full bg-indigo-600/5 blur-3xl" />
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">

        {/* ── ISS Error Banner ─────────────────── */}
        {issError && !issLoading && (
          <div className="mb-6 flex items-center gap-3 px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-medium">
            <span className="text-lg">⚠️</span>
            ISS data temporarily unavailable — retrying every 15s…
          </div>
        )}

        {/* ── 3-column grid on large screens ───── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8">

          {/* ── LEFT COLUMN: ISS Tracker ─────────── */}
          <div className="lg:col-span-2 space-y-6">
            <ISSTracker
              position={position}
              speed={speed}
              locationName={locationName}
              positionHistory={positionHistory}
              astronauts={astronauts}
              positionCount={positionCount}
              loading={issLoading}
              error={issError}
              manualRefresh={manualRefresh}
            />
          </div>

          {/* ── RIGHT COLUMN: Charts sidebar ─────── */}
          <div className="space-y-6">
            {/* Speed Line Chart */}
            <div id="charts" className="rounded-2xl bg-white/3 border border-white/8 p-5">
              <SpeedLineChart speedHistory={speedHistory} />
            </div>

            {/* News Donut Chart */}
            <div className="rounded-2xl bg-white/3 border border-white/8 p-5">
              <NewsDonutChart
                articlesByCategory={articlesByCategory}
                onCategoryFilter={(cat) => setCategoryFilter(cat)}
              />
            </div>

            {/* Quick stats */}
            <div className="rounded-2xl bg-white/3 border border-white/8 p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mission Stats</h3>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Orbital Altitude',   value: '~408 km',         icon: '🚀' },
                  { label: 'Orbital Period',      value: '~92 minutes',     icon: '🔄' },
                  { label: 'Inclination',         value: '51.6°',           icon: '📐' },
                  { label: 'Orbits per day',      value: '~15.5',           icon: '🌍' },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/4">
                    <span className="text-slate-400 flex items-center gap-2"><span>{icon}</span>{label}</span>
                    <span className="text-white font-semibold font-mono text-xs">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── FULL WIDTH: News Panel ─────────────── */}
        <div className="mt-10">
          <NewsPanel
            articlesByCategory={articlesByCategory}
            loading={newsLoading}
            errors={newsErrors}
            loadAll={loadAll}
            refresh={refresh}
            CATEGORIES={CATEGORIES}
            toast={toast}
            categoryFilter={categoryFilter}
            onCategoryFilter={setCategoryFilter}
          />
        </div>
      </main>

      {/* ── Floating Chatbot ───────────────────────── */}
      <div id="chat">
        <Chatbot issData={issData} newsData={newsData} />
      </div>

      {/* ── Toasts ────────────────────────────────── */}
      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
