/**
 * ReportsPage.jsx
 *
 * Monthly Credit & Risk Analysis report view.
 *
 * Sections (top-to-bottom, mirroring the original HTML):
 *  1. ReportHeader        — title, period badge, download button
 *  2. ExecutiveSummary    — AI narrative card (col-span-8)
 *  3. RiskScoreCard       — circular score ring (col-span-4)
 *  4. KPIRow              — three metric cards (col-span-12)
 *  5. RecommendationsCard — dark "strategic" panel (col-span-5)
 *  6. SpendingCard        — allocation breakdown (col-span-7)
 *  7. ReportFooter        — verification + model meta
 *
 * No external data-fetching; all values are hard-coded for this demo.
 * Swap in API calls or props as needed when integrating a backend.
 */

import { useState, useEffect } from 'react';

export default function ReportsPage() {
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestLoan = async () => {
      try {
        const token = localStorage.getItem('token');
        const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";
        const res = await fetch(`${API_BASE_URL}/api/loans`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setLoan(data.data[0]);
        }
      } catch (e) {
        console.error("Error fetching report data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestLoan();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-xl font-bold text-secondary">Loading Your Live AI Risk Analysis...</div>;
  }

  if (!loan) {
    return <div className="text-center py-20 text-xl font-bold text-secondary">No applications found to generate a report.</div>;
  }

  return (
    <div className="px-12 pb-12 max-w-[1400px] mx-auto">
      <ReportHeader />

      <div className="grid grid-cols-12 gap-6">
        <ExecutiveSummary loan={loan} />
        <RiskScoreCard score={loan.riskScore} />
        <KPIRow loan={loan} />
        <RecommendationsCard />
        <SpendingCard />
      </div>

      <ReportFooter />

      {/* Support FAB */}
      <button className="fixed bottom-8 right-8 w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all z-50">
        <span className="material-symbols-outlined text-3xl">support_agent</span>
      </button>
    </div>
  )
}

/* ─── ReportHeader ─────────────────────────────────────────────── */
function ReportHeader() {
  return (
    <div className="flex justify-between items-end mb-12 pt-4">
      <div>
        <h2 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight leading-tight">
          Monthly Credit &amp; Risk Analysis
        </h2>
        <div className="flex items-center gap-3 mt-2 text-secondary font-medium text-sm">
          <span className="material-symbols-outlined text-base">calendar_today</span>
          <span>Statement Period: October 2023</span>
          <span className="inline-block px-2 py-0.5 bg-secondary-container text-on-secondary-container text-[10px] rounded uppercase font-black">
            Verified
          </span>
        </div>
      </div>
      <button className="bg-primary hover:opacity-90 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-3 shadow-lg shadow-primary/20 transition-all active:scale-95 text-sm">
        <span className="material-symbols-outlined">download</span>
        Download PDF Report
      </button>
    </div>
  )
}

/* ─── ExecutiveSummary ─────────────────────────────────────────── */
function ExecutiveSummary({ loan }) {
  return (
    <div className="col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-[0_24px_40px_rgba(17,28,44,0.04)] relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-primary/10 transition-colors" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4 text-primary">
          <span className="material-symbols-outlined">auto_awesome</span>
          <h3 className="font-headline text-lg font-bold">Executive AI Narrative</h3>
        </div>
        <p className="text-on-surface-variant leading-relaxed text-lg max-w-2xl">
          {loan.applicantName}, your financial profile has been processed through the LendFlow AI Engine. Your risk profile demonstrates a score of <span className="text-primary font-bold">{loan.riskScore}</span>. Your formal application status is currently marked as <span className="font-bold uppercase">{loan.status}</span>.
        </p>
        <div className="mt-6 flex gap-8">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Primary Insight</p>
            <p className="text-on-surface font-semibold text-sm">Debt reduction path: On-Track</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Risk Sensitivity</p>
            <p className="text-on-surface font-semibold text-sm">Market Volatility Low</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── RiskScoreCard ────────────────────────────────────────────── */
function RiskScoreCard({ score = 78 }) {
  const circumference = 440  // 2π×70 ≈ 440
  const offset = circumference * (1 - score / 100)

  return (
    <div className="col-span-4 bg-primary text-white rounded-xl p-8 shadow-xl flex flex-col items-center justify-center text-center">
      <p className="text-white/70 text-sm font-medium mb-2">LendFlow AI Risk Score</p>

      <div className="relative flex items-center justify-center">
        <svg className="w-40 h-40 -rotate-90">
          <circle cx="80" cy="80" r="70" fill="transparent" stroke="#008254" strokeWidth="8" />
          <circle
            cx="80" cy="80" r="70" fill="transparent"
            stroke="white" strokeWidth="12" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-headline text-5xl font-extrabold tracking-tighter">{score}</span>
          <span className="text-xs font-bold opacity-60 uppercase tracking-widest">Out of 100</span>
        </div>
      </div>

      <div className="mt-6 bg-white/10 px-4 py-2 rounded-full flex items-center gap-2 backdrop-blur-sm">
        <span className="material-symbols-outlined text-green-300 text-sm">trending_up</span>
        <span className="text-xs font-bold">+4.2 points from last month</span>
      </div>
    </div>
  )
}

/* ─── KPIRow ───────────────────────────────────────────────────── */
function KPIRow({ loan }) {
  const dti = loan.monthlyIncome > 0 ? ((loan.existingDebt / loan.monthlyIncome) * 100).toFixed(1) : 0;
  return (
    <div className="col-span-12 grid grid-cols-3 gap-6">
      {/* DTI */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-transparent hover:border-primary/10 transition-colors">
        <div className="flex justify-between items-start mb-4">
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Debt-to-Income</p>
          <span className={`px-2 py-1 text-[10px] font-black rounded-lg uppercase ${dti < 36 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {dti < 36 ? 'Healthy' : 'High Risk'}
          </span>
        </div>
        <p className="text-3xl font-headline font-extrabold text-on-surface">{dti}%</p>
        <div className="mt-4 h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '22.4%' }} />
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Target Benchmark: <span className="text-on-surface font-semibold">30% Max</span>
        </p>
      </div>

      {/* Savings Rate */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Monthly Savings Rate</p>
          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-black rounded-lg uppercase">Stable</span>
        </div>
        <p className="text-3xl font-headline font-extrabold text-on-surface">18.5%</p>
        <div className="mt-4 flex items-end gap-1 h-8">
          {[40, 60, 55, 70, 85].map((h, i) => (
            <div
              key={i}
              className={`w-full rounded-sm ${i === 4 ? 'bg-secondary' : 'bg-secondary/10'}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Average last 6 months: <span className="text-on-surface font-semibold">17.2%</span>
        </p>
      </div>

      {/* Spending Consistency */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Spending Consistency</p>
          <span className="px-2 py-1 bg-primary-container text-white text-[10px] font-black rounded-lg uppercase">Excellent</span>
        </div>
        <p className="text-3xl font-headline font-extrabold text-on-surface">94/100</p>
        <div className="mt-4 flex items-center gap-1">
          <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
          <p className="text-[11px] text-slate-500">Low deviation from routine spending patterns</p>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Risk Factor: <span className="text-green-600 font-bold">Minimal</span>
        </p>
      </div>
    </div>
  )
}

/* ─── RecommendationsCard ──────────────────────────────────────── */
const RECOMMENDATIONS = [
  {
    active: true,
    title: 'Consolidate high-interest debt',
    desc: 'Moving your $4,200 balance from Card X to a 0% APR plan would save you $124/mo in interest.',
  },
  {
    active: true,
    title: 'Increase emergency fund by 5%',
    desc: 'Current liquidity covers 4.2 months. A 5% boost reaches the "Fortress" 6-month tier.',
  },
  {
    active: false,
    title: 'Diversify Fixed-Income Assets',
    desc: 'Allocating toward high-yield bonds as interest rates stabilize.',
  },
]

function RecommendationsCard() {
  return (
    <div className="col-span-5 bg-inverse-surface text-white rounded-xl p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-white">lightbulb</span>
        </div>
        <h3 className="font-headline text-lg font-bold">Strategic Recommendations</h3>
      </div>

      <ul className="space-y-6">
        {RECOMMENDATIONS.map((r, i) => (
          <li key={i} className={`flex items-start gap-4 ${r.active ? '' : 'opacity-60'}`}>
            <span
              className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${
                r.active ? 'bg-primary-fixed shadow-[0_0_8px_#90f7bf]' : 'bg-slate-500'
              }`}
            />
            <div>
              <p className="font-bold text-sm leading-tight mb-1">{r.title}</p>
              <p className="text-xs text-slate-400">{r.desc}</p>
            </div>
          </li>
        ))}
      </ul>

      <button className="mt-10 w-full py-4 border border-white/20 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
        Explore Advisory Dashboard
      </button>
    </div>
  )
}

/* ─── SpendingCard ─────────────────────────────────────────────── */
const SPENDING = [
  { color: 'bg-primary',             label: 'Housing & Fixed',  amount: '$3,500', pct: '42%' },
  { color: 'bg-secondary',           label: 'Investments',      amount: '$1,800', pct: '21%' },
  { color: 'bg-primary-fixed-dim',   label: 'Discretionary',   amount: '$1,420', pct: '17%' },
  { color: 'bg-surface-container-high', label: 'Others',        amount: '$1,700', pct: '20%' },
]

function SpendingCard() {
  return (
    <div className="col-span-7 bg-surface-container-lowest rounded-xl p-8 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-headline text-lg font-bold">Spending Allocation</h3>
        <select className="bg-surface-container border-none text-[10px] font-bold uppercase rounded-lg px-3 py-1 outline-none">
          <option>Top Categories</option>
          <option>Detailed View</option>
        </select>
      </div>

      <div className="flex items-center gap-12">
        {/* Simulated donut */}
        <div className="relative w-48 h-48 flex items-center justify-center flex-shrink-0">
          <div className="absolute inset-0 rounded-full border-[18px] border-surface-container" />
          <div className="absolute inset-0 rounded-full border-[18px] border-primary border-t-transparent border-r-transparent transform rotate-45" />
          <div className="absolute inset-0 rounded-full border-[18px] border-secondary border-b-transparent border-l-transparent transform -rotate-12" />
          <div className="flex flex-col items-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
            <p className="text-xl font-headline font-extrabold">$8,420</p>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          {SPENDING.map(s => (
            <div key={s.label} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${s.color}`} />
                <p className="text-sm font-medium">{s.label}</p>
              </div>
              <p className="text-sm font-bold">
                {s.amount}{' '}
                <span className="text-[10px] font-medium text-slate-400 ml-2">{s.pct}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── ReportFooter ─────────────────────────────────────────────── */
function ReportFooter() {
  return (
    <footer className="mt-12 pt-8 border-t border-slate-200/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-surface-container-high rounded-full flex items-center justify-center text-primary">
          <span className="material-symbols-outlined">verified_user</span>
        </div>
        <div>
          <p className="text-xs font-bold text-on-surface">Data Integrity Confirmed</p>
          <p className="text-[10px] text-slate-500">
            Sourced from 3 Tier-1 credit bureaus and 12 linked financial institutions.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="text-right">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Model Version</p>
          <p className="text-xs font-bold text-on-surface">LendFlow v4.2 Risk Engine</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Last Computation</p>
          <p className="text-xs font-bold text-on-surface">Oct 31, 23:59 GMT</p>
        </div>
        <div className="h-8 w-px bg-slate-200" />
        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center opacity-40 hover:opacity-100 transition-all">
          <span className="material-symbols-outlined text-primary">workspace_premium</span>
        </div>
      </div>
    </footer>
  )
}