// DecisionCard.jsx - Main decision insight card component
export default function DecisionCard({ status, creditScore, onCheckStatus }) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[24px_0_40px_rgba(17,28,44,0.02)] border border-outline-variant/10">
      <div className="flex justify-between items-start mb-10">
        <div>
          <span className="px-3 py-1 bg-on-primary-container text-primary font-label text-[10px] font-bold tracking-widest uppercase rounded-full">Automated Decision</span>
          <h3 className="font-headline font-extrabold text-4xl text-on-surface mt-4 tracking-tight">{status}</h3>
          <p className="text-secondary mt-2 max-w-md">LendFlow AI has analyzed 124 data points to reach this decision with high architectural certainty.</p>
          <button onClick={onCheckStatus} className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold hover:bg-primary-container">Check Loan Status</button>
        </div>
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle className="text-surface-container-high" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
            <circle className="text-primary" cx="64" cy="64" fill="transparent" r="58" strokeDasharray="364.4" strokeDashoffset="21.1" strokeWidth="8"></circle>
          </svg>
          <div className="text-center">
            <span className="block font-headline font-bold text-2xl text-on-surface leading-none">{creditScore || '---'}</span>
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
  );
}