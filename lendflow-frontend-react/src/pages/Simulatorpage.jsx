/**
 * SimulatorPage.jsx
 *
 * The AI Loan Simulator view. Lets the user drag sliders to adjust
 * Loan Amount, Monthly Income and Existing Monthly Debt, then
 * re-calculates approval probability in real-time.
 *
 * State lives entirely in this component (no global store needed).
 * All child UI sections are defined as local sub-components below
 * the default export to keep the file self-contained.
 *
 * Sections:
 *  - SliderPanel       — three range sliders + recalculate button
 *  - InfluencerPanels  — positive / risk factor cards
 *  - ProbabilityCard   — donut chart with approval %
 *  - BenchmarkTable    — comparison rows
 *  - ActionCard        — "Generate Full Report" CTA
 *  - ModelVariables    — knowledge-base footer row
 */

import { useState, useEffect } from 'react'

/* ─── helpers ─────────────────────────────────────────────────── */
const fmt = (n, prefix = '$') =>
  prefix + n.toLocaleString('en-US')

function probabilityLabel(p) {
  if (p >= 80) return 'Highly Likely'
  if (p >= 65) return 'Likely'
  if (p >= 50) return 'Moderate'
  return 'Unlikely'
}

const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";

/* ─── Main Page ────────────────────────────────────────────────── */
export default function SimulatorPage() {
  const [loanAmount,   setLoanAmount]   = useState(25000)
  const [monthlyIncome, setMonthlyIncome] = useState(8500)
  const [monthlyDebt,  setMonthlyDebt]  = useState(1200)

  // Real data from backend
  const [probability, setProbability] = useState(65)
  const [loading, setLoading] = useState(false)

  const handleRecalculate = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/api/risk/simulate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          amount: loanAmount, 
          monthlyIncome, 
          existingDebt: monthlyDebt,
          purpose: 'personal'
        })
      });
      const data = await response.json();
      if (data.success) {
        setProbability(data.data.approvalProbability)
      }
    } catch (error) {
      console.error('Error fetching risk simulation:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load initial probability on mount
  useEffect(() => {
    handleRecalculate();
  }, [])

  const dti  = ((monthlyDebt / monthlyIncome) * 100).toFixed(1)
  const ltv  = ((loanAmount / (monthlyIncome * 12)) * 100).toFixed(1)
  const label = probabilityLabel(probability)

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-12 gap-6">

        {/* ── Left column ── */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <SliderPanel
            loanAmount={loanAmount}     setLoanAmount={setLoanAmount}
            monthlyIncome={monthlyIncome} setMonthlyIncome={setMonthlyIncome}
            monthlyDebt={monthlyDebt}   setMonthlyDebt={setMonthlyDebt}
            ltv={ltv}
            onRecalculate={handleRecalculate}
            loading={loading}
          />
          <InfluencerPanels dti={dti} />
        </div>

        {/* ── Right column ── */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          <ProbabilityCard probability={probability} label={label} />
          <BenchmarkTable />
          <ActionCard />
        </div>
      </div>

      <ModelVariables />

      {/* FAB */}
      <button className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-50">
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add</span>
      </button>
    </div>
  )
}

/* ─── SliderPanel ──────────────────────────────────────────────── */
function SliderPanel({ loanAmount, setLoanAmount, monthlyIncome, setMonthlyIncome, monthlyDebt, setMonthlyDebt, ltv, onRecalculate, loading }) {
  return (
    <section className="bg-surface-container-lowest rounded-xl p-8 shadow-sm">
      <header className="mb-8">
        <h3 className="font-headline font-bold text-xl text-on-background">Adjust Variables</h3>
        <p className="text-sm text-secondary mt-1">Fine-tune financial metrics and click Recalculate to hit the Live AI model.</p>
      </header>

      <div className="space-y-10">
        <SliderItem
          label="Loan Amount"
          value={loanAmount} setValue={setLoanAmount}
          min={1000} max={100000} step={1000}
          display={fmt(loanAmount)}
          rangeLabels={['$1k', '$100k']}
          color="text-primary"
        />
        <SliderItem
          label="Monthly Net Income"
          value={monthlyIncome} setValue={setMonthlyIncome}
          min={2000} max={30000} step={500}
          display={fmt(monthlyIncome)}
          rangeLabels={['$2k', '$30k']}
          color="text-primary"
        />
        <SliderItem
          label="Existing Monthly Debt"
          value={monthlyDebt} setValue={setMonthlyDebt}
          min={0} max={15000} step={100}
          display={fmt(monthlyDebt)}
          rangeLabels={['$0', '$15k']}
          color="text-error"
        />
      </div>

      <div className="mt-12 flex items-center justify-between p-4 bg-surface-container-low rounded-lg">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">info</span>
          <p className="text-sm font-medium text-on-surface-variant">
            LTV Ratio: <span className="text-primary font-bold">{ltv}%</span>
          </p>
        </div>
        <button 
          onClick={onRecalculate}
          disabled={loading}
          className={`px-6 py-2.5 font-semibold rounded-xl transition-all text-sm ${loading ? 'bg-indigo-300 text-white cursor-not-allowed' : 'bg-primary text-on-primary hover:opacity-90 active:scale-95'}`}
        >
          {loading ? 'Crunching Numbers...' : 'Recalculate Model'}
        </button>
      </div>
    </section>
  )
}

function SliderItem({ label, value, setValue, min, max, step, display, rangeLabels, color }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <label className="font-headline font-semibold text-on-surface">{label}</label>
        <span className={`font-headline font-extrabold text-2xl ${color}`}>{display}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => setValue(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-outline font-medium">
        <span>{rangeLabels[0]}</span>
        <span>{rangeLabels[1]}</span>
      </div>
    </div>
  )
}

/* ─── InfluencerPanels ─────────────────────────────────────────── */
function InfluencerPanels({ dti }) {
  return (
    <section className="grid grid-cols-2 gap-4">
      <div className="bg-surface-container-low p-6 rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-primary text-lg">trending_up</span>
          <h4 className="text-xs font-bold uppercase tracking-wider text-secondary">Positive Influencers</h4>
        </div>
        <ul className="space-y-3">
          <li className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">Stable Income Period</span>
            <span className="text-primary font-bold">+5.2%</span>
          </li>
          <li className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">Debt-to-Income ({dti}%)</span>
            <span className="text-primary font-bold">+3.8%</span>
          </li>
        </ul>
      </div>
      <div className="bg-surface-container-low p-6 rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-error text-lg">trending_down</span>
          <h4 className="text-xs font-bold uppercase tracking-wider text-secondary">Risk Factors</h4>
        </div>
        <ul className="space-y-3">
          <li className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">Requested Loan Term</span>
            <span className="text-error font-bold">-1.2%</span>
          </li>
          <li className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">Market Volatility</span>
            <span className="text-error font-bold">-0.5%</span>
          </li>
        </ul>
      </div>
    </section>
  )
}

/* ─── ProbabilityCard ──────────────────────────────────────────── */
function ProbabilityCard({ probability, label }) {
  // SVG donut: circumference = 2π×40 ≈ 251.3; dashoffset encodes %
  const circumference = 251.3
  const offset = circumference - (probability / 100) * circumference

  return (
    <section className="bg-white rounded-xl p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-secondary/5 rounded-full blur-3xl" />

      <h3 className="font-headline font-bold text-lg mb-8 text-on-surface">Approval Probability</h3>

      <div className="relative w-64 h-64 mb-6">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#dee8ff" strokeWidth="10" />
          <circle
            cx="50" cy="50" r="40" fill="transparent"
            stroke="#006641" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-headline font-extrabold text-5xl text-on-surface leading-none">
            {probability}<span className="text-2xl align-top mt-2 ml-0.5">%</span>
          </span>
          <span className="text-xs font-bold text-primary tracking-widest uppercase mt-1">Likelihood</span>
        </div>
      </div>

      <div className="w-full">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-primary font-bold text-sm">Estimated Status: {label}</span>
        </div>
        <p className="text-sm text-on-surface-variant px-4">
          Based on current parameters, this application{' '}
          {probability >= 75
            ? <>exceeds the risk threshold by <span className="font-bold text-on-surface">{probability - 63}%</span>.</>
            : <>is below the preferred threshold of <span className="font-bold text-on-surface">75%</span>.</>
          }
        </p>
      </div>
    </section>
  )
}

/* ─── BenchmarkTable ───────────────────────────────────────────── */
function BenchmarkTable() {
  const rows = [
    { icon: 'group',    label: 'Typical Applicant',  value: '62% Probability', tag: null },
    { icon: 'verified', label: 'Prime Tier Focus',   value: '85% Probability', tag: null },
    { icon: 'history',  label: 'Last 30 Days',       value: '74% Probability', tag: '+4%' },
  ]
  return (
    <section className="bg-surface-container-highest/30 rounded-xl p-6 shadow-sm border border-outline-variant/10">
      <h4 className="font-headline font-bold text-xs text-secondary uppercase tracking-widest mb-4">Benchmark Comparison</h4>
      <div className="space-y-4">
        {rows.map((r, i) => (
          <div key={i} className={`flex justify-between items-center ${i < rows.length - 1 ? 'pb-3 border-b border-outline-variant/20' : ''}`}>
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-secondary opacity-60">{r.icon}</span>
              <span className="text-sm font-medium">{r.label}</span>
              {r.tag && (
                <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded">{r.tag}</span>
              )}
            </div>
            <span className="text-sm font-bold">{r.value}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─── ActionCard ───────────────────────────────────────────────── */
function ActionCard() {
  return (
    <div className="bg-gradient-to-br from-primary to-primary-container p-6 rounded-xl shadow-lg relative group cursor-pointer overflow-hidden">
      <div className="relative flex justify-between items-center">
        <div>
          <h4 className="text-on-primary font-bold text-lg">Generate Full Report</h4>
          <p className="text-on-primary/80 text-xs">Export simulation as PDF/JSON</p>
        </div>
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
          <span className="material-symbols-outlined text-on-primary">file_download</span>
        </div>
      </div>
    </div>
  )
}

/* ─── ModelVariables ───────────────────────────────────────────── */
const VARIABLES = [
  {
    icon: 'savings',
    title: 'Debt-to-Income (DTI)',
    desc: 'We calculate DTI by dividing total monthly debt payments by gross monthly income. Lower ratios signal higher reliability.',
  },
  {
    icon: 'account_balance_wallet',
    title: 'Income Stability',
    desc: 'Model weight increases by +0.8% for every consecutive month of verified stable income above your requested monthly payment.',
  },
  {
    icon: 'analytics',
    title: 'Simulation Variance',
    desc: 'The AI accounts for a 5% confidence interval. High-likely status implies a probability over 75% inclusive of variance.',
  },
]

function ModelVariables() {
  return (
    <section className="mt-12">
      <div className="flex items-center gap-4 mb-6">
        <h3 className="font-headline font-bold text-lg text-on-background whitespace-nowrap">Model Variables &amp; Logic</h3>
        <div className="h-px flex-1 bg-outline-variant/30" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {VARIABLES.map(v => (
          <div key={v.title} className="flex gap-4">
            <div className="w-10 h-10 shrink-0 bg-surface-container rounded-lg flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">{v.icon}</span>
            </div>
            <div>
              <h5 className="font-bold text-on-surface mb-1">{v.title}</h5>
              <p className="text-xs text-on-surface-variant leading-relaxed">{v.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}