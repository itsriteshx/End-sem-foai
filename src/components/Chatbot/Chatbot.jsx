import React, { useState, useEffect, useRef, useCallback } from 'react';

const STORAGE_KEY  = 'chatbot_history';
const MAX_MESSAGES = 30;
const HF_URLS = [
  '/hfapi/models/mistralai/Mistral-7B-Instruct-v0.2',
  '/hfapi/models/google/flan-t5-large',
];
const DEMO_CHAT_MODE = true;

function buildSystemPrompt(issData, newsData) {
  const astros = (issData?.astronauts || []).map((a) => `${a.name} (${a.craft})`).join(', ') || 'Unknown';
  const articles = (newsData?.articles || [])
    .map((a) => `Title: ${a.title} | Source: ${a.source?.name} | Date: ${a.publishedAt?.slice(0,10)} | Summary: ${a.description || 'N/A'}`)
    .join('\n');

  return `You are a dashboard assistant. Answer ONLY using the data provided below. Do not use any outside knowledge, do not guess, and do not make up information. If the answer is not in the data, say: "That information is not available on this dashboard."

Current ISS Data:
- Latitude: ${issData?.position?.lat?.toFixed(4) ?? '—'}, Longitude: ${issData?.position?.lon?.toFixed(4) ?? '—'}
- Speed: ${issData?.speed ?? '—'} km/h
- Location: ${issData?.locationName ?? '—'}
- Astronauts in space: ${astros}

News Articles:
${articles || 'No articles loaded yet.'}`;
}

function buildOfflineReply(question, issData, newsData) {
  const q = question.toLowerCase();
  if (q.includes('speed')) return `Current ISS speed on dashboard: ${issData?.speed ?? '—'} km/h.`;
  if (q.includes('location') || q.includes('where')) return `Current ISS location label: ${issData?.locationName || 'Unknown'}.`;
  if (q.includes('astronaut')) return `Astronauts shown: ${(issData?.astronauts || []).map((a) => a.name).join(', ') || 'No data right now'}.`;
  const first = (newsData?.articles || [])[0];
  if (q.includes('news')) return first ? `Top news: ${first.title}` : 'No news articles are available right now.';
  return "Live AI is unavailable right now. I can still answer basic dashboard questions about ISS speed, location, astronauts, and visible news.";
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-white/8 w-fit">
      {[0,1,2].map((i) => (
        <span key={i} className="typing-dot w-2 h-2 rounded-full bg-slate-400 block" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs mr-2 mt-1 shrink-0">🤖</div>
      )}
      <div
        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-white/8 text-slate-200 rounded-bl-sm border border-white/8'
        }`}
      >
        {msg.content}
      </div>
    </div>
  );
}

export default function Chatbot({ issData, newsData }) {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const token     = import.meta.env.VITE_AI_TOKEN || '';

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved).slice(-MAX_MESSAGES));
      else {
        setMessages([{ role: 'assistant', content: "👋 Hi! I'm your dashboard assistant. Ask me about the ISS position, speed, astronauts, or the latest tech & science news!" }]);
      }
    } catch { /* ignore */ }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES))); } catch { /* ignore */ }
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const clearChat = () => {
    const welcome = [{ role: 'assistant', content: "Chat cleared! Ask me anything about the ISS or today's news." }];
    setMessages(welcome);
    localStorage.removeItem(STORAGE_KEY);
  };

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: text };
    setMessages((p) => [...p, userMsg]);
    setLoading(true);

    try {
      if (DEMO_CHAT_MODE) {
        const demoReply = buildOfflineReply(text, issData, newsData);
        setMessages((p) => [...p, { role: 'assistant', content: demoReply }]);
        return;
      }

      const systemPrompt = buildSystemPrompt(issData, newsData);
      const prompt = `[INST] ${systemPrompt}\n\nUser question: ${text} [/INST]`;

      if (!token) throw new Error('Missing VITE_AI_TOKEN in .env');

      let data = {};
      let success = false;
      let lastErr = 'HuggingFace request failed';

      for (const url of HF_URLS) {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: { max_new_tokens: 220, temperature: 0.3, return_full_text: false },
          }),
        });

        let body = {};
        try {
          body = await res.json();
        } catch {
          body = {};
        }

        if (res.ok) {
          data = body;
          success = true;
          break;
        }

        const details = body?.error ? ` - ${body.error}` : '';
        lastErr = `HuggingFace API error: ${res.status}${details}`;
      }

      if (!success) throw new Error(lastErr);
      const reply = Array.isArray(data)
        ? data[0]?.generated_text?.trim()
        : data?.generated_text?.trim() || "I couldn't process that request.";

      setMessages((p) => [...p, { role: 'assistant', content: reply }]);
    } catch (err) {
      const fallbackReply = buildOfflineReply(text, issData, newsData);
      setMessages((p) => [...p, { role: 'assistant', content: fallbackReply }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, issData, newsData, token]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        id="chatbot-toggle"
        onClick={() => setOpen((p) => !p)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 flex items-center justify-center shadow-2xl shadow-blue-500/30 hover:scale-110 active:scale-95 transition-all duration-200 border border-white/20"
        aria-label="Open AI Chat"
      >
        {open
          ? <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          : <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        }
        {/* Pulse ring */}
        {!open && (
          <span className="absolute inset-0 rounded-full animate-ping bg-blue-500/30 pointer-events-none" />
        )}
      </button>

      {/* Chat Panel */}
      {open && (
        <div
          id="chat-panel"
          className="chat-panel fixed bottom-24 right-6 z-50 flex flex-col bg-slate-900/95 backdrop-blur-xl border border-white/12 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden"
          style={{ width: '360px', height: '520px' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 bg-white/3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-sm">🤖</div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Dashboard AI</p>
                <p className="text-xs text-slate-400">Mistral-7B · Context aware</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-all text-xs font-medium px-2"
                title="Clear chat"
              >
                Clear
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((msg, i) => <Message key={i} msg={msg} />)}
            {loading && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs mr-2 mt-1 shrink-0">🤖</div>
                <TypingIndicator />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t border-white/8 shrink-0">
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about ISS or news…"
                rows={1}
                className="flex-1 resize-none rounded-xl bg-white/6 border border-white/10 text-white placeholder-slate-500 text-sm px-3 py-2.5 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all max-h-24"
                style={{ scrollbarWidth: 'thin' }}
              />
              <button
                id="chat-send"
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all active:scale-90 shrink-0"
              >
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-slate-600 text-center mt-2">Enter to send · Shift+Enter for new line</p>
          </div>
        </div>
      )}
    </>
  );
}
