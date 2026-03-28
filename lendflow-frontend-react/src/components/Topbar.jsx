import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AUTH_CHANGED_EVENT, clearAuth, getStoredUser, isAuthenticated } from '../utils/auth';

export default function TopBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(() => getStoredUser());
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener(AUTH_CHANGED_EVENT, syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  const handleSearchSubmit = () => {
    const query = searchValue.trim();
    navigate(query ? `/application?search=${encodeURIComponent(query)}` : '/application');
  };

  const handleLogout = (e) => {
    e.stopPropagation();
    clearAuth();
    navigate('/', { replace: true });
  };

  const handleProfileClick = () => {
    navigate('/overview');
  };

  const isAuthenticatedUser = isAuthenticated();
  const displayName = user?.name || user?.email?.split('@')?.[0] || 'User';

  return (
    <header className="flex justify-between items-center px-8 h-16 w-full sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
      <div className="flex items-center gap-4">
        <h2 className="font-headline font-bold text-xl text-on-surface">LendFlow</h2>
        <span className="hidden md:inline text-xs uppercase tracking-[0.28em] text-secondary">
          {location.pathname.replace('/', '') || 'home'}
        </span>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant/20">
          <span className="material-symbols-outlined text-primary text-sm">search</span>
          <input
            className="bg-transparent border-none outline-none text-sm w-48 font-label"
            placeholder="Search by applicant name"
            type="text"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleSearchSubmit();
            }}
          />
          <button type="button" onClick={handleSearchSubmit} className="text-xs font-semibold text-primary">
            Go
          </button>
        </div>
        <div className="flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-500">
          <span className="material-symbols-outlined text-secondary cursor-pointer hover:text-primary transition-colors">notifications</span>
          <div className="flex items-center gap-3">
            {isAuthenticatedUser ? (
              <>
                <button type="button" className="flex items-center gap-3 cursor-pointer group" onClick={handleProfileClick}>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-bold text-on-surface leading-none group-hover:text-primary transition-colors">{displayName}</p>
                    {/* <p className="text-[10px] text-secondary">Overview</p> */}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20 group-hover:bg-primary/20 transition-all">
                    <span className="material-symbols-outlined text-primary text-sm">person</span>
                  </div>
                </button>
                <div className="h-4 w-[1px] bg-outline-variant/30 mx-1"></div>
                <button 
                  type="button" 
                  title="Sign Out"
                  className="p-2 hover:bg-error/10 hover:text-error rounded-lg transition-all text-secondary"
                  onClick={handleLogout}
                >
                  <span className="material-symbols-outlined text-sm">logout</span>
                </button>
              </>
            ) : (
              <button type="button" className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/login')}>
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-on-surface leading-none group-hover:text-primary transition-colors">Guest</p>
                  <p className="text-[10px] text-secondary">Sign In</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center overflow-hidden border border-outline-variant/20 group-hover:border-primary/20 transition-all">
                  <span className="material-symbols-outlined text-secondary group-hover:text-primary text-sm">person</span>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
