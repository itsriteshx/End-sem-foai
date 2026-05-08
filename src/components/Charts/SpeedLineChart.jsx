import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function fmt(ts) {
  return new Date(ts).toLocaleTimeString('en-US', { hour12: false });
}

export default function SpeedLineChart({ speedHistory }) {
  const last30 = speedHistory.slice(-30);

  const data = useMemo(() => ({
    labels: last30.map((p) => fmt(p.time)),
    datasets: [
      {
        label: 'Speed (km/h)',
        data: last30.map((p) => p.speed),
        borderColor: '#378ADD',
        backgroundColor: 'rgba(55,138,221,0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: '#378ADD',
        pointBorderColor: '#1e3a5f',
        pointHoverRadius: 6,
        borderWidth: 2.5,
      },
    ],
  }), [last30]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'ISS Speed Over Time',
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
          label: (ctx) => ` ${ctx.parsed.y.toLocaleString()} km/h`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#64748b', font: { size: 10 }, maxTicksLimit: 6 },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#64748b',
          font: { size: 10 },
          callback: (v) => `${(v / 1000).toFixed(0)}k`,
        },
        min: 20000,
        max: 32000,
      },
    },
  }), []);

  if (!last30.length) {
    return (
      <div className="flex items-center justify-center h-[280px] text-slate-500 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500/40 border-t-blue-500 rounded-full animate-spin" />
          Collecting speed data…
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '280px', position: 'relative' }}>
      <Line data={data} options={options} />
    </div>
  );
}
