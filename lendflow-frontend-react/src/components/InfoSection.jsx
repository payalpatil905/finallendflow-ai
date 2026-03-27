// InfoSection.jsx - Additional information sections component
export default function InfoSection() {
  return (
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
  );
}