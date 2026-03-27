/**
 * Sidebar.jsx
 *
 * Fixed left navigation rail (w-64).
 * Highlights the active route using NavLink's `isActive` prop.
 *
 * Nav items are defined in NAV_ITEMS so adding a new page is a one-liner.
 */

import { NavLink, useNavigate } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/',              icon: 'home',        label: 'Home' },
  { to: '/overview',      icon: 'dashboard',   label: 'Overview' },
  { to: '/application',   icon: 'description', label: 'Applications' },
  { to: '/simulator',     icon: 'analytics',   label: 'Simulator' },
  { to: '/reports',       icon: 'assessment',  label: 'Reports' },
]

export default function Sidebar() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/login';
  };
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white shadow-[24px_0_40px_rgba(17,28,44,0.04)] flex flex-col p-4 border-r-0 z-50">
      {/* Brand */}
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

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ` +
              (isActive
                ? 'bg-surface-container-low text-primary font-semibold'
                : 'text-secondary hover:text-primary hover:bg-surface-container-low')
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {icon}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto space-y-1 pt-4 border-t border-surface-variant/30">
        <a href="#" className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-primary transition-colors">
          <span className="material-symbols-outlined">settings</span>
          Settings
        </a>
        <a href="#" className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-primary transition-colors">
          <span className="material-symbols-outlined">contact_support</span>
          Support
        </a>
        <div 
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2 text-secondary text-sm hover:text-error cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined">logout</span>
          Sign Out
        </div>
        <div className="p-4 mt-4 bg-surface-container-low rounded-xl">
          <p className="text-xs font-semibold text-primary mb-2">Simulation Mode</p>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-secondary">v4.2 Risk Engine</span>
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          </div>
        </div>
      </div>
    </aside>
  )
}