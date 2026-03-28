import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginCall, registerCall, getMe, getGoogleClientIdCall, googleLoginCall } from '../services/authService';
import { persistAuth } from '../utils/auth';

export default function Login({ setIsAuthenticated, initialIsRegister = false }) {
  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleAvailable, setGoogleAvailable] = useState(true);
  const googleButtonRef = useRef(null);
  const navigate = useNavigate();

  const completeLogin = async (authResponse) => {
    const token = authResponse?.token;
    if (!token) throw new Error('No token received');

    const user = await getMe(token);
    persistAuth(token, user);
    if (setIsAuthenticated) setIsAuthenticated(true);

    const pendingAnalysis = localStorage.getItem('pendingAnalysis');
    if (pendingAnalysis === 'true') {
      localStorage.removeItem('pendingAnalysis');
      navigate('/application');
    } else {
      navigate('/overview');
    }
  };

  useEffect(() => {
    let mounted = true;

    const loadGoogleScript = () => {
      return new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) {
          resolve();
          return;
        }

        const existingScript = document.getElementById('google-identity-script');
        if (existingScript) {
          existingScript.addEventListener('load', resolve, { once: true });
          existingScript.addEventListener('error', reject, { once: true });
          return;
        }

        const script = document.createElement('script');
        script.id = 'google-identity-script';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    const initGoogle = async () => {
      try {
        const clientId = await getGoogleClientIdCall();
        await loadGoogleScript();

        if (!mounted || !window.google?.accounts?.id || !googleButtonRef.current) {
          return;
        }

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              setError('Google login was cancelled. Please try again.');
              return;
            }

            try {
              setGoogleLoading(true);
              setError('');
              const authResponse = await googleLoginCall(response.credential);
              await completeLogin(authResponse);
            } catch (err) {
              setError(err.message || 'Google login failed');
            } finally {
              setGoogleLoading(false);
            }
          }
        });

        googleButtonRef.current.innerHTML = '';
        const containerWidth = googleButtonRef.current.clientWidth || 0;
        const buttonWidth = containerWidth ? Math.min(containerWidth, 420) : 320;
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: 'standard',
          theme: 'outline',
          text: 'signin_with',
          shape: 'rectangular',
          size: 'large',
          width: buttonWidth
        });

        setGoogleAvailable(true);
      } catch {
        if (mounted) setGoogleAvailable(false);
      }
    };

    initGoogle();

    return () => {
      mounted = false;
    };
  }, []);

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

      await completeLogin(authResponse);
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
                {isRegister ? 'Create a secure account to begin your smart financial journey.' : 'Enter your credentials to access your overview.'}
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
              <div className="min-h-[48px] w-full">
                {googleAvailable ? (
                  <div
                    className={`w-full min-h-[48px] flex items-center justify-center ${googleLoading ? 'opacity-60 pointer-events-none' : ''}`}
                  >
                    <div ref={googleButtonRef} className="w-full flex items-center justify-center" />
                  </div>
                ) : (
                  <button type="button" className="flex items-center justify-center gap-3 py-3 border-none bg-surface-container text-on-surface font-semibold rounded-lg text-sm w-full opacity-60 cursor-not-allowed" disabled>
                    Google Unavailable
                  </button>
                )}
              </div>
              <button
                type="button"
                className="w-full min-h-[48px] flex items-center justify-center gap-3 rounded-lg bg-transparent text-on-surface font-semibold text-sm hover:bg-surface-container-lowest transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center">
                  <svg className="w-5 h-5" fill="#0A66C2" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path>
                  </svg>
                </span>
                <span>LinkedIn</span>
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
