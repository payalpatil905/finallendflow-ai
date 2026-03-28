import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isAuthenticated } from '../utils/auth';

export default function TopNavbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(1);
  const authenticated = isAuthenticated();

  return (
    <header className="fixed top-0 w-full z-40 bg-white shadow-sm font-plus-jakarta-sans text-sm font-medium">
      <div className="flex justify-between items-center px-8 h-16 w-full ml-64 pr-[272px]">
        <div className="flex items-center gap-8">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary opacity-50">search</span>
            <input
              className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-lg w-64 focus:ring-2 focus:ring-primary/20 transition-all text-xs"
              placeholder="Search analysis..."
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link className="text-primary border-b-2 border-primary pb-2" to="/">Home</Link>
            <Link className="text-secondary hover:text-primary transition-colors" to="/overview">Overview</Link>
            <Link className="text-secondary hover:text-primary transition-colors" to="/application">Application</Link>
            <Link className="text-secondary hover:text-primary transition-colors" to="/simulator">Simulator</Link>
            <Link className="text-secondary hover:text-primary transition-colors" to="/reports">Reports</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="p-2 hover:bg-surface-container-low rounded-lg transition-all relative"
            onClick={() => setNotifications(0)}
          >
            <span className="material-symbols-outlined text-secondary">notifications</span>
            {notifications > 0 ? (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-white"></span>
            ) : null}
          </button>
          <button className="p-2 hover:bg-surface-container-low rounded-lg transition-all">
            <span className="material-symbols-outlined text-secondary">settings</span>
          </button>
          <Link to={authenticated ? '/overview' : '/login'} className="h-8 w-8 rounded-full overflow-hidden border border-surface-container hover:border-primary transition-all group">
            <div className="w-full h-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20">
              <span className="material-symbols-outlined text-primary text-sm">person</span>
            </div>
          </Link>
        </div>
      </div>
      <div className="bg-surface-container-low h-[1px] w-full absolute bottom-0"></div>
    </header>
  );
}
