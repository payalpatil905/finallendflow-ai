const { intentLibrary } = require('./financialKnowledgeBase');
const Finance = require('../../models/Finance');
const fs = require('fs');
const path = require('path');
const https = require('https');

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'to', 'in', 'on', 'at', 'of', 'i', 'you', 'me', 'my', 'is', 'are', 'am', 'do', 'can'
]);

const QUICK_SUGGESTIONS = [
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

const NON_FINANCE_REDIRECTS = [
  'I am your finance buddy 💸 I stay focused on money topics. You can tell me your income and expenses (example: "my income is 5000 and expenses are 3200") and I will get the work done. Or tap a suggestion below.',
  'Nice question 😄 I only handle finance here. Tell me your income and monthly expenses, and I will calculate savings and give a plan. You can also pick a suggestion below.',
  'Let\'s make this profitable 📈 Share your income details and I can instantly build a budget snapshot for you. Or choose one of the suggestions below to continue.',
  'I can\'t help with that directly, but I can help you grow your money. Try: "my income is 7000 and expenses are 5200" or tap a suggestion below.'
];

let csvCache = null;

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data);
        } else {
          reject(new Error(`Request failed with status ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(7000, () => {
      req.destroy(new Error('Request timeout'));
    });
  });
}

function httpPostJson(urlString, headers = {}, body = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const payload = JSON.stringify(body);

    const req = https.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || 443,
        path: `${url.pathname}${url.search}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          ...headers
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`Request failed with status ${res.statusCode}: ${data}`));
          }
        });
      }
    );

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy(new Error('Request timeout'));
    });
    req.write(payload);
    req.end();
  });
}

function cosineSimilarity(vecA = [], vecB = []) {
  if (vecA.length !== vecB.length || !vecA.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function parseTickerHistoryCSV(csvContent) {
  const lines = csvContent.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];

  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(';');
    if (cols.length < 8) continue;

    rows.push({
      date: cols[0],
      open: Number(cols[1]),
      high: Number(cols[2]),
      low: Number(cols[3]),
      close: Number(cols[4]),
      ticker: String(cols[7] || '').toUpperCase()
    });
  }

  return rows.filter((r) => Number.isFinite(r.open) && Number.isFinite(r.high) && Number.isFinite(r.low) && Number.isFinite(r.close) && r.ticker);
}

function loadTickerHistory() {
  if (Array.isArray(csvCache)) return csvCache;

  const candidates = [
    path.resolve(process.cwd(), 'data/ticker_history.csv'),
    path.resolve(process.cwd(), '../Financial-Chatbot/Data/ticker_history.csv'),
    path.resolve(__dirname, '../../data/ticker_history.csv'),
    path.resolve(__dirname, '../../../../Financial-Chatbot/Data/ticker_history.csv')
  ];

  for (const csvPath of candidates) {
    if (fs.existsSync(csvPath)) {
      const content = fs.readFileSync(csvPath, 'utf8');
      csvCache = parseTickerHistoryCSV(content);
      return csvCache;
    }
  }

  csvCache = [];
  return csvCache;
}

function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s$.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text = '') {
  return normalizeText(text)
    .split(' ')
    .filter((token) => token && !STOP_WORDS.has(token));
}

function similarityScore(inputTokens, patternTokens) {
  if (!inputTokens.length || !patternTokens.length) return 0;

  const inputSet = new Set(inputTokens);
  const patternSet = new Set(patternTokens);

  let overlap = 0;
  patternSet.forEach((token) => {
    if (inputSet.has(token)) overlap += 1;
  });

  return overlap / Math.max(patternSet.size, 1);
}

function getBestIntent(userMessage) {
  const inputTokens = tokenize(userMessage);
  let best = { intent: null, score: 0 };

  for (const intent of intentLibrary) {
    for (const pattern of intent.patterns) {
      const score = similarityScore(inputTokens, tokenize(pattern));
      if (score > best.score) {
        best = { intent, score };
      }
    }
  }

  return best.score >= 0.34 ? best.intent : null;
}

function extractNumbers(message = '') {
  const matches = String(message).match(/-?\d+(?:\.\d+)?/g) || [];
  return matches.map(Number).filter((value) => Number.isFinite(value));
}

function extractDateMMDDYYYY(message = '') {
  const match = String(message).match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  if (!match) return null;

  const a = Number(match[1]);
  const b = Number(match[2]);
  const year = Number(match[3]);

  // MM/DD/YYYY
  if (a >= 1 && a <= 12 && b >= 1 && b <= 31) {
    return `${String(a).padStart(2, '0')}/${String(b).padStart(2, '0')}/${year}`;
  }

  // DD/MM/YYYY -> normalize to MM/DD/YYYY
  if (a >= 1 && a <= 31 && b >= 1 && b <= 12) {
    return `${String(b).padStart(2, '0')}/${String(a).padStart(2, '0')}/${year}`;
  }

  return null;
}

