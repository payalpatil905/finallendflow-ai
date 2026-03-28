const intentLibrary = [
  {
    id: 'greeting',
    patterns: ['hello', 'hi', 'hey', 'good morning', 'good evening'],
    responses: [
      'Hello! I am your Financial Advisor Bot. How can I help you with budgeting, savings, or investing today?',
      'Hi! I can help with personal finance planning, savings strategy, and beginner investing guidance.'
    ],
    suggestions: ['Help me create a monthly budget', 'How much should I save each month?', 'Give me beginner investment tips']
  },
  {
    id: 'bot_identity',
    patterns: ['who are you', 'what can you do', 'about you'],
    responses: [
      'I am LendFlow Financial Chatbot. I provide finance-only guidance: budgeting, savings, debt control, and investment basics.',
      'I am your financial assistant focused only on money topics like expenses, savings, and investment planning.'
    ],
    suggestions: ['Show all supported topics', 'Help with debt repayment', 'Help with emergency fund']
  },
  {
    id: 'budgeting',
    patterns: ['budget', 'expenses', 'spending', 'monthly plan', 'cost control'],
    responses: [
      'A strong baseline is the 50/30/20 rule: 50% needs, 30% wants, 20% savings/investing. Want me to calculate a custom split from your income?',
      'Track fixed and variable expenses separately. Then target at least 20% of income for savings + investment.'
    ],
    suggestions: ['My income is 5000 and expenses are 3400', 'How to reduce monthly expenses?', 'Help me build a budget plan']
  },
  {
    id: 'savings',
    patterns: ['save', 'savings', 'emergency fund', 'reserve'],
    responses: [
      'Build an emergency fund of 3-6 months of essential expenses before high-risk investing.',
      'Automate savings on salary day. Even 10-20% monthly consistency creates strong long-term compounding.'
    ],
    suggestions: ['How much should emergency fund be?', 'My income is 4000 and expenses are 2600', 'Create monthly savings target']
  },
  {
    id: 'debt',
    patterns: ['debt', 'loan repayment', 'credit card', 'emi'],
    responses: [
      'Use the avalanche strategy: pay minimums on all debts, then direct extra cash to the highest interest debt first.',
      'For high-interest debt, repayment usually outperforms new investing. Want a payoff prioritization strategy?'
    ],
    suggestions: ['How to repay multiple loans?', 'Debt snowball vs avalanche', 'Should I invest or repay debt first?']
  },
  {
    id: 'investing_basics',
    patterns: ['invest', 'investment', 'mutual funds', 'etf', 'stocks', 'portfolio'],
    responses: [
      'For beginners: diversify, keep costs low, and align risk with your time horizon. Index funds/ETFs are common starting points.',
      'A simple portfolio can include diversified equity + debt allocation based on risk tolerance and time horizon.'
    ],
    suggestions: ['I am a conservative investor', 'I am moderate risk', 'I am aggressive risk']
  },
  {
    id: 'stock_recommendation_style',
    patterns: ['stock recommendation', 'recommend stocks', 'which stocks', 'risk profile'],
    responses: [
      'I do not provide direct buy/sell calls, but I can suggest a risk-aligned allocation style and research checklist.',
      'I can guide portfolio style by risk profile (conservative/moderate/aggressive) and diversification principles.'
    ],
    suggestions: ['Conservative allocation example', 'Moderate allocation example', 'Aggressive allocation example']
  },
  {
    id: 'news_insights',
    patterns: ['financial news', 'yahoo articles', 'market news', 'economy update'],
    responses: [
      'When reading finance news, evaluate: impact on inflation, rates, earnings, and sector-level risks before taking action.',
      'Use a 3-step filter: source credibility, data evidence, and portfolio relevance before reacting to headlines.'
    ],
    suggestions: ['How to read market news correctly?', 'How to avoid emotional investing?', 'Build long-term strategy']
  },
  {
    id: 'goodbye',
    patterns: ['bye', 'goodbye', 'quit', 'exit'],
    responses: ['Goodbye! Stay disciplined with your finances.', 'Take care. I am here whenever you need financial guidance.'],
    suggestions: []
  }
];

module.exports = {
  intentLibrary
};
