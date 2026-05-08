import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const CATEGORY_COLORS = {
  technology: '#534AB7',
  science:    '#0F6E56',
  business:   '#C2410C',
  health:     '#0369A1',
  sports:     '#B45309',
  entertainment: '#7C3AED',
};

export default function NewsDonutChart({ articlesByCategory, onCategoryFilter }) {
  const categories = Object.keys(articlesByCategory);
  const counts     = categories.map((c) => (articlesByCategory[c] || []).length);
  const colors     = categories.map((c) => CATEGORY_COLORS[c] || '#6b7280');

  const data = useMemo(() => ({
    labels: categories.map((c) => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [{
      data: counts,
      backgroundColor: colors,
      borderColor: colors.map((c) => c + '44'),
      borderWidth: 2,
      hoverOffset: 8,
    }],
  }), [articlesByCategory]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    animation: { animateScale: true, duration: 600 },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Articles by Category',
        color: '#94a3b8',
        font: { size: 13, weight: '600', family: 'Inter' },
        padding: { bottom: 12 },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed} article${ctx.parsed !== 1 ? 's' : ''}`,
        },
      },
    },
    onClick: (_, elements) => {
      if (elements.length && onCategoryFilter) {
        onCategoryFilter(categories[elements[0].index]);
      }
    },
  }), [categories, onCategoryFilter]);

  const total = counts.reduce((a, b) => a + b, 0);

  if (!categories.length || !total) {
    return (
      <div className="flex items-center justify-center h-[280px] text-slate-500 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-violet-500/40 border-t-violet-500 rounded-full animate-spin" />
          Loading news data…
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ height: '220px', position: 'relative' }}>
        <Doughnut data={data} options={options} />
      </div>
      {/* Custom Legend */}
      <div className="flex flex-wrap justify-center gap-3 mt-3">
        {categories.map((cat, i) => (
          <button
            key={cat}
            onClick={() => onCategoryFilter && onCategoryFilter(cat)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer"
            style={{ backgroundColor: colors[i] + '22', color: colors[i], border: `1px solid ${colors[i]}55` }}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[i] }} />
            {cat.charAt(0).toUpperCase() + cat.slice(1)} ({counts[i]})
          </button>
        ))}
      </div>
    </div>
  );
}
