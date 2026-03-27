import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function TopNavbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(1); // Example: number of notifications

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleNotificationClick = () => {
    setNotifications(0); // Mark as read
    alert('You have clicked notifications. All notifications cleared.');
  };

  const handleSettingsClick = () => {
    alert('Settings clicked.');
  };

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
              onChange={handleSearchChange}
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
            onClick={handleNotificationClick}
          >
            <span className="material-symbols-outlined text-secondary">notifications</span>
            {notifications > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-white"></span>
            )}
          </button>
          <button className="p-2 hover:bg-surface-container-low rounded-lg transition-all" onClick={handleSettingsClick}>
            <span className="material-symbols-outlined text-secondary">settings</span>
          </button>
          <div className="h-8 w-8 rounded-full overflow-hidden border border-surface-container">
            <img
              alt="User Profile Avatar"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyDAREhIZ3WlvNy4Jzlj5uSmOvTh9KlzpOYppRbI8tEEQRSQO8q6A6c1A3bX5P0EyFzXVHw-iqoD9QKUzQ1QnydkEG6BmQjB7zTO_CEPvYP_d6_9E2kpEKTf68t8_5K3tq-2dcPVi1SCXrAPyoEE01kWIRjpm2P6oCorlL5yFfo4Ze_-iYIgERGuFQrO1hZyV7_EkaSr697Zu5AUwxLWICdKHENZhsycU7TuKl0mGLCTHNYIMT4n1zDqttKVhjPaC6G2KB-g1rTf76"
            />
          </div>
        </div>
      </div>
      <div className="bg-surface-container-low h-[1px] w-full absolute bottom-0"></div>
    </header>
  );
}