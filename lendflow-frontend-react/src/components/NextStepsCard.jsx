// NextStepsCard.jsx - Right-side action plan card component
export default function NextStepsCard() {
  return (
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
  );
}