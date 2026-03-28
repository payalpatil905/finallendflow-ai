import { useMemo, useRef, useState, useEffect } from 'react';
import { sendFinancialChatMessage } from '../services/chatbotService';

const QUICK_RECOMMENDATIONS = [
  'my finance summary',
  'my income is 5000 and expenses are 3200',
  'recommend AAPL 05/01/2024',
  'stock price MSFT',
  'news about AAPL',
  'my income is 7000 and expenses are 5200',
  'recommend MSFT 29/12/2023',
  'stock price AAPL',
  'stock price GOOG',
  'news about MSFT',
  'help me reduce debt fast',
  'create 50/30/20 budget for income 6000',
  'how much emergency fund should i keep?',
  'i am a moderate investor, suggest allocation',
  'should i repay debt first or invest?',
  'how to improve my savings rate monthly?',
  'stock price NVDA',
  'stock price TSLA',
  'news about GOOG',
  'news about NVDA',
  'recommend TSLA 03/15/2024',
  'recommend GOOG 04/10/2024',
  'my income is 8500 and expenses are 6100',
  'my income is 4200 and expenses are 2900',
  'create 50/30/20 budget for income 8500',
  'show conservative allocation plan',
  'show aggressive allocation plan',
  'i have 12000 debt at 18% interest, what should i do?',
  'how can i pay off credit card debt faster?',
  'help me build a 6 month emergency fund plan',
  'how much should i invest monthly for retirement?',
  'compare paying loan early vs investing monthly',
  'how can i cut fixed expenses each month?',
  'how to diversify my stock portfolio?',
  'explain SIP strategy for long term investing',
  'what is a safe debt-to-income ratio?',
  'how should i rebalance my portfolio yearly?'
];

const initialBotMessage = {
  role: 'assistant',
  text: 'Hi! I am your Financial Advisor Bot. Ask me about budgeting, savings, debt planning, or investment basics.',
  suggestions: QUICK_RECOMMENDATIONS
};

export default function FinancialChatbotWidget() {
  const ANIMATION_MS = 220;
  const [isOpen, setIsOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([initialBotMessage]);
  const listRef = useRef(null);

  const BotIcon = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="7" width="16" height="12" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="13" r="1.2" fill="currentColor" />
      <circle cx="15" cy="13" r="1.2" fill="currentColor" />
      <path d="M9 16.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );

  const suggestions = useMemo(() => {
    const lastAssistant = [...messages].reverse().find((msg) => msg.role === 'assistant');
    const serverSuggestions = lastAssistant?.suggestions || [];
    return [...new Set([...serverSuggestions, ...QUICK_RECOMMENDATIONS])];
  }, [messages]);

  useEffect(() => {
    let timer;
    let rafId;

    if (isOpen) {
      setShouldRender(true);
      rafId = requestAnimationFrame(() => setIsVisible(true));
    } else if (shouldRender) {
      setIsVisible(false);
      timer = setTimeout(() => setShouldRender(false), ANIMATION_MS);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timer) clearTimeout(timer);
    };
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen, shouldRender]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map((msg) => ({ role: msg.role, text: msg.text }));
      const data = await sendFinancialChatMessage({ message: trimmed, history });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          suggestions: data.suggestions || []
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Sorry, I could not process that request right now. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {shouldRender && (
        <div
          className={`fixed bottom-24 right-5 z-[100] w-[390px] max-w-[94vw] overflow-hidden rounded-3xl border border-primary/15 bg-white shadow-[0_24px_64px_rgba(17,28,44,0.18)] origin-bottom-right transition-all duration-200 ease-out ${
            isVisible
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-3 scale-95 pointer-events-none'
          }`}
        >
          <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 border border-white/30 flex items-center justify-center">
                <BotIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-sm leading-none">LendFlow Bot</p>
                <p className="text-[11px] opacity-90 mt-1">Finance Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-on-primary text-base leading-none cursor-pointer transition"
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>

          <div ref={listRef} className="h-72 overflow-y-auto hide-scrollbar p-3.5 space-y-3 bg-gradient-to-b from-surface-container-low to-white">
            {messages.map((msg, idx) => (
              <div key={`${msg.role}-${idx}`} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role !== 'user' && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
                    <BotIcon className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-white text-on-surface border border-outline-variant/30 shadow-[0_2px_10px_rgba(17,28,44,0.06)]'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-primary/15 text-primary flex items-center justify-center border border-primary/20 shrink-0 text-[11px] font-bold">
                    You
                  </div>
                )}
              </div>
            ))}
            {loading && <p className="text-xs text-secondary px-1">LendFlow Bot is typing...</p>}
          </div>

          {suggestions.length > 0 && (
            <div className="px-3.5 py-2.5 border-y border-outline-variant/20 bg-surface-container-low/70">
              <p className="text-[10px] text-secondary mb-2 font-semibold tracking-[0.15em]">SUGGESTIONS</p>
              <div className="flex gap-2 overflow-x-auto pb-0.5 hide-scrollbar">
                {suggestions.slice(0, 6).map((item) => (
                  <button
                    key={item}
                    onClick={() => sendMessage(item)}
                    className="inline-flex items-center text-[11px] px-3 py-1.5 rounded-full bg-white text-on-surface border border-outline-variant/35 hover:bg-primary/5 hover:border-primary/40 cursor-pointer transition whitespace-nowrap shrink-0"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3.5 bg-white"
          >
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a finance question..."
                className="flex-1 rounded-xl border border-outline-variant/45 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-primary text-on-primary px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer hover:opacity-90 transition"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={`fixed bottom-5 right-5 z-[100] w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-[0_16px_30px_rgba(0,102,65,0.38)] border border-primary/30 transition-all duration-200 flex items-center justify-center cursor-pointer ${
          isOpen ? 'scale-95' : 'hover:scale-105 active:scale-95'
        }`}
        aria-label="Open financial chatbot"
      >
        <BotIcon className={`w-6 h-6 transition-transform duration-200 ${isOpen ? 'rotate-6' : 'rotate-0'}`} />
      </button>
    </>
  );
}
