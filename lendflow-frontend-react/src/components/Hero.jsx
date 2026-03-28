import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden px-12 pt-20 pb-32">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 -z-10 w-2/3 h-full opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-transparent blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
        {/* Text Content */}
        <div className="flex-1">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-[10px] font-bold tracking-widest uppercase mb-6">
            AI-Powered FinTech
          </span>
          <h1 className="font-headline text-5xl lg:text-6xl font-extrabold text-on-surface leading-[1.1] mb-6">
            Get Smarter Loan Decisions with <span className="text-primary">AI Transparency</span>
          </h1>
          <p className="text-secondary text-lg leading-relaxed mb-10 max-w-xl">
            Navigate the complexities of modern credit with real-time risk modeling and explainable AI insights designed for the next generation of financial leaders.
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => navigate('/application')}
              className="px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center gap-2"
            >
              Check Your Eligibility
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-secondary-container text-on-secondary-container rounded-xl font-bold hover:bg-surface-container-highest transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>

        {/* Hero Visual - Bento Data Grid */}
        <div className="flex-1 w-full grid grid-cols-2 gap-4 p-4">
          {/* Card 1: Risk Score */}
          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-navy-900/5 relative overflow-hidden group border border-white/50">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="material-symbols-outlined text-4xl">trending_up</span>
            </div>
            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Risk Score</p>
            <h2 className="font-headline text-3xl font-extrabold text-primary">782</h2>
            <div className="mt-4 h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
              <div className="h-full bg-primary" style={{ width: '78%' }}></div>
            </div>
          </div>

          {/* Card 2: Confidence */}
          <div className="bg-primary p-6 rounded-2xl shadow-xl shadow-primary/10 text-white">
            <span className="material-symbols-outlined mb-2">verified_user</span>
            <p className="text-xs opacity-80 mb-1">Confidence Interval</p>
            <h3 className="font-headline text-2xl font-bold">99.4%</h3>
          </div>

          {/* Card 3: Approved Volume */}
          <div className="col-span-2 bg-white p-6 rounded-2xl shadow-xl shadow-navy-900/5 flex items-center justify-between border border-white/50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">account_balance</span>
              </div>
              <div>
                <p className="text-xs font-bold text-secondary uppercase tracking-tighter">Approved Volume</p>
                <p className="font-headline text-xl font-extrabold text-on-surface">
                  ₹2.4Cr <span className="text-xs font-normal text-primary-container">+12%</span>
                </p>
              </div>
            </div>
            <div className="h-10 w-24 bg-surface-container-low rounded-lg overflow-hidden relative">
              <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-primary/30 to-transparent h-2/3"></div>
              {/* Simple Sparkline SVG placeholder */}
              <svg className="w-full h-full text-primary" viewBox="0 0 100 40">
                <path d="M0,35 Q20,10 40,30 T80,15 T100,25" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}