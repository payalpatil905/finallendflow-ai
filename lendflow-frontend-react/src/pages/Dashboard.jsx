import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Dashboard({ setIsAuthenticated }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");
    setIsAuthenticated(false);
    navigate("/login");
  };

  // Loan approval logic state
  const [loanData, setLoanData] = useState({
    creditScore: null,
    status: 'Pending',
    risk: 'Unknown',
    loading: false
  });

  // Fetch real loan data from the backend
  const checkLoanStatus = async () => {
    setLoanData(prev => ({ ...prev, loading: true }));
    try {
      const token = localStorage.getItem('token');
      // Fix import.meta.env usage
      const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";
      
      const response = await fetch(`${API_BASE_URL}/api/loans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success && data.count > 0) {
        const latest = data.data[0];
        setLoanData({ 
          creditScore: latest.riskScore || 'N/A', 
          status: latest.status.charAt(0).toUpperCase() + latest.status.slice(1), 
          risk: latest.riskLevel || 'Unknown',
          loading: false
        });
      } else {
        setLoanData({ creditScore: '---', status: 'No Loans Found', risk: 'N/A', loading: false });
      }
    } catch (error) {
      console.error('Error fetching loan status:', error);
      setLoanData(prev => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Content Grid */}
          {/* Editorial Content Grid */}
          <div className="px-10 mt-8 max-w-7xl mx-auto">
            {/* Hero Section: Confidence & Status */}
            <div className="grid grid-cols-12 gap-8 items-start">
              {/* Left: Main Insight Card (Bento Large) */}
              <div className="col-span-8 space-y-8">
                <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[24px_0_40px_rgba(17,28,44,0.02)] border border-outline-variant/10">
                  <div className="flex justify-between items-start mb-10">
                    <div>
                      <span className="px-3 py-1 bg-on-primary-container text-primary font-label text-[10px] font-bold tracking-widest uppercase rounded-full">Automated Decision</span>
                      <h3 className="font-headline font-extrabold text-4xl text-on-surface mt-4 tracking-tight">{loanData.status}</h3>
                      <p className="text-secondary mt-2 max-w-md">LendFlow AI has analyzed 124 data points to reach this decision with high architectural certainty.</p>
                      <p className="text-secondary mt-2">Credit Score: {loanData.creditScore || '---'} | Risk Level: {loanData.risk}</p>
                      <button onClick={checkLoanStatus} className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold hover:bg-primary-container">Check Loan Status</button>
                    </div>
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <svg className="absolute inset-0 w-full h-full -rotate-90">
                        <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
                        <circle className="text-primary" cx="64" cy="64" fill="transparent" r="58" strokeDasharray="364.4" strokeDashoffset="21.1" strokeWidth="8"></circle>
                      </svg>
                      <div className="text-center">
                        <span className="block font-headline font-bold text-2xl text-on-surface leading-none">{loanData.creditScore || '---'}</span>
                        <span className="text-[10px] text-secondary font-label uppercase tracking-tighter">Credit Score</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-12">
                    {/* Positive Factors */}
                    <section>
                      <div className="flex items-center gap-2 mb-6">
                        <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        <h4 className="font-headline font-bold text-on-surface">Positive Factors</h4>
                      </div>
                      <ul className="space-y-6">
                        <li className="group">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-body font-semibold text-on-surface">Stable Monthly Income</span>
                            <span className="text-[10px] px-2 py-0.5 bg-surface-container text-primary font-bold rounded-sm">HIGH IMPACT</span>
                          </div>
                          <p className="text-xs text-secondary leading-relaxed">Verified consistent deposits over the last 24 months exceeding the 3x threshold.</p>
                        </li>
                        <li className="group">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-body font-semibold text-on-surface">Credit Age</span>
                            <span className="text-[10px] px-2 py-0.5 bg-surface-container text-primary font-bold rounded-sm">MODERATE</span>
                          </div>
                          <p className="text-xs text-secondary leading-relaxed">Average account age of 8.4 years demonstrates long-term credit reliability.</p>
                        </li>
                      </ul>
                    </section>
                    {/* Areas for Improvement */}
                    <section>
                      <div className="flex items-center gap-2 mb-6">
                        <span className="material-symbols-outlined text-error">error_outline</span>
                        <h4 className="font-headline font-bold text-on-surface">Areas for Improvement</h4>
                      </div>
                      <ul className="space-y-6">
                        <li className="group">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-body font-semibold text-on-surface">Debt-to-Income Ratio</span>
                            <span className="text-[10px] px-2 py-0.5 bg-error-container text-on-error-container font-bold rounded-sm">CRITICAL</span>
                          </div>
                          <p className="text-xs text-secondary leading-relaxed">Current DTI of 42% is above the enterprise threshold of 36%.</p>
                        </li>
                        <li className="group">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-body font-semibold text-on-surface">Credit Utilization</span>
                            <span className="text-[10px] px-2 py-0.5 bg-secondary-container text-on-secondary-container font-bold rounded-sm">HIGH IMPACT</span>
                          </div>
                          <p className="text-xs text-secondary leading-relaxed">Utilization at 68% across revolving accounts is negatively affecting the score.</p>
                        </li>
                      </ul>
                    </section>
                  </div>
                </div>
                {/* Secondary Bento Row */}
                <div className="grid grid-cols-2 gap-8">
                  <div className="bg-surface-variant/30 rounded-xl p-6 border border-outline-variant/10">
                    <h4 className="font-headline font-bold text-on-surface mb-4">Model Interpretability</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between text-xs font-label">
                        <span className="text-secondary">Historical Peer Similarity</span>
                        <span className="text-on-surface font-semibold">88%</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full w-[88%]"></div>
                      </div>
                      <div className="flex justify-between text-xs font-label">
                        <span className="text-secondary">Feature Contribution Score</span>
                        <span className="text-on-surface font-semibold">91%</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full w-[91%]"></div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-6 flex flex-col justify-center border border-outline-variant/5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm">
                        <span className="material-symbols-outlined">security</span>
                      </div>
                      <div>
                        <p className="text-xs font-label text-secondary uppercase tracking-wider">Audit Trail</p>
                        <p className="font-body font-semibold text-on-surface">ISO-27001 Compliant</p>
                      </div>
                    </div>
                    <button className="mt-4 text-xs font-bold text-primary flex items-center gap-1 hover:underline">
                      Download Full Risk Report <span className="material-symbols-outlined text-sm">download</span>
                    </button>
                  </div>
                </div>
              </div>
              {/* Right: Action Plan Card (Bento Side) */}
              <div className="col-span-4 sticky top-24">
                <div className="bg-inverse-surface rounded-xl p-8 text-inverse-on-surface shadow-xl relative overflow-hidden">
                  {/* Background Gradient Accent */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full"></div>
                  <h3 className="font-headline font-bold text-2xl mb-2">What's Next</h3>
                  <p className="text-sm opacity-70 mb-8 font-label">Follow these steps to transition from Conditional to Full Approval.</p>
                  <div className="space-y-8 relative z-10">
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 font-bold text-xs">1</div>
                      <div>
                        <h5 className="font-semibold text-sm">Consolidate Debt</h5>
                        <p className="text-xs opacity-60 mt-1">Combine high-interest balances into a single, lower-rate installment loan.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 font-bold text-xs">2</div>
                      <div>
                        <h5 className="font-semibold text-sm">Verify Assets</h5>
                        <p className="text-xs opacity-60 mt-1">Upload recent brokerage statements to improve liquid reserve scoring.</p>
                      </div>
                    </div>
                    <div className="flex gap-4 opacity-50">
                      <div className="w-8 h-8 rounded-full bg-surface-variant/20 flex items-center justify-center shrink-0 font-bold text-xs">3</div>
                      <div>
                        <h5 className="font-semibold text-sm">Automate Repayments</h5>
                        <p className="text-xs opacity-60 mt-1">Enable LendFlow Smart-Pay to guarantee on-time payments.</p>
                      </div>
                    </div>
                  </div>
                  <button className="w-full mt-10 bg-primary text-white py-4 rounded-xl font-headline font-bold text-sm transition-all hover:bg-primary-container active:scale-95 shadow-lg shadow-primary/20">
                    Start Consolidation Plan
                  </button>
                </div>
                {/* Support Card */}
                <div className="mt-8 bg-surface-container-highest rounded-xl p-6 border border-outline-variant/20">
                  <h5 className="font-headline font-bold text-on-surface mb-2">Need a Human View?</h5>
                  <p className="text-xs text-secondary mb-4 leading-relaxed">Our senior risk analysts are available to review the AI's findings with you.</p>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg">
                    <img alt="Expert" className="w-8 h-8 rounded-full bg-surface-container" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcujX4npjBtrFe9LVWH7WLT2cPKWOkyCKot7K-xAnphJdz8j5nrbponpQjY0HVgDuMFjrStEfK-LFk8L1N-hY-rqUZHJAxUl6_0yEBfDOkuZopfpcF47meMlpsYNq4lPC4XXt7DjTjq2Um3DJAfCZKUzOsz_Sw_QKWPqL6HVLBQj_N9ZKt9CkfXhMljW3KXlB0iQrN-MHUlHjdlsh08CMLRqtWvaMoOmo0JS5FiPmQKQl5YeWr8SrhdBcxlfnrYhN0hrhx-kJCRhO1" />
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-primary uppercase">Risk Specialist</p>
                      <p className="text-xs font-semibold">Schedule a 15-min call</p>
                    </div>
                    <span className="material-symbols-outlined text-secondary">calendar_month</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Bottom Metrics: Visualizing the Factors */}
            <div className="mt-12">
              <h4 className="font-headline font-bold text-on-surface mb-6">Decision Variance Over Time</h4>
              <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 h-64 flex flex-col justify-end">
                <div className="flex items-end gap-2 h-full">
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[40%] transition-all hover:bg-primary/20">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-white text-[10px] py-1 px-2 rounded">42%</div>
                  </div>
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[55%] transition-all hover:bg-primary/20"></div>
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[48%] transition-all hover:bg-primary/20"></div>
                  <div className="flex-1 bg-primary rounded-t-lg relative group h-[94%] shadow-[0_0_20px_rgba(0,102,65,0.2)]">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold py-1 px-2 rounded">CURRENT</div>
                  </div>
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[60%] transition-all hover:bg-primary/20"></div>
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[72%] transition-all hover:bg-primary/20"></div>
                  <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[65%] transition-all hover:bg-primary/20"></div>
                </div>
                <div className="flex justify-between mt-4 px-2 text-[10px] font-label text-secondary uppercase tracking-widest">
                  <span>Q1 2023</span>
                  <span>Q2 2023</span>
                  <span>Q3 2023</span>
                  <span>Current Decision</span>
                  <span>Forecast Q1</span>
                  <span>Forecast Q2</span>
                  <span>Forecast Q3</span>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}


// ./pages/Dashboard.jsx
// export default function Dashboard() {
//   return <div className="p-6 text-xl">Dashboard Page</div>;
// }