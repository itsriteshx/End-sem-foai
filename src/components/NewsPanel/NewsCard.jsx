import React, { useState } from 'react';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=80';

function formatDate(str) {
  if (!str) return '—';
  try {
    return new Date(str).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return str; }
}

export default function NewsCard({ article }) {
  const [imgSrc, setImgSrc] = useState(article.urlToImage || PLACEHOLDER);

  return (
    <article className="group flex flex-col rounded-2xl bg-white/3 border border-white/8 overflow-hidden hover:border-white/20 hover:bg-white/5 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300">
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-slate-800">
        <img
          src={imgSrc}
          alt={article.title}
          onError={() => setImgSrc(PLACEHOLDER)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Category badge */}
        {article.category && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm"
            style={{
              backgroundColor: article.category === 'technology' ? '#534AB755' : '#0F6E5655',
              color:           article.category === 'technology' ? '#a5b4fc'   : '#6ee7b7',
              border:          `1px solid ${article.category === 'technology' ? '#534AB788' : '#0F6E5688'}`,
            }}
          >
            {article.category}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 gap-2.5">
        {/* Meta */}
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="text-slate-300 font-semibold truncate max-w-[120px]">
            {article.source?.name || 'Unknown'}
          </span>
          {article.author && (
            <>
              <span className="text-slate-600">·</span>
              <span className="truncate max-w-[100px]">{article.author}</span>
            </>
          )}
          <span className="text-slate-600 ml-auto shrink-0">·</span>
          <time className="text-slate-400 shrink-0">{formatDate(article.publishedAt)}</time>
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-blue-300 transition-colors">
          {article.title}
        </h3>

        {/* Description */}
        {article.description && (
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 flex-1">
            {article.description}
          </p>
        )}

        {/* Read More */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start mt-1 px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-300 hover:text-white text-xs font-semibold transition-all duration-200 active:scale-95"
        >
          Read More
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </a>
      </div>
    </article>
  );
}
