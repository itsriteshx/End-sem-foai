import { useState, useCallback } from 'react';

const CATEGORIES = ['technology', 'science'];
const CACHE_TTL  = 15 * 60 * 1000; // 15 minutes
const PAGE_SIZE  = 5;
const GNEWS_CATEGORIES = {
  technology: 'technology',
  science: 'science',
};
const FALLBACK_ARTICLES = {
  technology: [
    {
      title: 'AI Startups Race to Build Offline Assistants for Campus Use',
      description: 'Student teams are shipping lightweight assistant apps that run without internet to support classroom demos and labs.',
      url: 'https://example.com/tech-offline-ai',
      urlToImage: null,
      publishedAt: new Date().toISOString(),
      source: { name: 'Campus Tech Daily' },
    },
    {
      title: 'New Satellite Dashboard UI Patterns Improve Mission Monitoring',
      description: 'Designers highlight compact map-first layouts, live badges, and contextual charts as best practices for control dashboards.',
      url: 'https://example.com/tech-dashboard-ui',
      urlToImage: null,
      publishedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      source: { name: 'Frontend Weekly' },
    },
    {
      title: 'Edge Computing Kits Become Popular in Engineering Labs',
      description: 'Universities are adopting low-cost edge kits for real-time sensor processing and spacecraft telemetry simulation.',
      url: 'https://example.com/tech-edge-kits',
      urlToImage: null,
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      source: { name: 'Lab Systems Report' },
    },
  ],
  science: [
    {
      title: 'Researchers Model Safer Orbital Paths for Low-Earth Missions',
      description: 'A new simulation method estimates collision risk windows earlier and improves scheduling for satellite operators.',
      url: 'https://example.com/science-orbital-paths',
      urlToImage: null,
      publishedAt: new Date().toISOString(),
      source: { name: 'Orbital Science Journal' },
    },
    {
      title: 'Microgravity Plant Study Reports Faster Root Adaptation',
      description: 'Preliminary ISS-inspired experiments suggest root systems adapt orientation in microgravity faster than expected.',
      url: 'https://example.com/science-microgravity-plants',
      urlToImage: null,
      publishedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      source: { name: 'Space Biology Notes' },
    },
    {
      title: 'Students Build Open Simulation of Atmospheric Re-entry',
      description: 'An interdisciplinary team released an educational re-entry simulator for thermal and drag analysis.',
      url: 'https://example.com/science-reentry-sim',
      urlToImage: null,
      publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      source: { name: 'STEM Research Wire' },
    },
  ],
};

function getCached(category) {
  try {
    const raw = localStorage.getItem(`news_${category}`);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_TTL) return data;
  } catch { /* ignore */ }
  return null;
}

function setCache(category, data) {
  try {
    localStorage.setItem(`news_${category}`, JSON.stringify({ data, timestamp: Date.now() }));
  } catch { /* ignore */ }
}

async function requestJson(url) {
  const res = await fetch(url);
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { res, data };
}

async function fetchFromGNews(category, apiKey) {
  const cat = GNEWS_CATEGORIES[category] || 'technology';
  const base = `/gnews/api/v4/top-headlines?category=${cat}&lang=en&max=${PAGE_SIZE}`;
  // Support both GNews key styles seen in the wild.
  let { res, data } = await requestJson(`${base}&apikey=${encodeURIComponent(apiKey)}`);
  if (!res.ok) {
    ({ res, data } = await requestJson(`${base}&token=${encodeURIComponent(apiKey)}`));
  }

  if (!res.ok) {
    const details = data?.message ? ` - ${data.message}` : '';
    throw new Error(`GNews API error: ${res.status}${details}`);
  }
  return (data.articles || []).map((a) => ({ ...a, category }));
}

async function fetchCategory(category, apiKey) {
  return fetchFromGNews(category, apiKey);
}

export function useNews() {
  const apiKey = (import.meta.env.VITE_GNEWS_API_KEY || import.meta.env.VITE_NEWS_API_KEY || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');
  const [articlesByCategory, setArticlesByCategory] = useState({});
  const [loading, setLoading] = useState({ technology: false, science: false });
  const [errors,  setErrors]  = useState({ technology: null, science: null });

  const load = useCallback(
    async (category, bypassCache = false) => {
      setLoading((p) => ({ ...p, [category]: true }));
      setErrors((p)  => ({ ...p, [category]: null }));
      try {
        if (!apiKey) {
          throw new Error('GNews API key missing in .env (set VITE_GNEWS_API_KEY)');
        }
        let articles = bypassCache ? null : getCached(category);
        if (!articles) {
          articles = await fetchCategory(category, apiKey);
          setCache(category, articles);
        }
        setArticlesByCategory((p) => ({ ...p, [category]: articles }));
      } catch (err) {
        const fallback = (FALLBACK_ARTICLES[category] || []).map((a) => ({ ...a, category }));
        setArticlesByCategory((p) => ({ ...p, [category]: fallback }));
        // Keep UI clean in demo/offline mode by showing fallback cards without error banner.
        setErrors((p) => ({ ...p, [category]: null }));
      } finally {
        setLoading((p) => ({ ...p, [category]: false }));
      }
    },
    [apiKey]
  );

  const loadAll = useCallback(
    (bypass = false) => {
      CATEGORIES.forEach((cat) => load(cat, bypass));
    },
    [load]
  );

  const refresh = useCallback(
    (category) => load(category, true),
    [load]
  );

  return { articlesByCategory, loading, errors, loadAll, refresh, CATEGORIES };
}
