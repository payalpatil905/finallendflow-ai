import { useState, useEffect, useCallback } from 'react';
import { 
  simulateDebtPayoff, 
  simulateWhatIf, 
  simulateEligibility, 
  simulateEmi 
} from '../services/simulatorService';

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

export default function SimulatorPage() {
  const token = localStorage.getItem('token');

  // --- 1. Debt Payoff Simulator State ---
  const [debtPayoffInput, setDebtPayoffInput] = useState({
    currentDebt: 45000,
    monthlyPayment: 1200,
    interestRate: 7.5,
  });
  const [debtPayoffResult, setDebtPayoffResult] = useState(null);

  // --- 2. What If Simulator State ---
  const [whatIfInput, setWhatIfInput] = useState({
    currentDebt: 45000,
    amountTheyWantToPayExtra: 500,
    monthlyIncome: 8500,
    existingMonthlyEMI: 1200,
  });
  const [whatIfResult, setWhatIfResult] = useState(null);

  // --- 3. Loan Eligibility Simulator State ---
  const [eligibilityInput, setEligibilityInput] = useState({
    desiredLoanAmount: 250000,
    desiredTenureMonths: 360,
    monthlyIncome: 8500,
    existingDebt: 1200,
  });
  const [eligibilityResult, setEligibilityResult] = useState(null);

  // --- 4. EMI Calculator State ---
  const [emiInput] = useState({
    loanAmount: 250000,
    interestRate: 8.5,
    tenureMonths: 360,
    monthlyIncome: 8500,
  });
  const [emiResult, setEmiResult] = useState(null);

  // API Call Handlers
  const handleDebtPayoffCalc = useCallback(async () => {
    try {
      const res = await simulateDebtPayoff(token, debtPayoffInput);
      setDebtPayoffResult(res);
    } catch (err) {
      console.error('Debt Payoff error:', err);
    }
  }, [token, debtPayoffInput]);

  const handleWhatIfCalc = useCallback(async () => {
    try {
      const res = await simulateWhatIf(token, whatIfInput);
      setWhatIfResult(res);
    } catch (err) {
      console.error('What If error:', err);
    }
  }, [token, whatIfInput]);

  const handleEligibilityCalc = useCallback(async () => {
    try {
      const res = await simulateEligibility(token, eligibilityInput);
      setEligibilityResult(res);
    } catch (err) {
      console.error('Eligibility error:', err);
    }
  }, [token, eligibilityInput]);

  const handleEmiCalc = useCallback(async () => {
    try {
      const res = await simulateEmi(token, emiInput);
      setEmiResult(res);
    } catch (err) {
      console.error('EMI Calc error:', err);
    }
  }, [token, emiInput]);

  // Initial calculations and updates on input change
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { handleDebtPayoffCalc(); }, [handleDebtPayoffCalc]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { handleWhatIfCalc(); }, [handleWhatIfCalc]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { handleEligibilityCalc(); }, [handleEligibilityCalc]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { handleEmiCalc(); }, [handleEmiCalc]);

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* Hero Title */}
      <section>
        <h2 className="text-4xl font-extrabold text-on-surface tracking-tight font-headline">AI Loan Simulator</h2>
        <p className="text-slate-500 mt-2 text-lg">Harness predictive intelligence to optimize your financial trajectory.</p>
      </section>

      {/* Feature 1: Debt Payoff Simulator */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold flex items-center gap-2 font-headline">
            <span className="material-symbols-outlined text-primary">payments</span>
            Debt Payoff Simulator
          </h3>
        </div>
        <div className="grid grid-cols-12 gap-6">
          {/* Input Card */}
          <div className="col-span-12 lg:col-span-4 bg-surface-container-low p-6 rounded-3xl space-y-6 border border-outline-variant/10">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Debt</label>
                <div className="relative mt-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-primary">₹</span>
                  <input 
                    className="w-full bg-surface-container-lowest border-none rounded-2xl p-4 pl-8 font-headline text-xl font-bold text-primary focus:ring-2 focus:ring-primary/20" 
                    type="number" 
                    value={debtPayoffInput.currentDebt}
                    onChange={(e) => setDebtPayoffInput({...debtPayoffInput, currentDebt: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Monthly Payment</label>
                <div className="relative mt-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <input 
                    className="w-full bg-surface-container-lowest border-none rounded-2xl p-4 pl-8 font-headline text-xl font-bold focus:ring-2 focus:ring-primary/20" 
                    type="number"
                    value={debtPayoffInput.monthlyPayment}
                    onChange={(e) => setDebtPayoffInput({...debtPayoffInput, monthlyPayment: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Annual Interest %</label>
                <div className="relative mt-1">
                  <input 
                    className="w-full bg-surface-container-lowest border-none rounded-2xl p-4 font-headline text-xl font-bold focus:ring-2 focus:ring-primary/20" 
                    type="number"
                    step="0.1"
                    value={debtPayoffInput.interestRate}
                    onChange={(e) => setDebtPayoffInput({...debtPayoffInput, interestRate: Number(e.target.value)})}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">%</span>
                </div>
              </div>
            </div>
          </div>
          {/* Results & Visual */}
          <div className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/10 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clear Debt In</p>
              <p className="text-3xl font-extrabold text-primary mt-1">
                {debtPayoffResult?.monthsRemaining || 0} <span className="text-sm font-medium text-slate-500">Months</span>
              </p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/10 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Interest</p>
              <p className="text-3xl font-extrabold text-on-surface mt-1">{fmtMoney(debtPayoffResult?.totalInterestPayable)}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/10 flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Amount</p>
              <p className="text-3xl font-extrabold text-on-surface mt-1">{fmtMoney(debtPayoffResult?.totalAmountPayable)}</p>
            </div>
            {/* Line Chart Visual - simplified SVG from original design */}
            <div className="col-span-1 md:col-span-3 bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/10 relative overflow-hidden min-h-[200px]">
              <div className="flex justify-between items-end mb-8 relative z-10">
                <div>
                  <h4 className="font-bold text-on-surface font-headline">Debt Reduction Projection</h4>
                  <p className="text-sm text-slate-500">Visualizing your path to zero balance</p>
                </div>
                {debtPayoffResult?.debtClearedPercentByMonth?.length > 0 && (
                  <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {((100 / (debtPayoffResult.monthsRemaining || 1)).toFixed(1))}% Monthly Reduction
                  </span>
                )}
              </div>
              <div className="h-32 w-full flex items-end gap-1 relative">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#006641" stopOpacity="0.2"></stop>
                      <stop offset="100%" stopColor="#006641" stopOpacity="0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M0,20 Q25,25 50,45 T100,85 L100,100 L0,100 Z" fill="url(#chartGradient)"></path>
                  <path d="M0,20 Q25,25 50,45 T100,85" fill="none" stroke="#004c2f" strokeWidth="2"></path>
                </svg>
                <div className="absolute bottom-0 left-0 w-full flex justify-between px-2 text-[10px] font-bold text-slate-400 pt-2 border-t border-slate-100">
                  <span>MONTH 1</span>
                  <span>{Math.round((debtPayoffResult?.monthsRemaining || 0) / 4)}</span>
                  <span>{Math.round((debtPayoffResult?.monthsRemaining || 0) / 2)}</span>
                  <span>{Math.round((debtPayoffResult?.monthsRemaining || 0) * 0.75)}</span>
                  <span>{debtPayoffResult?.monthsRemaining || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature 2: What If Simulator */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-bold flex items-center gap-2 font-headline">
            <span className="material-symbols-outlined text-secondary">query_stats</span>
            What If Simulator
          </h3>
        </div>
        <div className="grid grid-cols-12 gap-6">
          {/* Prediction Banner */}
          <div className="col-span-12 lg:col-span-7 bg-gradient-to-br from-primary to-primary-container p-8 rounded-3xl text-white flex flex-col justify-between min-h-[320px] shadow-2xl shadow-primary/20 relative overflow-hidden">
            <div className="relative z-10">
              <span className="bg-white/20 backdrop-blur-md px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">AI Prediction</span>
              <h4 className="text-4xl md:text-5xl font-extrabold mt-6 leading-tight font-headline">
                {whatIfResult?.message || 'Increasing monthly payment builds equity faster.'}
              </h4>
            </div>
            <div className="flex items-center gap-4 mt-8 relative z-10">
              <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                <span className="material-symbols-outlined fill-1">auto_awesome</span>
              </div>
              <p className="text-sm font-medium opacity-90">
                You will save <span className="font-bold underlineDecoration-emerald-300">{whatIfResult?.monthsSavedComparedToMinimumPayment || 0} months</span> and reduce debt to <span className="font-bold">{fmtMoney(whatIfResult?.newDebtAfterExtraPayment)}</span>.
              </p>
            </div>
            {/* Background design elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>
          </div>
          {/* Input Section */}
          <div className="col-span-12 lg:col-span-5 bg-surface-container-low p-8 rounded-3xl flex flex-col justify-between border border-outline-variant/10">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Extra Monthly Payment</label>
                  <span className="text-lg font-black text-primary font-headline">{fmtMoney(whatIfInput.amountTheyWantToPayExtra)}</span>
                </div>
                <input 
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary" 
                  type="range" 
                  min="0" 
                  max="5000" 
                  step="50"
                  value={whatIfInput.amountTheyWantToPayExtra}
                  onChange={(e) => setWhatIfInput({...whatIfInput, amountTheyWantToPayExtra: Number(e.target.value)})}
                />
                <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <span>₹0</span>
                  <span>₹2,500</span>
                  <span>₹5,000+</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Monthly Income</label>
                  <input 
                    className="w-full bg-white border-none rounded-2xl p-4 font-bold text-lg focus:ring-2 focus:ring-primary/20 shadow-sm" 
                    type="number" 
                    value={whatIfInput.monthlyIncome}
                    onChange={(e) => setWhatIfInput({...whatIfInput, monthlyIncome: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Existing EMI</label>
                  <input 
                    className="w-full bg-white border-none rounded-2xl p-4 font-bold text-lg focus:ring-2 focus:ring-primary/20 shadow-sm" 
                    type="number" 
                    value={whatIfInput.existingMonthlyEMI}
                    onChange={(e) => setWhatIfInput({...whatIfInput, existingMonthlyEMI: Number(e.target.value)})}
                  />
                </div>
              </div>
            </div>
            <button onClick={handleWhatIfCalc} className="w-full mt-8 py-4 bg-on-surface text-white rounded-full font-bold hover:bg-slate-800 transition-all transform active:scale-95 shadow-lg">
              Recalculate Scenario
            </button>
          </div>
          {/* Metrics */}
          <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard icon="timer" label="Time Saved" value={`${whatIfResult?.monthsSavedComparedToMinimumPayment || 0} Months`} color="bg-secondary/10 text-secondary" />
            <MetricCard icon="donut_large" label="New DTI Ratio" value={`${whatIfResult?.newDebtToIncomeRatio || 0}%`} color="bg-emerald-100 text-emerald-700" />
            <MetricCard icon="verified" label="AI Risk Score" value={`${whatIfResult?.newRiskScore || 0} / 100`} color="bg-primary/10 text-primary" />
            <MetricCard icon="savings" label="Approval Probability" value={`${whatIfResult?.newApprovalProbability || 0}%`} color="bg-orange-100 text-orange-700" />
          </div>
        </div>
      </section>

      {/* Feature 3 & 4 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Loan Eligibility Simulator */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-2 font-headline">
            <span className="material-symbols-outlined text-primary">account_balance</span>
            Loan Eligibility
          </h3>
          <div className="bg-surface-container-low p-8 rounded-3xl space-y-8 border border-outline-variant/10">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Desired Loan</label>
                <div className="relative">
                   <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                   <input className="w-full bg-white border-none rounded-2xl p-4 pl-8 font-headline font-bold text-lg focus:ring-2 focus:ring-primary/20 shadow-sm" type="number" 
                    value={eligibilityInput.desiredLoanAmount}
                    onChange={(e) => setEligibilityInput({...eligibilityInput, desiredLoanAmount: Number(e.target.value)})}
                   />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tenure (Months)</label>
                <input className="w-full bg-white border-none rounded-2xl p-4 font-headline font-bold text-lg focus:ring-2 focus:ring-primary/20 shadow-sm" type="number" 
                  value={eligibilityInput.desiredTenureMonths}
                  onChange={(e) => setEligibilityInput({...eligibilityInput, desiredTenureMonths: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm space-y-6 relative overflow-hidden border border-slate-100">
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Eligibility Status</p>
                  <h4 className={`text-6xl font-black mt-2 ${eligibilityResult?.eligible ? 'text-primary' : 'text-error'}`}>
                    {eligibilityResult?.eligible ? 'YES' : 'NO'}
                  </h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Risk Level</p>
                  <div className="flex gap-1 justify-end">
                    <div className={`h-2 w-8 rounded-full ${eligibilityResult?.riskLevelAfterTakingLoan === 'low' ? 'bg-primary' : 'bg-slate-200'}`}></div>
                    <div className={`h-2 w-8 rounded-full ${eligibilityResult?.riskLevelAfterTakingLoan === 'medium' ? 'bg-primary' : 'bg-slate-200'}`}></div>
                    <div className={`h-2 w-8 rounded-full ${eligibilityResult?.riskLevelAfterTakingLoan === 'high' ? 'bg-error' : 'bg-slate-200'}`}></div>
                  </div>
                  <p className="text-xs font-bold text-primary mt-2 uppercase tracking-tight">{eligibilityResult?.riskLevelAfterTakingLoan || 'PENDING'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100 relative z-10">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Max Eligible</p>
                  <p className="text-2xl font-black text-on-surface font-headline">{fmtMoney(eligibilityResult?.maximumEligibleLoanAmount)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Recommended EMI</p>
                  <p className="text-2xl font-black text-on-surface font-headline">{fmtMoney(eligibilityResult?.recommendedEmiAmount)}/mo</p>
                </div>
              </div>
              {/* Absctract circle decoration */}
              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-primary/5 rounded-full blur-2xl"></div>
            </div>
          </div>
        </section>

        {/* EMI Calculator */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold flex items-center gap-2 font-headline">
            <span className="material-symbols-outlined text-secondary">calculate</span>
            EMI Calculator
          </h3>
          <div className="bg-surface-container-low p-8 rounded-3xl space-y-8 border border-outline-variant/10">
            <div className="bg-white p-8 rounded-3xl flex items-center justify-between border-l-8 border-primary shadow-sm">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Calculated Monthly EMI</p>
                <p className="text-5xl font-black text-primary tracking-tight font-headline mt-1">{fmtMoney(emiResult?.monthlyEmiAmount)}</p>
              </div>
              <div className="text-right">
                <div className="h-16 w-16 rounded-full border-4 border-primary/10 border-t-primary flex items-center justify-center relative shadow-inner">
                  <span className="text-xs font-black text-primary">{emiResult?.percentOfMonthlyIncomeConsumed || 0}%</span>
                </div>
                <p className="text-[8px] font-bold text-slate-400 uppercase mt-2 tracking-widest text-center">OF INCOME</p>
              </div>
            </div>
            {/* Visual Breakdown UI */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Principal vs Interest Breakdown</span>
                <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Interest: {emiResult?.totalInterestPayable && emiResult?.totalAmountPayable ? Math.round((emiResult.totalInterestPayable / emiResult.totalAmountPayable) * 100) : 0}%
                </span>
              </div>
              <div className="w-full h-10 bg-slate-100 rounded-2xl flex overflow-hidden shadow-inner border border-slate-50">
                <div className="h-full bg-primary flex items-center justify-center transition-all duration-1000" style={{ width: `${emiResult?.totalInterestPayable && emiResult?.totalAmountPayable ? 100 - Math.round((emiResult.totalInterestPayable / emiResult.totalAmountPayable) * 100) : 75}%` }}>
                  <span className="text-[10px] text-white font-bold">PRINCIPAL</span>
                </div>
                <div className="h-full bg-secondary-container flex items-center justify-center transition-all duration-1000" style={{ width: `${emiResult?.totalInterestPayable && emiResult?.totalAmountPayable ? Math.round((emiResult.totalInterestPayable / emiResult.totalAmountPayable) * 100) : 25}%` }}>
                  <span className="text-[10px] text-secondary font-bold">INTEREST</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
                <div className="flex items-center gap-2">
                   <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                   <span>Principal: {fmtMoney(emiInput.loanAmount)}</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-2.5 h-2.5 rounded-full bg-secondary-container"></div>
                   <span>Interest: {fmtMoney(emiResult?.totalInterestPayable)}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button className="py-4 px-4 bg-white border border-outline-variant/30 rounded-full text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm active:scale-95">
                <span className="material-symbols-outlined text-sm">download</span> Amortization
              </button>
              <button className="py-4 px-4 bg-on-surface text-white rounded-full text-sm font-bold shadow-lg hover:bg-slate-800 transition-all active:scale-95">Compare Loans</button>
            </div>
          </div>
        </section>
      </div>

      {/* Global Insights Card */}
      <section className="bg-surface-container-highest rounded-3xl p-10 flex flex-col md:flex-row items-center gap-10 overflow-hidden relative border border-outline-variant/10 group">
        <div className="flex-1 space-y-6 z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-white/50 backdrop-blur-md rounded-full shadow-sm">
            <span className="material-symbols-outlined text-primary text-sm fill-1">bolt</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-900">Premium Insight</span>
          </div>
          <h3 className="text-4xl font-extrabold text-on-surface leading-tight font-headline">Your Portfolio is 12% more efficient than last quarter.</h3>
          <p className="text-slate-600 max-w-lg text-lg">Our AI analysis suggests that refinancing your secondary debt could save you an additional ₹35,000 monthly. Would you like to view the comparison?</p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button className="px-10 py-4 bg-primary text-white font-bold rounded-full hover:scale-105 transition-transform shadow-xl shadow-primary/20">Explore Refinance</button>
            <button className="px-10 py-4 font-bold text-on-surface hover:bg-white/30 rounded-full transition-colors border border-outline-variant/20">Dismiss</button>
          </div>
        </div>
        <div className="w-full md:w-1/3 relative z-10 transition-transform duration-500 group-hover:scale-105">
          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[32px] shadow-2xl space-y-6 border border-white/50">
            <div className="flex items-center justify-between">
              <span className="font-black text-slate-800 uppercase tracking-widest text-xs">Asset Growth</span>
              <span className="text-primary font-black text-sm bg-emerald-50 px-2 py-1 rounded-lg">+18.4%</span>
            </div>
            <div className="flex items-end gap-2 h-32 pt-4">
              <div className="flex-1 bg-slate-100 rounded-xl h-[40%] hover:h-[50%] transition-all"></div>
              <div className="flex-1 bg-slate-100 rounded-xl h-[60%] hover:h-[70%] transition-all"></div>
              <div className="flex-1 bg-slate-100 rounded-xl h-[55%] hover:h-[65%] transition-all"></div>
              <div className="flex-1 bg-slate-100 rounded-xl h-[80%] hover:h-[90%] transition-all"></div>
              <div className="flex-1 bg-primary rounded-xl h-[100%] shadow-[0_0_30px_rgba(0,76,47,0.4)]"></div>
            </div>
          </div>
        </div>
        {/* Abstract Graphic Background */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none"></div>
        <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-emerald-100/20 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      {/* Footer Disclaimer */}
      <footer className="pt-12 border-t border-slate-100 pb-8">
         <div className="flex flex-col md:flex-row justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-widest gap-6">
            <div className="flex gap-8">
              <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
              <a className="hover:text-primary transition-colors" href="#">Financial Disclosure</a>
              <a className="hover:text-primary transition-colors" href="#">AI Ethics</a>
            </div>
            <p>© 2024 LendFlow AI. Financial simulations are predictive and illustrative.</p>
         </div>
      </footer>
    </div>
  );
}

function MetricCard({ icon, label, value, color }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-outline-variant/10 flex items-center gap-5 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center`}>
        <span className="material-symbols-outlined text-2xl">{icon}</span>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-xl font-black text-on-surface font-headline mt-1">{value}</p>
      </div>
    </div>
  );
}
