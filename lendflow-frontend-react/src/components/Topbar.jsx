import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function TopBar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/login';
  };

  return (
    <header className="flex justify-between items-center px-8 h-16 w-full sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
      <div className="flex items-center gap-4">
        <h2 className="font-headline font-bold text-xl text-on-surface">LendFlow</h2>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant/20">
          <span className="material-symbols-outlined text-primary text-sm">search</span>
          <input 
            className="bg-transparent border-none outline-none text-sm w-48 font-label" 
            placeholder="Search applications..." 
            type="text" 
          />
        </div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-secondary cursor-pointer">notifications</span>
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleLogout}>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-on-surface leading-none">{user.name || 'User'}</p>
              <p className="text-[10px] text-secondary">Sign Out</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
               <span className="material-symbols-outlined text-primary text-sm">person</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}