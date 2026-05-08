import React, { useState, useEffect, useMemo } from 'react';
import NewsCard from './NewsCard';
import SkeletonCard from './SkeletonCard';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'source', label: 'By source A–Z' },
];

function sortArticles(articles, sort) {
  const arr = [...articles];
  if (sort === 'newest') arr.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  if (sort === 'oldest') arr.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
  if (sort === 'source') arr.sort((a, b) => (a.source?.name || '').localeCompare(b.source?.name || ''));
  return arr;
}

export default function NewsPanel({ articlesByCategory, loading, errors, loadAll, refresh, CATEGORIES, toast, categoryFilter, onCategoryFilter }) {
  const [activeTab, setActiveTab] = useState('technology');
  const [search, setSearch]       = useState('');
  const [sort, setSort]           = useState('newest');

  // Load on mount
  useEffect(() => { loadAll(); }, []);

  // Sync with external category filter from donut chart
  useEffect(() => { if (categoryFilter && CATEGORIES.includes(categoryFilter)) setActiveTab(categoryFilter); }, [categoryFilter]);

  const rawArticles = articlesByCategory[activeTab] || [];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const arr = q
      ? rawArticles.filter((a) =>
          (a.title || '').toLowerCase().includes(q) ||
          (a.description || '').toLowerCase().includes(q)
        )
      : rawArticles;
    return sortArticles(arr, sort);
  }, [rawArticles, search, sort]);

  const handleRefresh = async (cat) => {
    await refresh(cat);
    toast.success(`${cat.charAt(0).toUpperCase() + cat.slice(1)} news refreshed ✓`);
  };

  return (
    <section id="news" className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            📰 News Feed
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">Tech & Science headlines — cached for 15 min</p>
        </div>
        <div className="flex gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`refresh-${cat}`}
              onClick={() => handleRefresh(cat)}
              disabled={loading[cat]}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 disabled:opacity-50"
              style={{
                backgroundColor: cat === 'technology' ? '#534AB722' : '#0F6E5622',
                borderColor:     cat === 'technology' ? '#534AB755' : '#0F6E5655',
                color:           cat === 'technology' ? '#a5b4fc'   : '#6ee7b7',
              }}
            >
              {loading[cat] ? '⟳' : '↺'} {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/4 border border-white/8 w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            id={`tab-${cat}`}
            onClick={() => { setActiveTab(cat); onCategoryFilter && onCategoryFilter(cat); }}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              activeTab === cat
                ? 'bg-white/12 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
            {(articlesByCategory[cat] || []).length > 0 && (
              <span className="ml-1.5 text-xs opacity-60">({articlesByCategory[cat].length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="news-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all"
          />
        </div>
        <select
          id="news-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm focus:outline-none focus:border-blue-500/50 cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-slate-900">{o.label}</option>)}
        </select>
      </div>

      {/* Error State */}
      {errors[activeTab] && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          <span>❌ {errors[activeTab]}</span>
          <button
            onClick={() => handleRefresh(activeTab)}
            className="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-200 text-xs font-semibold transition-all"
          >
            Retry
          </button>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading[activeTab] ? (
          [0, 1, 2].map((i) => <SkeletonCard key={i} />)
        ) : filtered.length > 0 ? (
          filtered.map((article, i) => <NewsCard key={i} article={article} />)
        ) : (
          <div className="col-span-2 py-16 text-center text-slate-500">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-medium">No articles found{search ? ` for "${search}"` : ''}.</p>
          </div>
        )}
      </div>
    </section>
  );
}
