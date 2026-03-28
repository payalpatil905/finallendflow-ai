import { NavLink, useNavigate } from 'react-router-dom';
import { clearAuth } from '../utils/auth';

const getNavItems = () => [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/overview', icon: 'dashboard', label: 'Overview' },
  { to: '/application', icon: 'description', label: 'Applications' },
  { to: '/simulator', icon: 'model_training', label: 'Simulator' },
  { to: '/reports', icon: 'analytics', label: 'Reports' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    clearAuth();
    navigate('/', { replace: true });
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white shadow-[24px_0_40px_rgba(17,28,44,0.04)] flex flex-col p-4 border-r-0 z-50">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
          <span className="material-symbols-outlined text-on-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            account_balance
          </span>
        </div>
        <div>
          <h1 className="text-on-surface font-headline font-extrabold text-lg leading-tight">LendFlow AI</h1>
          <p className="text-xs text-secondary font-medium tracking-tight">Enterprise Risk</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {getNavItems().map(({ to, icon, label }) => (
          <NavLink
            key={label}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-container/10 text-primary font-bold shadow-sm'
                  : 'text-slate-500 hover:text-primary hover:bg-slate-50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="material-symbols-outlined" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>
                  {icon}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mb-6 px-2">
        <button 
          onClick={() => navigate('/application')}
          className="w-full bg-gradient-to-br from-primary to-primary-container text-white py-3 px-4 rounded-xl font-bold text-xs shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-sm">add_circle</span>
          New Application
        </button>
      </div>

      <div className="mt-auto space-y-1 pt-4 border-t border-surface-variant/30">
        <button type="button" className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-primary transition-colors">
          <span className="material-symbols-outlined">settings</span>
          Settings
        </button>
        <button type="button" className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-primary transition-colors">
          <span className="material-symbols-outlined">contact_support</span>
          Support
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-error transition-colors"
        >
          <span className="material-symbols-outlined">logout</span>
          Sign Out
        </button>
        <div className="p-4 mt-4 bg-surface-container-low rounded-xl">
          <p className="text-xs font-semibold text-primary mb-2">Simulation Mode</p>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-secondary">v4.2 Risk Engine</span>
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          </div>
        </div>
      </div>
    </aside>
  );
}
