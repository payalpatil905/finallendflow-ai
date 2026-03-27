import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginCall, registerCall, getMe } from '../services/authService';

export default function Login({ setIsAuthenticated, initialIsRegister = false }) {
  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (isRegister && !name)) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      let authResponse;

      if (isRegister) {
        authResponse = await registerCall(name, email, password);
      } else {
        authResponse = await loginCall(email, password);
      }

      const token = authResponse.token;
      if (!token) throw new Error('No token received');

      localStorage.setItem('token', token);
      const user = await getMe(token);
      localStorage.setItem('user', JSON.stringify(user));
      
      localStorage.setItem('isLoggedIn', 'true');
      if (setIsAuthenticated) setIsAuthenticated(true);

      const pendingAnalysis = localStorage.getItem('pendingAnalysis');
      if (pendingAnalysis === 'true') {
        localStorage.removeItem('pendingAnalysis');
        navigate('/application');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface font-body text-on-surface antialiased overflow-x-hidden min-h-screen flex flex-col md:flex-row relative">
      <header className="absolute top-0 w-full z-50">
        <div className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
          <div className="text-2xl font-bold text-[#111c2c] dark:text-f9f9ff tracking-tighter font-headline">
            LendFlow AI
          </div>
          <div className="flex items-center gap-6">
            <a className="font-headline text-sm font-semibold tracking-tight text-[#006641] dark:text-[#008254] hover:opacity-80 transition-all" href="#">Support</a>
          </div>
        </div>
      </header>

      <div className="hidden md:flex w-1/2 relative overflow-hidden" style={{ background: 'linear-gradient(15deg, #006641 0%, #008254 100%)' }}>
        <img alt="Financial Technology Graph" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" data-alt="Abstract close-up of a digital financial interface showing glowing data curves and network nodes in deep emerald green and navy tones." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCk3v8ygowE4qEtuSO7Bm9SDFDMw2cD79m7hXEa21UKhDfmeqHE2MCv2jcfdlXiCZWo6MxJXgOX6tEswavxnVXDfVkUnmUtLV2ExtVo3eXf8mDcf7ySF4yKjo7edUtDE1OofvY5WLMhhzWHG_GA4AR41m51xJ_p9IWSUNk1eb3Q_HZDmsQDhWxafQ-xpZ8H8QjVcmVraqZkp3IOODEc5tuEAOoCB8AJaJGpsiQrf0bI6Pq4h9SegPQ8GGu2ezsCb5vp-RrooKyRNJqC"/>
        <div className="relative z-10 flex flex-col justify-center px-16 lg:px-24">
          <div className="max-w-md">
            <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-primary-container text-on-primary-container text-[11px] uppercase tracking-widest font-bold">
              Intelligence Defined
            </span>
            <h1 className="font-headline font-extrabold text-4xl lg:text-5xl text-on-primary leading-tight tracking-tight mb-8">
              Unlock Smarter Loan Decisions with AI-Driven Transparency.
            </h1>
            <p className="text-on-primary text-opacity-80 text-lg font-light leading-relaxed mb-12">
              Experience a new standard in financial underwriting. Our proprietary algorithms provide real-time clarity for complex credit landscapes.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-on-primary border-opacity-10">
              <div>
                <div className="text-on-primary text-2xl font-bold font-headline mb-1">99.9%</div>
                <div className="text-on-primary text-opacity-60 text-xs uppercase tracking-widest font-semibold">Uptime Reliability</div>
              </div>
              <div>
                <div className="text-on-primary text-2xl font-bold font-headline mb-1">Instant</div>
                <div className="text-on-primary text-opacity-60 text-xs uppercase tracking-widest font-semibold">Risk Analysis</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-surface-container-low pt-24 md:pt-0 pb-20">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-[0_32px_64px_-12px_rgba(17,28,44,0.08)] p-8 md:p-10 z-10">
          <div className="flex bg-surface-container p-1 rounded-lg mb-10">
            <button 
              onClick={(e) => { e.preventDefault(); setIsRegister(false); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors ${!isRegister ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:text-primary'} `}
            >
              Sign In
            </button>
            <button 
              onClick={(e) => { e.preventDefault(); setIsRegister(true); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors ${isRegister ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-secondary hover:text-primary'} `}
            >
              Create Account
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
                {isRegister ? 'Join LendFlow AI' : 'Welcome Back'}
              </h2>
              <p className="text-secondary text-sm">
                {isRegister ? 'Create a secure account to begin your smart financial journey.' : 'Enter your credentials to access your dashboard.'}
              </p>
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container text-sm p-3 rounded-lg font-bold border border-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 flex flex-col">
              {isRegister && (
                <div className="space-y-1.5 flex flex-col text-left">
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-widest text-secondary opacity-70">
                    Full Name
                  </label>
                  <input 
                    id="name" 
                    name="name" 
                    type="text" 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isRegister}
                    className="w-full px-4 py-3 rounded-lg border-none bg-surface-container-high focus:ring-2 focus:ring-primary text-on-surface placeholder:text-secondary placeholder:opacity-40 transition-all font-body text-sm" 
                  />
                </div>
              )}

              <div className="space-y-1.5 flex flex-col text-left">
                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest text-secondary opacity-70">
                  Email Address
                </label>
                <input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border-none bg-surface-container-high focus:ring-2 focus:ring-primary text-on-surface placeholder:text-secondary placeholder:opacity-40 transition-all font-body text-sm" 
                />
              </div>

              <div className="space-y-1.5 flex flex-col text-left">
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-secondary opacity-70">
                    Password
                  </label>
                  {!isRegister && (
                    <a href="#" className="text-[11px] font-bold text-primary hover:underline">
                      Forgot Password?
                    </a>
                  )}
                </div>
                <input 
                  id="password" 
                  name="password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border-none bg-surface-container-high focus:ring-2 focus:ring-primary text-on-surface placeholder:text-secondary placeholder:opacity-40 transition-all font-body text-sm" 
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-4 mt-2 bg-primary text-on-primary font-bold rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/10 flex items-center justify-center disabled:opacity-70 disabled:scale-100"
              >
                {loading ? 'Processing...' : (isRegister ? 'Create Account' : 'Sign In to LendFlow')}
              </button>
            </form>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-surface-variant"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
                <span className="bg-surface-container-lowest px-4 text-secondary opacity-40">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button type="button" className="flex items-center justify-center gap-3 py-3 border-none bg-surface-container text-on-surface font-semibold rounded-lg hover:bg-surface-variant transition-colors text-sm">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"></path>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"></path>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"></path>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"></path>
                </svg>
                Google
              </button>
              <button type="button" className="flex items-center justify-center gap-3 py-3 border-none bg-surface-container text-on-surface font-semibold rounded-lg hover:bg-surface-variant transition-colors text-sm">
                <svg className="w-5 h-5" fill="#0077B5" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path>
                </svg>
                LinkedIn
              </button>
            </div>

            <div className="pt-8 flex items-center justify-center gap-6 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">shield_lock</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">Bank-Level Security</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">verified_user</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">SSL Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="fixed bottom-0 w-full bg-[#f9f9ff] dark:bg-[#111c2c] border-t border-surface-variant/10 z-50">
        <div className="flex flex-col md:flex-row justify-between items-center px-12 py-4 w-full">
          <div className="font-body text-[11px] uppercase tracking-widest text-[#415f8f]">
            © {new Date().getFullYear()} Editorial Fintech Excellence. Member SIPC.
          </div>
          <nav className="flex gap-6 mt-4 md:mt-0">
            <a className="font-body text-[11px] uppercase tracking-widest text-[#415f8f] opacity-70 hover:opacity-100 transition-opacity" href="#">Privacy Policy</a>
            <a className="font-body text-[11px] uppercase tracking-widest text-[#415f8f] opacity-70 hover:opacity-100 transition-opacity" href="#">Terms of Service</a>
            <a className="font-body text-[11px] uppercase tracking-widest text-[#415f8f] opacity-70 hover:opacity-100 transition-opacity" href="#">Security</a>
            <a className="font-body text-[11px] uppercase tracking-widest text-[#415f8f] opacity-70 hover:opacity-100 transition-opacity" href="#">Status</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}