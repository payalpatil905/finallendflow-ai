import { Link, useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  const handleAction = (path) => {
    navigate(path);
  };

  const handleGuestMode = () => {
    navigate('/home');
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-primary-fixed selection:text-on-primary-fixed font-body" style={{ background: 'radial-gradient(circle at top right, #e0ffe9 0%, #f9f9ff 45%, #d6e3ff 100%)' }}>
      {/* TopNavBar */}
      <nav className="w-full top-0 sticky z-50 bg-transparent">
        <div className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
          {/* Brand Logo */}
          <div className="text-2xl font-bold tracking-tight text-[#111c2c] font-headline">
            LendFlow
          </div>
          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center gap-8">
            <Link className="text-[#006641] font-bold border-b-2 border-[#006641] font-headline text-sm hover:text-[#006641] transition-colors duration-300" to="/">Home</Link>
            <a className="text-[#415f8f] font-headline text-sm font-semibold hover:text-[#006641] transition-colors duration-300" href="#">How it Works</a>
            <a className="text-[#415f8f] font-headline text-sm font-semibold hover:text-[#006641] transition-colors duration-300" href="#">Smart Rates</a>
          </div>
          {/* Actions */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => handleAction('/login')}
              className="text-[#415f8f] font-headline text-sm font-semibold hover:text-[#006641] transition-colors duration-300 scale-95 active:opacity-80 transition-transform"
            >
              Sign In
            </button>
            <button 
              onClick={() => handleAction('/register')}
              className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-headline text-sm font-semibold scale-95 active:opacity-80 transition-transform hover:bg-primary-container shadow-sm"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Canvas */}
      <main className="flex-grow flex items-center justify-center px-6 py-12">
        <div className="relative w-full max-w-2xl">
          {/* Decorative Element Behind Card */}
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-primary-fixed-dim/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-secondary-fixed/20 rounded-full blur-3xl"></div>
          
          {/* Central Hero Card */}
          <div className="relative backdrop-blur-xl bg-white/70 shadow-[0_24px_48px_-12px_rgba(17,28,44,0.06)] rounded-[2rem] p-10 md:p-16 text-center border border-white/40 overflow-hidden">
            <div className="flex flex-col items-center gap-8">
              {/* App Identity */}
              <div className="space-y-4">
                <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-headline text-xs font-bold tracking-widest">
                  FINTECH EVOLUTION
                </span>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-on-surface font-headline leading-[1.1]">
                  LendFlow
                </h1>
                <p className="text-2xl md:text-3xl font-bold text-primary font-headline max-w-md mx-auto leading-tight">
                  Money moves smarter, not harder.
                </p>
              </div>
              {/* Description */}
              <p className="text-lg md:text-xl text-secondary font-body font-medium leading-relaxed max-w-lg">
                Get instant AI-powered loan decisions, understand your approval chances, and improve your financial game — all in one place.
              </p>
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full pt-4">
                <button 
                  onClick={() => handleAction('/register')}
                  className="w-full sm:w-auto px-10 py-4 bg-primary text-on-primary rounded-xl font-headline font-bold text-lg shadow-xl shadow-primary/10 hover:bg-primary-container hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Get Started
                </button>
                <button 
                  onClick={() => handleAction('/login')}
                  className="w-full sm:w-auto px-10 py-4 bg-secondary-container text-on-secondary-container rounded-xl font-headline font-bold text-lg hover:bg-surface-container-highest hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Sign In
                </button>
              </div>
              {/* Guest Option */}
              <div className="pt-2">
                <button 
                  onClick={handleGuestMode}
                  className="text-sm font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
                >
                  Continue as Guest
                </button>
              </div>
              {/* Subtle Social Proof */}
              <div className="flex items-center gap-2 pt-4">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                    <img alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCeVvDJlSs1IgRH6oReFG1g9xpXXSrEg3C5l_SCn4M08vjPBvEn3T1c4bVR4IEYWdvxitY9C9XAWqWzHTlX6kk9Y-ZCqtgzi9tliToA7Z6V8wEdG4n2Z6dVON0RH0vP2N9fffBerts1_YfaufqgzXZV408Nyj3hzMDx_gT60iyi-u0HCghdN76ReUx_X3eJp2ZGpq4rM0UJLC5bVmGZ8FGUMiA5uaZ0neDeo_BSGf7-W5Qr7kX7YnQ3Un5ebQ5F4HEbYeWBY1FyNQJ7"/>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                    <img alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuArqKhpRyWC19a1dqv9oINiHllYCOF7wXb1iBkIixW17XdrdK5hgLUUkPciNBg0ulrM7ACeSU4ZFqibmxYL-MnC2Q_SEBFVkNwNUWxqfpbqSyO3G1CUXWLRIFSv2D4lAbYpJAMgT40k31-QeCUAhBDE6UDU_LLShlDUC_bAjBxMxg8qgmmmVQI8AUq_YLYx7pQaBPgT1SbWtfNH07T8cuPxEb03S55RKFyyYOd54viNCcKeOpIp4S7ciOKxdRTnMCHH2SibZ17dRnf8"/>
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                    <img alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9DEhOyzGqZBJOXP2wtQ_aBHjVrKRBnQlRTFKlhlpmhe3kijr4iM5iKxMcOdrlyp46tJhNB48KPjN4i2i5woqfTcDkKUvyuGKIq13ATrfXyDdkjWG5s5DgfEyV2SpctLBEapn9dwJhr34fu0V6R3ilLmgMIzSlGSk2srJFAaPDFZS4l7ukiwPcX40tkel5vd4svfXnu-Va5Suo5l1w7x-ujDFoZ0QwuGtYBWw-14hXMElhd8TDFHFLEK2SYiJPgEB4G69wixn1N1ny"/>
                  </div>
                </div>
                <span className="text-xs font-label text-secondary/60">Trusted by 10k+ smarter movers</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-[#006641]/10 transition-colors">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 gap-4 max-w-7xl mx-auto">
          <div className="text-[#415f8f] font-body text-xs opacity-70">
            © 2024 LendFlow. Money moves smarter.
          </div>
          <div className="flex items-center gap-6">
            <a className="font-body text-xs text-[#415f8f] opacity-70 hover:opacity-100 hover:text-[#006641] transition-all" href="#">Privacy Policy</a>
            <a className="font-body text-xs text-[#415f8f] opacity-70 hover:opacity-100 hover:text-[#006641] transition-all" href="#">Terms of Service</a>
            <a className="font-body text-xs text-[#415f8f] opacity-70 hover:opacity-100 hover:text-[#006641] transition-all" href="#">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
