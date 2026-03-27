// ApplicationNavbar.jsx - Left sidebar navigation component
import { Link, useNavigate } from 'react-router-dom';

export default function ApplicationNavbar() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/login';
  };
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-surface-container-lowest flex flex-col p-4 z-50 shadow-[24px_0_40px_rgba(17,28,44,0.04)]">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
          <span className="material-symbols-outlined text-on-primary">analytics</span>
        </div>
        <div>
          <h1 className="font-headline font-extrabold text-on-surface leading-tight text-lg">LendFlow AI</h1>
          <p className="font-label text-xs text-secondary opacity-80">Enterprise Risk</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1">
        <Link to="/" className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-all duration-200 font-label">
          <span className="material-symbols-outlined">home</span>
          <span>Home</span>
        </Link>
        <Link to="/overview" className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-all duration-200 font-label">
          <span className="material-symbols-outlined">dashboard</span>
          <span>Overview</span>
        </Link>
        <Link to="/application" className="flex items-center gap-3 px-4 py-3 bg-surface-container-low text-primary font-semibold rounded-lg transition-all duration-200 font-label">
          <span className="material-symbols-outlined">description</span>
          <span>Application</span>
        </Link>
      </nav>
      <div className="mt-auto pt-6 border-t border-outline-variant/10 space-y-1">
        <a className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-all duration-200 font-label" href="#">
          <span className="material-symbols-outlined">settings</span>
          <span>Settings</span>
        </a>
        <a className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-all duration-200 font-label" href="#">
          <span className="material-symbols-outlined">contact_support</span>
          <span>Support</span>
        </a>
        <div 
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-error cursor-pointer transition-all duration-200 font-label"
        >
          <span className="material-symbols-outlined">logout</span>
          <span>Sign Out</span>
        </div>
      </div>
    </aside>
  );
}