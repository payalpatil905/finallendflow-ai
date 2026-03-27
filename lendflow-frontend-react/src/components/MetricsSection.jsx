// MetricsSection.jsx - Bottom metrics visualization component
export default function MetricsSection() {
  return (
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
  );
}