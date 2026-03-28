export default function Features() {
  return (
    <section className="bg-surface-container-low px-12 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="font-headline text-3xl font-extrabold mb-4">The Future of Underwriting</h2>
          <p className="text-secondary max-w-2xl mx-auto">Our multi-layered AI engine processes thousands of variables to deliver a definitive risk profile in seconds.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Precision Scoring */}
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow group border border-surface-container">
            <div className="w-14 h-14 rounded-2xl bg-[#e0ffe9] text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-3xl">biotech</span>
            </div>
            <h3 className="font-headline text-xl font-bold mb-3">Precision Scoring</h3>
            <p className="text-secondary text-sm leading-relaxed mb-6">Utilize deep learning models that identify non-linear correlations standard credit scoring misses.</p>
            <div className="p-4 bg-surface-container-low rounded-xl overflow-hidden min-h-[140px] flex items-center justify-center">
              <div className="relative w-full h-full bg-gradient-to-br from-primary/20 to-transparent rounded shadow-inner p-4">
                 <div className="flex gap-2 items-end h-full">
                    <div className="w-4 bg-primary/40 h-8 rounded-t"></div>
                    <div className="w-4 bg-primary/60 h-16 rounded-t"></div>
                    <div className="w-4 bg-primary/80 h-12 rounded-t"></div>
                    <div className="w-4 bg-primary h-20 rounded-t"></div>
                    <div className="w-4 bg-primary/50 h-10 rounded-t"></div>
                 </div>
              </div>
            </div>
          </div>

          {/* Unmatched Transparency */}
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow group border border-surface-container">
            <div className="w-14 h-14 rounded-2xl bg-surface-container text-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-3xl">visibility</span>
            </div>
            <h3 className="font-headline text-xl font-bold mb-3">Unmatched Transparency</h3>
            <p className="text-secondary text-sm leading-relaxed mb-6">Every decision comes with a detailed reasoning report, ensuring full regulatory compliance and audit trails.</p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/10">
                <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <span className="text-xs font-semibold">Regulatory Compliant</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/10">
                <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <span className="text-xs font-semibold">Explainable Model Output</span>
              </div>
            </div>
          </div>

          {/* Instant Feedback */}
          <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow group border border-surface-container">
            <div className="w-14 h-14 rounded-2xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-3xl">bolt</span>
            </div>
            <h3 className="font-headline text-xl font-bold mb-3">Instant Feedback</h3>
            <p className="text-secondary text-sm leading-relaxed mb-6">Accelerate your workflow with real-time pre-qualification results that reduce application drop-off rates.</p>
            <div className="relative h-24 bg-gradient-to-r from-primary-container to-primary rounded-xl flex items-center justify-center overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-20">
                <span className="material-symbols-outlined text-8xl">history_edu</span>
              </div>
              <span className="text-white font-bold text-2xl tracking-tighter">&lt; 2.4s Response</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}