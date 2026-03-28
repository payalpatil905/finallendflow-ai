import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { downloadLoanReportPdf, fetchLoanReport, fetchReportSummary } from '../services/reportService';

/**
 * fmtMoney helper to format numbers as $1,234
 */
function fmtMoney(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [summary, setSummary] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const selectedLoanId = searchParams.get('loanId');

  useEffect(() => {
    void loadSummary(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    if (!summary?.loans?.length) return;
    const targetLoanId = selectedLoanId || summary.loans[0].id;
    void loadReport(targetLoanId);
  }, [summary, selectedLoanId]);

  async function loadSummary(searchValue) {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const nextSummary = await fetchReportSummary(token, searchValue);
      setSummary(nextSummary || { loans: [] });
    } catch (loadError) {
      setError(loadError.message || 'Unable to load reports');
    } finally {
      setLoading(false);
    }
  }

  async function loadReport(loanId) {
    try {
      const token = localStorage.getItem('token');
      const report = await fetchLoanReport(token, loanId);
      setSelectedReport(report);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load selected report');
    }
  }

  const handleSearchSubmit = () => {
    const next = new URLSearchParams(searchParams);
    if (search.trim()) next.set('search', search.trim());
    else next.delete('search');
    next.delete('loanId');
    setSearchParams(next);
  };

  const handleDownload = async () => {
    if (!selectedReport) return;
    try {
      setDownloading(true);
      const token = localStorage.getItem('token');
      const blob = await downloadLoanReportPdf(token, selectedReport.loan.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `lendflow-report-${selectedReport.applicant.name.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError.message || 'Unable to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-lg font-semibold text-slate-500 animate-pulse">Loading enterprise risk reports...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto">
      {/* Hero Search Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-surface-container-lowest p-6 rounded-[28px] shadow-sm space-y-4 border border-outline-variant/10">
            <h2 className="text-xl font-bold text-on-surface font-headline">Application reports</h2>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Applicant name</label>
                <input 
                  className="w-full px-4 py-3 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm" 
                  type="text" 
                  placeholder="Seach by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                />
              </div>
              <button 
                onClick={handleSearchSubmit}
                className="w-full bg-primary text-on-primary font-bold py-3.5 rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 transform active:scale-95 shadow-lg"
              >
                <span className="material-symbols-outlined text-sm">search</span>
                Find Reports
              </button>
            </div>
          </div>

          {/* Recent Results List */}
          <div className="space-y-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Recent Results</p>
            <div className="space-y-3">
              {summary?.loans?.map((loan) => (
                <button
                  key={loan.id}
                  onClick={() => setSearchParams((curr) => {
                    const next = new URLSearchParams(curr);
                    next.set('loanId', loan.id);
                    return next;
                  })}
                  className={`w-full p-4 rounded-2xl flex justify-between items-center transition-all duration-200 border transform active:scale-[0.98] ${
                    selectedReport?.loan.id === loan.id 
                    ? 'bg-primary border-primary shadow-lg shadow-primary/20 text-white' 
                    : 'bg-white border-outline-variant/10 hover:border-primary/30 text-slate-900 group shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      selectedReport?.loan.id === loan.id ? 'bg-white/20' : 'bg-slate-100 text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors'
                    }`}>
                      {loan.applicant.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="font-bold">{loan.applicant}</p>
                      <p className={`text-[10px] uppercase font-bold tracking-tight ${selectedReport?.loan.id === loan.id ? 'opacity-80' : 'text-slate-400'}`}>Ref: LF-{loan.id.slice(-4).toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-lg">{fmtMoney(loan.amount)}</p>
                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                      selectedReport?.loan.id === loan.id ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
                    }`}>Risk {loan.riskScore || 'N/A'}</span>
                  </div>
                </button>
              ))}
              {!summary?.loans?.length && <div className="p-6 text-center text-slate-400 text-sm italic">No reports found matching your criteria.</div>}
            </div>
          </div>
        </div>

        {/* Main Report Content */}
        <div className="lg:col-span-8 space-y-8 min-h-[600px]">
          {error && <div className="p-4 bg-error-container text-on-error-container rounded-2xl font-bold flex items-center gap-3 animate-bounce">
            <span className="material-symbols-outlined">error</span> {error}
          </div>}

          {selectedReport ? (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
              {/* Report Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
                <div>
                  <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full mb-4 tracking-tighter uppercase">Verified Application</span>
                  <h1 className="text-5xl font-black text-on-surface font-headline leading-none">{selectedReport.applicant.name}</h1>
                  <p className="text-slate-500 font-medium mt-3">
                    Application ID: <span className="text-slate-900 font-bold">#LF-{selectedReport.loan.id.slice(-8).toUpperCase()}</span> • 
                    <span className="ml-2">Last updated 2 mins ago</span>
                  </p>
                </div>
                <button 
                  onClick={handleDownload}
                  disabled={downloading}
                  className="flex items-center gap-3 px-8 py-4 bg-secondary-container text-on-secondary-container font-black rounded-full hover:bg-secondary-container/90 transition-all active:scale-95 shadow-lg shadow-blue-500/10 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">{downloading ? 'sync' : 'download'}</span>
                  {downloading ? 'Generating PDF...' : 'Download PDF Report'}
                </button>
              </div>

              {/* Primary KPIs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KPICard label="Risk Score" value={selectedReport.metrics.riskScore} subValue={selectedReport.metrics.riskScore > 75 ? 'Optimal' : 'Needs Review'} color="primary" />
                <KPICard label="Confidence" value={`${selectedReport.metrics.confidence}%`} subValue="High Integrity" color="secondary" />
                <div className="bg-primary p-8 rounded-3xl shadow-xl flex flex-col items-center justify-center text-center text-white relative overflow-hidden group">
                  <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mb-3">Final Decision</p>
                  <span className="text-3xl font-black font-headline tracking-tight relative z-10">{selectedReport.decision.result.toUpperCase()}</span>
                  <span className="material-symbols-outlined text-white/20 mt-3 text-4xl fill-1 group-hover:scale-110 transition-transform relative z-10">verified</span>
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Chart Analysis */}
                <div className="bg-surface-container-lowest p-8 rounded-[32px] shadow-sm space-y-8 border border-outline-variant/10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black text-slate-800 font-headline">Risk Profile Analysis</h3>
                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
                      <span className="material-symbols-outlined text-slate-300">bar_chart</span>
                    </div>
                  </div>
                  <div className="space-y-8">
                    <ProgressBar label="Risk Score Performance" value={selectedReport.metrics.riskScore} color="bg-primary" />
                    <ProgressBar label="Confidence Rating" value={selectedReport.metrics.confidence} color="bg-secondary" />
                    <ProgressBar label="Debt-to-Income (Inv)" value={Math.max(0, 100 - selectedReport.metrics.dtiRatio)} color="bg-amber-500" />
                  </div>
                </div>

                {/* Recommendations Card */}
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-outline-variant/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700"></div>
                  <h3 className="text-xl font-black text-slate-800 font-headline mb-6 relative z-10">AI Recommendations</h3>
                  <div className="space-y-4 relative z-10">
                    {selectedReport.decision.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="mt-1 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                          <span className="material-symbols-outlined text-[16px] font-bold">check</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-700 leading-tight">{rec}</p>
                      </div>
                    ))}
                    <div className="pt-6 mt-6 border-t border-slate-100">
                      <div className="p-4 bg-slate-50 rounded-2xl">
                         <p className="text-xs text-slate-500 italic leading-relaxed">"{selectedReport.decision.aiReason}"</p>
                      </div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-4">Auto-generated by Risk Engine v4.2.0</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Application Values */}
              <div className="bg-surface-container-low p-8 rounded-[32px] border border-white/50 shadow-inner">
                <h3 className="text-xl font-black text-slate-800 font-headline mb-8">Snapshot Application Values</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                  <DataUnit label="Loan Amount" value={fmtMoney(selectedReport.loan.amount)} />
                  <DataUnit label="Monthly Income" value={fmtMoney(selectedReport.metrics.monthlyIncome)} />
                  <DataUnit label="Existing Debt" value={fmtMoney(selectedReport.metrics.existingDebt)} />
                  <DataUnit label="Credit Score" value={selectedReport.metrics.creditScore || 'N/A'} />
                </div>
              </div>

              {/* Decision Path */}
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xl font-black text-slate-800 font-headline uppercase tracking-tight">Logical Decision Path</h3>
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest bg-white px-3 py-1 rounded-full border border-slate-100">AI-DRIVEN ENGINE</span>
                </div>
                <div className="space-y-3">
                  {selectedReport.decision.path.map((step, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl flex items-center justify-between border border-outline-variant/10 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group">
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">0{idx + 1}</span>
                        <p className="font-bold text-slate-700">{step.rule}</p>
                      </div>
                      <span className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-widest uppercase ${
                        step.result === 'YES' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-50 text-red-600'
                      }`}>
                        {step.result}
                      </span>
                    </div>
                  ))}
                  
                  {/* Result Final Summary Card */}
                  <div className="bg-on-surface text-white p-6 rounded-3xl shadow-xl flex items-center justify-between mt-10 relative overflow-hidden">
                    <div className="flex items-center gap-5 relative z-10">
                      <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
                        <span className="material-symbols-outlined text-3xl">terminal</span>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">Final Outcome Verification</p>
                        <p className="text-2xl font-black font-headline">SYSTEM STATE: {selectedReport.decision.result.toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="text-right relative z-10">
                      <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">Confidence Score</p>
                      <p className="text-3xl font-black font-headline text-emerald-400">{selectedReport.metrics.confidence}%</p>
                    </div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none"></div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-[40px] border border-dashed border-slate-200">
               <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                 <span className="material-symbols-outlined text-4xl text-slate-300">analytics</span>
               </div>
               <h3 className="text-2xl font-black text-slate-800 font-headline mb-2">No Report Selected</h3>
               <p className="text-slate-500 max-w-sm">Select an applicant from the sidebar list to view their comprehensive risk analysis and AI decision path.</p>
            </div>
          )}
        </div>
      </section>

      {/* Sticky Floating Action */}
      <div className="fixed bottom-8 right-8 z-50">
        <button className="bg-slate-900 text-white pl-6 pr-8 py-4 rounded-full shadow-2xl flex items-center gap-4 hover:scale-110 active:scale-95 transition-all group">
          <span className="material-symbols-outlined fill-1 group-hover:animate-pulse">bolt</span>
          <span className="font-bold text-sm tracking-tight uppercase">Next Simulation</span>
        </button>
      </div>
    </div>
  );
}

function KPICard({ label, value, subValue, color }) {
  const accentClass = color === 'primary' ? 'border-primary' : 'border-secondary';
  const textClass = color === 'primary' ? 'text-primary' : 'text-secondary';
  const subTextClass = color === 'primary' ? 'text-emerald-600' : 'text-blue-600';

  return (
    <div className={`bg-white p-8 rounded-[32px] border-l-[6px] ${accentClass} shadow-sm flex flex-col items-center justify-center text-center transition-transform hover:scale-105 duration-300`}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{label}</p>
      <span className={`text-6xl font-black font-headline ${textClass}`}>{value}</span>
      <p className={`text-[11px] font-bold mt-3 uppercase tracking-wider ${subTextClass}`}>{subValue}</p>
    </div>
  );
}

function ProgressBar({ label, value, color }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{label}</p>
        <p className="text-lg font-black text-slate-900">{value}%</p>
      </div>
      <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${color} shadow-[0_0_12px_rgba(0,0,0,0.1)]`} 
          style={{ width: `${value}%` }} 
        />
      </div>
    </div>
  );
}

function DataUnit({ label, value }) {
  return (
    <div className="space-y-1 group">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-primary transition-colors">{label}</p>
      <p className="text-2xl font-black text-slate-900 font-headline group-hover:text-primary-container transition-colors tracking-tight">{value}</p>
    </div>
  );
}