function extractTicker(message = '') {
  const text = String(message);
  const contextual = text.match(/(?:stock\s+(?:price|quote)\s+|price\s+of\s+|quote\s+for\s+|news\s+about\s+|recommend(?:ation)?(?:\s+for)?\s+|ticker\s+|symbol\s+)([a-zA-Z]{1,5})\b/i);
  if (contextual?.[1]) return contextual[1].toUpperCase();

  const tokens = text
    .replace(/[^a-zA-Z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const blacklist = new Set([
    'I', 'A', 'THE', 'AND', 'FOR', 'WITH', 'FROM', 'STOCK', 'PRICE', 'QUOTE', 'NEWS', 'RECOMMEND', 'RECOMMENDATION', 'ABOUT', 'SHOW', 'LIVE',
    'THIS', 'THAT', 'THESE', 'THOSE', 'SAFE', 'SAFELY', 'ANALYZE', 'ANALYSIS', 'HOW', 'WHAT', 'WHEN', 'WHY', 'WHICH', 'WHO', 'SHOULD', 'WOULD', 'COULD',
    'RISK', 'PROFILE', 'MODERATE', 'CONSERVATIVE', 'AGGRESSIVE', 'SUITABLE', 'ALLOCATION'
  ]);
  const candidate = [...tokens]
    .reverse()
    .find((t) => t.length >= 3 && t.length <= 5 && /^[a-zA-Z]+$/.test(t) && !blacklist.has(t.toUpperCase()));
  return candidate ? candidate.toUpperCase() : null;
}

function monthName(month) {
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Math.max(0, Math.min(11, Number(month) - 1))] || 'Unknown';
}

function isFinanceRelated(message = '') {
  const text = normalizeText(message);
  const financeKeywords = [
    'finance', 'financial', 'budget', 'income', 'expense', 'spending', 'saving', 'savings', 'debt', 'loan', 'credit',
    'interest', 'invest', 'investment', 'portfolio', 'stock', 'market', 'etf', 'mutual fund', 'cash flow', 'tax', 'retirement', 'yahoo',
    'risk profile', 'risk', 'moderate', 'conservative', 'aggressive', 'allocation', 'suitable'
  ];

  // Explicit stock-flow intents should be treated as finance even if generic keywords are missing.
  // Example: "recommend AAPL 05/01/2024".
  const looksLikeStockIntent = /\b(recommend|recommendation|predict|historical|quote|price|news|ticker|symbol)\b/i.test(text);
  const hasTickerOrDate = Boolean(extractTicker(message)) || Boolean(extractDateMMDDYYYY(message));
  if (looksLikeStockIntent && hasTickerOrDate) {
    return true;
  }

  // Stock suitability + risk profile queries should always count as finance.
  // Example: "is AAPL suitable for moderate risk profile?"
  const looksLikeSuitabilityQuery = /\b(suitable|fit|good|okay|safe|risk profile|allocation|moderate|conservative|aggressive)\b/i.test(text);
  if (looksLikeSuitabilityQuery && hasTickerOrDate) {
    return true;
  }

  return financeKeywords.some((keyword) => text.includes(keyword));
}

function isPlatformGeneralQuery(message = '') {
  const text = normalizeText(message);
  return /(lendflow|platform|website|app|dashboard|overview|simulator|report|login|register|sign in|sign up|how to use|features?|what do you do|about (?:this|the) (?:app|platform|website))/i.test(text);
}

function toFinanceSafePrompt(message = '') {
  return [
    'The following user message is pre-validated as in-domain for LendFlow (finance, greetings, or product/platform guidance).',
    'Answer briefly and helpfully. Keep guidance focused on finance or LendFlow product usage.',
    'Use conversation context to continue the same thread when possible (for example, keep the same stock ticker/date if the user says "this stock").',
    'Return plain text only. Do not use markdown symbols like *, **, -, or bullet formatting.',
    `User message: ${message}`
  ].join(' ');
}

function mapHistoryToLLMMessages(history = []) {
  return history
    .slice(-8)
    .map((item) => {
      const role = item.role === 'assistant' ? 'assistant' : 'user';
      return { role, content: String(item.text || '') };
    })
    .filter((msg) => msg.content.trim());
}

function sanitizeLLMReply(text = '') {
  const raw = String(text || '').trim();
  if (!raw) return '';

  return raw
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```/g, '').trim())
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function callOpenAIFinance(history = [], userMessage = '') {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const messages = [
    {
      role: 'system',
      content: 'You are the LendFlow assistant. You may answer only: (1) finance topics, (2) greetings, and (3) LendFlow product/platform usage questions. Refuse everything else. Keep answers concise and practical. Continue context from prior turns instead of giving unrelated standalone replies.'
    },
    ...mapHistoryToLLMMessages(history),
    {
      role: 'user',
      content: toFinanceSafePrompt(userMessage)
    }
  ];

  const raw = await httpPostJson(
    'https://api.openai.com/v1/chat/completions',
    { Authorization: `Bearer ${apiKey}` },
    { model, messages, temperature: 0.3 }
  );

  const data = JSON.parse(raw);
  const text = sanitizeLLMReply(data?.choices?.[0]?.message?.content);
  return text || null;
}

async function callGeminiFinance(history = [], userMessage = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const configuredModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const modelCandidates = [...new Set([
    configuredModel,
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-1.5-flash'
  ])];
  const historyLines = mapHistoryToLLMMessages(history)
    .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
    .join('\n');

  const prompt = [
    'You are the LendFlow assistant. Reply only on finance topics, greetings, or LendFlow product/platform usage questions. Refuse anything else. Continue context from prior turns when the user refers to previous entities like "this stock".',
    historyLines ? `Conversation:\n${historyLines}` : '',
    `Current user message (finance-safe transformed): ${toFinanceSafePrompt(userMessage)}`
  ].filter(Boolean).join('\n\n');

  for (const model of modelCandidates) {
    try {
      const raw = await httpPostJson(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {},
        {
          generationConfig: { temperature: 0.3 },
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        }
      );

      const data = JSON.parse(raw);
      const text = sanitizeLLMReply(data?.candidates?.[0]?.content?.parts?.[0]?.text);
      if (text) return text;
    } catch (error) {
      // try next Gemini model candidate
    }
  }

  return null;
}

async function getLLMFinanceReply(history = [], userMessage = '') {
  const preferredProvider = String(process.env.LLM_PROVIDER || '').trim().toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

  const order = preferredProvider === 'gemini'
    ? ['gemini', 'openai']
    : preferredProvider === 'openai'
      ? ['openai', 'gemini']
      : hasGemini
        ? ['gemini', 'openai']
        : ['openai', 'gemini'];

  for (const provider of order) {
    if (provider === 'gemini') {
      if (!hasGemini) continue;
      try {
        const geminiReply = await callGeminiFinance(history, userMessage);
        if (geminiReply) return geminiReply;
      } catch (error) {
        // try next provider
      }
      continue;
    }

    if (!hasOpenAI) continue;
    try {
      const openAIReply = await callOpenAIFinance(history, userMessage);
      if (openAIReply) return openAIReply;
    } catch (error) {
      // try next provider
    }
  }

  return null;
}

function asksForStockQuote(message = '') {
  return /\b(stock\s+(price|quote|value)|live\s+stock|current\s+stock|share\s+price|price\s+of|quote\s+for|market\s+price|ticker|valuation|stock\s+ticker|stock\s+symbol)\b/i.test(message);
}

function asksForNews(message = '') {
  return /news|headline|article|yahoo/i.test(message);
}

function asksForStockRecommendation(message = '') {
  return /recommend|recommendation|predict|historical|similar date|suitable for|risk profile/i.test(message);
}

async function getUserFinanceSummary(userId) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const summary = await Finance.aggregate([
    {
      $match: {
        user: userId,
        month,
        year
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' }
      }
    }
  ]);

  const expenseBreakdown = await Finance.aggregate([
    {
      $match: {
        user: userId,
        month,
        year,
        type: 'expense'
      }
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { total: -1 } }
  ]);

  let income = 0;
  let expense = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let avgIncome = 0;
  let avgExpense = 0;

  summary.forEach((item) => {
    if (item._id === 'income') {
      income = item.total;
      incomeCount = item.count;
      avgIncome = item.avgAmount || 0;
    }
    if (item._id === 'expense') {
      expense = item.total;
      expenseCount = item.count;
      avgExpense = item.avgAmount || 0;
    }
  });

  if (incomeCount === 0 && expenseCount === 0) {
    return {
      reply: `I checked your ${monthName(month)} ${year} finance profile and found no entries yet. Add income/expense records first so I can evaluate your savings rate, category-wise spending concentration, and monthly cash-flow health.`,
      suggestions: ['my income is 5000 and expenses are 3200', 'create 50/30/20 budget for income 6000', 'How can I improve savings rate?'],
      meta: { month, year, income: 0, expense: 0, savings: 0, savingsRate: 0, savingsScore: 0 }
    };
  }

  const savings = income - expense;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;
  const expenseToIncome = income > 0 ? (expense / income) * 100 : 0;
  const savingsScore = Math.max(0, Math.min(100, Math.round((savingsRate / 30) * 100)));

  const topExpense = expenseBreakdown[0] || null;
  const topExpenseShare = topExpense && expense > 0 ? (topExpense.total / expense) * 100 : 0;

  let profileLabel = 'balanced';
  if (savingsRate >= 30) profileLabel = 'strong saver';
  else if (savingsRate >= 20) profileLabel = 'healthy saver';
  else if (savingsRate >= 10) profileLabel = 'improving saver';
  else if (savingsRate >= 0) profileLabel = 'tight cashflow';
  else profileLabel = 'deficit risk';

  const riskFlags = [];
  if (savings < 0) riskFlags.push('monthly deficit');
  if (topExpenseShare >= 45) riskFlags.push(`expense concentration in ${topExpense._id}`);
  if (expenseToIncome >= 90) riskFlags.push('very high expense-to-income ratio');

  const topCategoriesText = expenseBreakdown
    .slice(0, 3)
    .map((item) => {
      const share = expense > 0 ? (item.total / expense) * 100 : 0;
      return `${item._id}: ${item.total.toFixed(2)} (${share.toFixed(1)}%)`;
    })
    .join(', ');

  const guidance = savings < 0
    ? 'You are overspending against income. Prioritize fixed-cost cuts and pause non-essential discretionary spending this month.'
    : savingsRate < 20
      ? 'Your savings rate is below a healthy target. Try auto-saving first and cap variable categories weekly.'
      : 'Your profile looks stable. Continue diversified saving/investing and review category drift monthly.';

  return {
    reply: `Your ${monthName(month)} ${year} finance profile (${profileLabel}): income ${income.toFixed(2)} across ${incomeCount} entries (avg ${avgIncome.toFixed(2)}), expense ${expense.toFixed(2)} across ${expenseCount} entries (avg ${avgExpense.toFixed(2)}), savings ${savings.toFixed(2)}, savings rate ${savingsRate.toFixed(1)}%, expense-to-income ${expenseToIncome.toFixed(1)}%, savings score ${savingsScore}/100. Top expense categories: ${topCategoriesText || 'none'}. Risk flags: ${riskFlags.length ? riskFlags.join(', ') : 'none'}. ${guidance}`,
    suggestions: ['Show my top expense categories', 'How can I improve savings rate?', 'Create a budget target for next month'],
    meta: {
      month,
      year,
      income,
      expense,
      savings,
      incomeCount,
      expenseCount,
      avgIncome,
      avgExpense,
      savingsRate: Number(savingsRate.toFixed(1)),
      expenseToIncome: Number(expenseToIncome.toFixed(1)),
      savingsScore,
      topExpenseCategory: topExpense?._id || null,
      topExpenseShare: Number(topExpenseShare.toFixed(1)),
      riskFlags
    }
  };
}

async function getYahooQuoteResponse(message = '') {
  const ticker = extractTicker(message);
  if (!ticker) return null;

  const asksForStockData = asksForStockQuote(message);
  if (!asksForStockData) return null;

  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(ticker)}`;
  const raw = await httpGet(url);
  const json = JSON.parse(raw);
  const quote = json?.quoteResponse?.result?.[0];

  if (!quote) {
    return {
      reply: `I could not find live market data for ticker ${ticker}. Please verify the symbol and try again.`,
      suggestions: ['Try AAPL stock price', 'Try MSFT stock quote']
    };
  }

  const price = Number(quote.regularMarketPrice || 0);
  const dayChange = Number(quote.regularMarketChangePercent || 0);
  const dayRange = `${quote.regularMarketDayLow ?? 'N/A'} - ${quote.regularMarketDayHigh ?? 'N/A'}`;

  return {
    reply: `${ticker} live snapshot: price ${price.toFixed(2)}, day change ${dayChange.toFixed(2)}%, day range ${dayRange}.`,
    suggestions: [`Stock recommendation for ${ticker}`, `News about ${ticker}`, 'How to analyze this stock safely?']
  };
}

async function getStooqQuoteResponse(message = '') {
  const ticker = extractTicker(message);
  if (!ticker) return null;

  const asksForStockData = asksForStockQuote(message);
  if (!asksForStockData) return null;

  const url = `https://stooq.com/q/l/?s=${encodeURIComponent(ticker.toLowerCase())}.us&i=d`;
  const raw = await httpGet(url);
  const line = String(raw || '').trim();
  if (!line) return null;

  const parts = line.split(',').map((v) => String(v || '').trim());
  if (parts.length < 8) return null;

  const symbol = parts[0] || `${ticker}.US`;
  const date = parts[1] || 'N/A';
  const open = Number(parts[3] || 0);
  const high = Number(parts[4] || 0);
  const low = Number(parts[5] || 0);
  const close = Number(parts[6] || 0);
  const volume = Number(parts[7] || 0);

  if (!Number.isFinite(close) || close <= 0) return null;

  const dayChangePct = open > 0 ? ((close - open) / open) * 100 : 0;
  const cleanSymbol = symbol.replace('.US', '').toUpperCase();

  return {
    reply: `${cleanSymbol} live snapshot (source: Stooq): price ${close.toFixed(2)}, day change ${dayChangePct.toFixed(2)}%, day range ${low.toFixed(2)} - ${high.toFixed(2)}, volume ${Number.isFinite(volume) ? Math.round(volume) : 'N/A'}, date ${date}.`,
    suggestions: [`news about ${cleanSymbol}`, `recommend ${cleanSymbol} 05/01/2024`, 'how to analyze this stock safely?']
  };
}

function getStockRecommendationFromCSV(message = '') {
  const asksRecommendation = /recommend|similar date|stock recommendation|predict|historical/i.test(message);
  if (!asksRecommendation) return null;

  const ticker = extractTicker(message);
  const date = extractDateMMDDYYYY(message);
  if (!ticker || !date) return null;

  const rows = loadTickerHistory();
  if (!rows.length) {
    return null;
  }

  const tickerRows = rows.filter((r) => r.ticker === ticker);
  const target = tickerRows.find((r) => r.date === date);

  if (!target) {
    return null;
  }

  const targetVector = [target.open, target.high, target.low, target.close];

  const scored = tickerRows
    .filter((r) => r.date !== date)
    .map((r) => ({
      ...r,
      score: cosineSimilarity(targetVector, [r.open, r.high, r.low, r.close])
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const recText = scored
    .map((r, idx) => `${idx + 1}) ${r.date} (close ${r.close.toFixed(2)}, similarity ${(r.score * 100).toFixed(1)}%)`)
    .join(' | ');

  return {
    reply: `Historical recommendations for ${ticker} using OHLC similarity to ${date}: ${recText}`,
    suggestions: [`News about ${ticker}`, `Live quote ${ticker}`, 'How should I validate these recommendations?']
  };
}

function parseUSDateToTimestamp(dateStr = '') {
  const match = String(dateStr).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return 0;
  const [, mm, dd, yyyy] = match;
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  const ts = date.getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function getLocalQuoteFallback(ticker = '') {
  const symbol = String(ticker || '').toUpperCase();
  if (!symbol) return null;

  const rows = loadTickerHistory();
  if (!rows.length) return null;

  const tickerRows = rows
    .filter((r) => r.ticker === symbol)
    .sort((a, b) => parseUSDateToTimestamp(b.date) - parseUSDateToTimestamp(a.date));

  if (!tickerRows.length) return null;

  const latest = tickerRows[0];
  const prev = tickerRows[1] || null;
  const reference = Number(prev?.close || latest.open || latest.close || 0);
  const close = Number(latest.close || 0);
  const approxChangePct = reference > 0 ? ((close - reference) / reference) * 100 : 0;

  return {
    reply: `${symbol} latest available snapshot (local dataset, not live): close ${close.toFixed(2)}, approx change ${approxChangePct.toFixed(2)}%, range ${Number(latest.low).toFixed(2)} - ${Number(latest.high).toFixed(2)} on ${latest.date}.`,
    suggestions: [`recommend ${symbol} ${latest.date}`, `news about ${symbol}`, 'try live quote again later']
  };
}

async function getYahooNewsResponse(message = '') {
  const asksNews = asksForNews(message);
  if (!asksNews) return null;

  const ticker = extractTicker(message) || 'AAPL';
  const url = `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(ticker)}&region=US&lang=en-US`;
  const xml = await httpGet(url);

  const titleMatches = [...xml.matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g)]
    .map((m) => m[1])
    .filter((t) => t && !/yahoo! finance/i.test(t))
    .slice(0, 3);

  if (!titleMatches.length) {
    return {
      reply: `I could not extract finance headlines for ${ticker} right now. Please try again shortly.`,
      suggestions: [`Live quote ${ticker}`, 'How to read financial news without bias?']
    };
  }

  return {
    reply: `Top Yahoo finance headlines for ${ticker}: ${titleMatches.map((t, i) => `${i + 1}. ${t}`).join(' ')}`,
    suggestions: ['Summarize impact on long-term investors', `Stock quote ${ticker}`]
  };
}

function getRiskProfileAdvice(message = '') {
  const text = normalizeText(message);

  if (text.includes('conservative')) {
    return {
      reply: 'Conservative profile example: 20-35% equity, 65-80% debt/fixed income, and high emergency liquidity.',
      suggestions: ['Show conservative monthly SIP example', 'How much emergency fund for conservative profile?']
    };
  }

  if (text.includes('moderate')) {
    return {
      reply: 'Moderate profile example: 50-65% diversified equity and 35-50% debt/fixed income, rebalanced yearly.',
      suggestions: ['Show moderate allocation by age', 'How often should I rebalance?']
    };
  }

  if (text.includes('aggressive')) {
    return {
      reply: 'Aggressive profile example: 70-85% equity, 15-30% debt/cash buffer, suitable for long horizons and high volatility tolerance.',
      suggestions: ['How to manage volatility?', 'Aggressive allocation for 10+ years']
    };
  }

  return null;
}

async function getContextualLLMFallback(history = [], userMessage = '', guidance = '') {
  const augmentedMessage = guidance
    ? `${userMessage}\n\nContext note: ${guidance}`
    : userMessage;

  return getLLMFinanceReply(history, augmentedMessage);
}

function getBudgetComputation(message = '') {
  const text = normalizeText(message);
  const mentionsBudgetContext =
    text.includes('income') ||
    text.includes('expense') ||
    text.includes('cost') ||
    text.includes('budget') ||
    text.includes('save');

  if (!mentionsBudgetContext) return null;

  const values = extractNumbers(text);
  if (values.length < 2) return null;

  const income = values[0];
  const expenses = values.slice(1).reduce((sum, val) => sum + val, 0);
  const monthlySavings = income - expenses;
  const yearlySavings = monthlySavings * 12;
  const savingsRate = income > 0 ? (monthlySavings / income) * 100 : 0;

  let guidance = 'Your plan is healthy. Keep automating savings/investing and maintain a 3-6 month emergency fund.';
  if (monthlySavings < 0) {
    guidance = 'You are in deficit. Reduce non-essential spending, renegotiate fixed costs, and prioritize high-interest debt control.';
  } else if (savingsRate < 20) {
    guidance = 'Your savings rate is below 20%. Try cutting variable expenses and auto-saving first, then spending the rest.';
  }

  return {
    reply: `Budget snapshot: monthly income ${income.toFixed(2)}, monthly expenses ${expenses.toFixed(2)}, monthly savings ${monthlySavings.toFixed(2)}, yearly savings ${yearlySavings.toFixed(2)}, savings rate ${savingsRate.toFixed(1)}%. ${guidance}`,
    suggestions: ['How can I improve my savings rate?', 'Create 50/30/20 split from this income', 'Help me reduce fixed expenses'],
    meta: {
      income,
      expenses,
      monthlySavings,
      yearlySavings,
      savingsRate: Number(savingsRate.toFixed(1))
    }
  };
}

function getLastAssistantMessage(history = []) {
  if (!Array.isArray(history) || !history.length) return '';
  const lastAssistant = [...history].reverse().find((item) => item?.role === 'assistant');
  return String(lastAssistant?.text || '');
}

function getNonFinanceReply() {
  return chooseRandomResponse(NON_FINANCE_REDIRECTS);
}

function getPendingBudgetField(history = []) {
  const lastAssistantText = normalizeText(getLastAssistantMessage(history));
  if (!lastAssistantText) return null;

  if (
    lastAssistantText.includes('share your monthly expenses') ||
    lastAssistantText.includes('also share your monthly expenses') ||
    lastAssistantText.includes('top 2-3 expense amounts')
  ) {
    return 'expense';
  }

  if (
    lastAssistantText.includes('share your monthly income') ||
    lastAssistantText.includes('also share your monthly income')
  ) {
    return 'income';
  }

  return null;
}

function extractBudgetContextFromHistory(history = []) {
  let income = null;
  let expenses = null;

  if (!Array.isArray(history)) return { income, expenses };

  history.forEach((item) => {
    if (item?.role !== 'user') return;

    const text = normalizeText(item.text || '');
    const values = extractNumbers(text);
    if (!values.length) return;

    const hasIncome = /\bincome\b/i.test(text);
    const hasExpense = /\b(expense|expenses|spending|cost)\b/i.test(text);

    if (hasIncome && hasExpense && values.length >= 2) {
      income = values[0];
      expenses = values.slice(1).reduce((sum, value) => sum + value, 0);
      return;
    }

    if (hasIncome) {
      income = values[0];
    }

    if (hasExpense) {
      expenses = values.reduce((sum, value) => sum + value, 0);
    }
  });

  return { income, expenses };
}

function isReluctanceMessage(message = '') {
  const text = normalizeText(message);
  return /\b(no|nah|nope|dont want|do not want|won t|rather not|skip)\b/i.test(text);
}

function buildContextAwareMessage(message = '', history = []) {
  const pendingField = getPendingBudgetField(history);
  const text = normalizeText(message);
  const values = extractNumbers(text);
  const hasIncomeKeyword = /\bincome\b/i.test(text);
  const hasExpenseKeyword = /\b(expense|expenses|spending|cost)\b/i.test(text);
  const { income, expenses } = extractBudgetContextFromHistory(history);

  if (!pendingField) {
    return { effectiveMessage: message, pendingField: null };
  }

  if (isReluctanceMessage(message)) {
    return {
      effectiveMessage: message,
      pendingField,
      directResponse: {
        reply: 'No problem. If you prefer, share only rough values and I will still provide a quick estimate. Example: income 5000, expenses 3000.',
        suggestions: ['income 5000 expenses 3000', 'income 7000 expenses 5200', 'help me reduce expenses without sharing exact numbers']
      }
    };
  }

  if (pendingField === 'income' && values.length >= 1 && !hasIncomeKeyword) {
    const currentIncome = values[0];
    if (Number.isFinite(expenses)) {
      return {
        effectiveMessage: `my income is ${currentIncome} and expenses are ${expenses}`,
        pendingField
      };
    }

    return {
      effectiveMessage: `my income is ${currentIncome}`,
      pendingField
    };
  }

  if (pendingField === 'expense' && values.length >= 1 && !hasExpenseKeyword) {
    const currentExpenses = values.reduce((sum, value) => sum + value, 0);
    if (Number.isFinite(income)) {
      return {
        effectiveMessage: `my income is ${income} and expenses are ${currentExpenses}`,
        pendingField
      };
    }

    return {
      effectiveMessage: `my expenses are ${currentExpenses}`,
      pendingField
    };
  }

  return { effectiveMessage: message, pendingField };
}

function getClarificationResponse(message = '') {
  const text = normalizeText(message);
  const values = extractNumbers(text);
  const ticker = extractTicker(message);
  const date = extractDateMMDDYYYY(message);

  const mentionsIncome = /\bincome\b/i.test(text);
  const mentionsExpense = /\b(expense|expenses|spending|cost)\b/i.test(text);
  const mentionsBudget = /\b(budget|save|savings)\b/i.test(text);

  if ((mentionsIncome || mentionsExpense || mentionsBudget) && values.length === 1) {
    if (mentionsIncome && !mentionsExpense) {
      return {
        reply: 'Got it — your income is noted. Can you also share your monthly expenses (or top 2-3 expense amounts) so I can calculate your savings and give a better plan?',
        suggestions: ['my income is 5000 and expenses are 3200', 'income 7000 expenses 5200', 'income 5000 rent 1500 food 800 transport 400']
      };
    }

    if (mentionsExpense && !mentionsIncome) {
      return {
        reply: 'Thanks. Please also share your monthly income so I can compute your savings rate and give accurate guidance.',
        suggestions: ['my income is 5000 and expenses are 3200', 'income 7000 expenses 5200', 'create 50/30/20 budget for income 6000']
      };
    }

    return {
      reply: 'I need one more detail to compute this correctly. Please share both income and expense values (or expense split).',
      suggestions: ['my income is 5000 and expenses are 3200', 'income 7000 rent 1800 food 700 bills 500', 'create 50/30/20 budget for income 6000']
    };
  }

  if (/50\s*\/\s*30\s*\/\s*20/i.test(text) && values.length === 0) {
    return {
      reply: 'Sure — I can create a 50/30/20 budget. Please share your monthly income amount first.',
      suggestions: ['create 50/30/20 budget for income 6000', 'income is 5000', 'income is 8500']
    };
  }

  const asksRecommendation = /recommend|recommendation|predict|historical|similar date/i.test(text);
  if (asksRecommendation && (!ticker || !date)) {
    if (!ticker && !date) {
      return {
        reply: 'I can do that. Please share both the stock ticker and date in MM/DD/YYYY format.',
        suggestions: ['recommend AAPL 05/01/2024', 'recommend MSFT 12/29/2023', 'recommend TSLA 03/15/2024']
      };
    }

    if (!ticker) {
      return {
        reply: 'Please share the stock ticker as well (for example: AAPL or MSFT).',
        suggestions: ['recommend AAPL 05/01/2024', 'recommend MSFT 12/29/2023']
      };
    }

    return {
      reply: `Please share the date for ${ticker} in MM/DD/YYYY format so I can generate historical recommendations.`,
      suggestions: [`recommend ${ticker} 05/01/2024`, `recommend ${ticker} 12/29/2023`]
    };
  }

  if (asksForStockQuote(text) && !ticker) {
    return {
      reply: 'Sure — please provide the stock ticker to fetch the live quote.',
      suggestions: ['stock price AAPL', 'stock price MSFT', 'stock price GOOG']
    };
  }

  if (asksForNews(text) && !ticker) {
    return {
      reply: 'I can fetch finance news. Please tell me the stock ticker you want news for.',
      suggestions: ['news about AAPL', 'news about MSFT', 'news about TSLA']
    };
  }

  if ((text.includes('allocation') || text.includes('investor') || text.includes('risk profile')) &&
      !text.includes('conservative') &&
      !text.includes('moderate') &&
      !text.includes('aggressive')) {
    return {
      reply: 'Please tell me your risk style first: conservative, moderate, or aggressive. Then I will suggest an allocation.',
      suggestions: ['I am a conservative investor', 'I am a moderate investor', 'I am an aggressive investor']
    };
  }

  return null;
}

function chooseRandomResponse(responses = []) {
  if (!Array.isArray(responses) || !responses.length) return '';
  const index = Math.floor(Math.random() * responses.length);
  return responses[index];
}

function extractTickerFromHistoryText(text = '') {
  const raw = String(text || '');
  const blocked = new Set([
    'LIVE', 'SNAPSHOT', 'PRICE', 'RANGE', 'NEWS', 'QUOTE', 'STOCK', 'DAY', 'CHANGE', 'DATE', 'SOURCE', 'WITH', 'FROM', 'THIS', 'THAT'
  ]);

  const uppercaseMatches = raw.match(/\b[A-Z]{3,5}\b/g) || [];
  const candidate = uppercaseMatches.find((token) => !blocked.has(token));
  if (candidate) return candidate;

  const contextual = raw.match(/(?:stock\s+(?:price|quote)\s+|price\s+of\s+|quote\s+for\s+|news\s+about\s+|recommend(?:ation)?(?:\s+for)?\s+|ticker\s+|symbol\s+)([a-zA-Z]{3,5})\b/i);
  if (contextual?.[1]) return contextual[1].toUpperCase();

  return null;
}

function getRecentTickerFromHistory(history = []) {
  if (!Array.isArray(history) || !history.length) return null;

  for (let i = history.length - 1; i >= 0; i -= 1) {
    const text = String(history[i]?.text || '');
    const ticker = extractTickerFromHistoryText(text);
    if (ticker) return ticker;
  }

  return null;
}

function getContextAwareFinanceFallback(message = '', history = []) {
  const text = normalizeText(message);
  const referencesPriorStock = /\b(this stock|that stock|this ticker|that ticker|this share|that share)\b/i.test(text);
  const ticker = referencesPriorStock
    ? (getRecentTickerFromHistory(history) || extractTicker(message))
    : (extractTicker(message) || getRecentTickerFromHistory(history));

  if (/analy[sz]e|analysis|safe|safely|risk|this stock|that stock|evaluate/i.test(text) && /stock|share|ticker|equity/i.test(text)) {
    const symbol = ticker || 'this stock';
    return {
      reply: `To analyze ${symbol} safely, use this quick checklist: 1) Fundamentals: revenue growth, margins, debt/equity, free cash flow. 2) Valuation: compare P/E, P/S, and EV/EBITDA vs sector peers. 3) Price risk: avoid chasing spikes; prefer staggered entries (SIP/DCA). 4) Position sizing: keep single-stock exposure limited (e.g., 5-10% max). 5) Risk controls: define thesis, stop-loss/invalidations, and review trigger dates (earnings/results).`,
      suggestions: ticker
        ? [`news about ${ticker}`, `stock price ${ticker}`, `recommend ${ticker} 05/01/2024`]
        : ['stock price AAPL', 'news about AAPL', 'how to diversify my stock portfolio?']
    };
  }

  if (/recommend|recommendation|predict|historical|similar date/i.test(text) && ticker) {
    return {
      reply: `I cannot run historical similarity data right now, but I can still guide a recommendation framework for ${ticker}: check trend quality, earnings consistency, valuation vs peers, and risk-adjusted position sizing before any decision. If you want, I can create a conservative/moderate/aggressive action plan for ${ticker}.`,
      suggestions: [`news about ${ticker}`, `stock price ${ticker}`, `is ${ticker} suitable for moderate risk profile?`]
    };
  }

  return null;
}

function isQuickSuggestionPrompt(message = '') {
  const normalizedInput = normalizeText(message);
  if (!normalizedInput) return false;

  return QUICK_SUGGESTIONS.some((item) => normalizeText(item) === normalizedInput);
}

function isMarketActionPrompt(message = '') {
  return asksForStockQuote(message) || asksForNews(message) || asksForStockRecommendation(message);
}

async function generateFinancialResponse(message = '', history = [], context = {}) {
  const { effectiveMessage, directResponse } = buildContextAwareMessage(message, history);
  const normalizedMessage = normalizeText(effectiveMessage);

  if (directResponse) {
    return {
      ...directResponse,
      intent: 'clarification_reluctance',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  if (!normalizedMessage) {
    return {
      reply: 'Please type a finance question. Example: My income is 5000 and expenses are 3200.',
      intent: 'empty',
      suggestions: QUICK_SUGGESTIONS
    };
  }

  const matchedIntent = getBestIntent(normalizedMessage);
  const globalIntentAllowList = new Set(['greeting', 'bot_identity', 'goodbye']);
  const isAllowedGeneral = Boolean(matchedIntent && globalIntentAllowList.has(matchedIntent.id)) || isPlatformGeneralQuery(effectiveMessage);

  if (isAllowedGeneral) {
    const llmGeneralReply = await getLLMFinanceReply(history, effectiveMessage);
    if (llmGeneralReply) {
      return {
        reply: llmGeneralReply,
        intent: 'llm_general_allowed_response',
        suggestions: matchedIntent?.suggestions || QUICK_SUGGESTIONS,
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }

    if (matchedIntent && globalIntentAllowList.has(matchedIntent.id)) {
      return {
        reply: chooseRandomResponse(matchedIntent.responses),
        intent: matchedIntent.id,
        suggestions: matchedIntent.suggestions || QUICK_SUGGESTIONS,
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  }

  if (!isFinanceRelated(effectiveMessage) && !isAllowedGeneral) {
    // Get 2 random suggestions for non-finance queries
    const shuffled = [...QUICK_SUGGESTIONS].sort(() => Math.random() - 0.5);
    const twoRandom = shuffled.slice(0, 2);
    
    return {
      reply: getNonFinanceReply(),
      intent: 'non_finance_blocked',
      suggestions: twoRandom,
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  // If user clicked one of our quick suggestions, prefer LLM response first
  // so all suggestion flows are answered by Gemini/OpenAI with context.
  const isPersonalFinanceSummaryPrompt = /my finance|my summary|my expense|my spending|my savings|monthly summary/i.test(effectiveMessage);

  if (isQuickSuggestionPrompt(effectiveMessage) && !isMarketActionPrompt(effectiveMessage) && !isPersonalFinanceSummaryPrompt) {
    const llmSuggestionReply = await getContextualLLMFallback(
      history,
      effectiveMessage,
      'The user picked a predefined quick suggestion in the chatbot UI. Continue using conversation context and answer directly.'
    );

    if (llmSuggestionReply) {
      return {
        reply: llmSuggestionReply,
        intent: 'llm_quick_suggestion_response',
        suggestions: QUICK_SUGGESTIONS,
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  }

  if (normalizedMessage.includes('help') || normalizedMessage.includes('supported topics')) {
    return {
      reply: 'I support finance-only topics: budgeting, savings planning, debt repayment strategy, investment basics, risk-profile allocation, and financial-news interpretation.',
      intent: 'help',
      suggestions: QUICK_SUGGESTIONS
    };
  }

  const clarification = getClarificationResponse(effectiveMessage);
  if (clarification) {
    return {
      ...clarification,
      intent: 'clarification_needed',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  if (/my finance|my summary|my expense|my spending|my savings|monthly summary/i.test(effectiveMessage)) {
    if (!context.userId) {
      return {
        reply: 'To fetch your personal finance summary, please log in first. I can still help with generic budgeting and investment guidance.',
        intent: 'auth_required_finance_summary',
        suggestions: QUICK_SUGGESTIONS
      };
    }

    const financeSummary = await getUserFinanceSummary(context.userId);
    return {
      ...financeSummary,
      intent: 'dynamic_finance_summary',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  const computedBudget = getBudgetComputation(normalizedMessage);
  if (computedBudget) {
    return {
      ...computedBudget,
      intent: 'budget_computation',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  const recommendation = getStockRecommendationFromCSV(effectiveMessage);
  if (recommendation) {
    return {
      ...recommendation,
      intent: 'dynamic_stock_recommendation',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  // If recommendation was requested but historical data could not be resolved,
  // provide a deterministic contextual framework (instead of LLM refusal text).
  if (asksForStockRecommendation(effectiveMessage)) {
    const recommendationFallback = getContextAwareFinanceFallback(effectiveMessage, history);
    if (recommendationFallback) {
      return {
        ...recommendationFallback,
        intent: 'contextual_finance_fallback',
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  }

  try {
    const quoteResponse = await getYahooQuoteResponse(effectiveMessage);
    if (quoteResponse) {
      return {
        ...quoteResponse,
        suggestions: quoteResponse.suggestions?.length ? quoteResponse.suggestions : QUICK_SUGGESTIONS,
        intent: 'dynamic_stock_quote',
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  } catch (error) {
    if (asksForStockQuote(effectiveMessage)) {
      try {
        const stooqResponse = await getStooqQuoteResponse(effectiveMessage);
        if (stooqResponse) {
          return {
            ...stooqResponse,
            intent: 'dynamic_stock_quote_stooq_fallback',
            historyUsed: Array.isArray(history) ? history.length : 0
          };
        }
      } catch (stooqError) {
        // Continue to next fallback
      }

      const ticker = extractTicker(effectiveMessage);
      const fallback = getLocalQuoteFallback(ticker);
      if (fallback) {
        return {
          ...fallback,
          intent: 'dynamic_stock_quote_local_fallback',
          historyUsed: Array.isArray(history) ? history.length : 0
        };
      }

      const llmQuoteFallback = await getContextualLLMFallback(
        history,
        effectiveMessage,
        'Live quote tools are unavailable right now. Continue the same finance thread and provide practical non-live analysis guidance using prior conversation context.'
      );
      if (llmQuoteFallback) {
        return {
          reply: llmQuoteFallback,
          intent: 'llm_quote_unavailable_fallback',
          suggestions: QUICK_SUGGESTIONS,
          historyUsed: Array.isArray(history) ? history.length : 0
        };
      }

      const contextualFallback = getContextAwareFinanceFallback(effectiveMessage, history);
      if (contextualFallback) {
        return {
          ...contextualFallback,
          intent: 'contextual_finance_fallback',
          historyUsed: Array.isArray(history) ? history.length : 0
        };
      }

      return {
        reply: 'I could not fetch live market quote right now, likely due network/API restriction. Please try again shortly or ask for historical recommendation like: recommend AAPL 05/01/2024.',
        intent: 'dynamic_stock_quote_unavailable',
        suggestions: QUICK_SUGGESTIONS,
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  }

  try {
    const newsResponse = await getYahooNewsResponse(effectiveMessage);
    if (newsResponse) {
      return {
        ...newsResponse,
        suggestions: newsResponse.suggestions?.length ? newsResponse.suggestions : QUICK_SUGGESTIONS,
        intent: 'dynamic_yahoo_news',
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  } catch (error) {
    if (asksForNews(effectiveMessage)) {
      const llmNewsFallback = await getContextualLLMFallback(
        history,
        effectiveMessage,
        'Live news tools are unavailable right now. Continue the same finance thread and provide risk-aware analysis based on known context.'
      );
      if (llmNewsFallback) {
        return {
          reply: llmNewsFallback,
          intent: 'llm_news_unavailable_fallback',
          suggestions: QUICK_SUGGESTIONS,
          historyUsed: Array.isArray(history) ? history.length : 0
        };
      }

      const contextualFallback = getContextAwareFinanceFallback(effectiveMessage, history);
      if (contextualFallback) {
        return {
          ...contextualFallback,
          intent: 'contextual_finance_fallback',
          historyUsed: Array.isArray(history) ? history.length : 0
        };
      }

      return {
        reply: 'I could not fetch Yahoo headlines right now. Please try again in a bit, or ask for live stock quote instead.',
        intent: 'dynamic_yahoo_news_unavailable',
        suggestions: QUICK_SUGGESTIONS,
        historyUsed: Array.isArray(history) ? history.length : 0
      };
    }
  }

  const llmReply = await getLLMFinanceReply(history, effectiveMessage);
  if (llmReply) {
    return {
      reply: llmReply,
      intent: 'llm_finance_response',
      suggestions: QUICK_SUGGESTIONS,
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  const contextualFallback = getContextAwareFinanceFallback(effectiveMessage, history);
  if (contextualFallback) {
    return {
      ...contextualFallback,
      intent: 'contextual_finance_fallback',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  const riskAdvice = getRiskProfileAdvice(normalizedMessage);
  if (riskAdvice) {
    return {
      ...riskAdvice,
      intent: 'risk_profile',
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  if (matchedIntent) {
    return {
      reply: chooseRandomResponse(matchedIntent.responses),
      intent: matchedIntent.id,
      suggestions: matchedIntent.suggestions || [],
      historyUsed: Array.isArray(history) ? history.length : 0
    };
  }

  return {
    reply: 'I focus on finance-only guidance. Ask budgeting, savings, debt, investments, live quote (e.g., stock price AAPL), Yahoo news, or stock recommendation (e.g., recommend AAPL 01/05/2024).',
    intent: 'fallback',
    suggestions: QUICK_SUGGESTIONS,
    historyUsed: Array.isArray(history) ? history.length : 0
  };
}

module.exports = {
  generateFinancialResponse
};
