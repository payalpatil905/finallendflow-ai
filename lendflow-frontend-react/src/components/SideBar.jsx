// import { useState } from 'react';

// export default function SideBar() {
//   const [activeItem, setActiveItem] = useState('Overview');

//   const menuItems = [
//     { icon: 'dashboard', label: 'Overview' },
//     { icon: 'description', label: 'Loan Applications' },
//     { icon: 'analytics', label: 'Risk Simulator' },
//     { icon: 'insert_chart', label: 'Health Reports' },
//     { icon: 'history', label: 'Audit Log' },
//   ];

//   const handleItemClick = (label) => {
//     setActiveItem(label);
//     // Add navigation logic here if needed
//   };

//   return (
//     <aside className="fixed left-0 top-0 h-full w-64 z-50 bg-surface-container-lowest flex flex-col h-screen p-4 border-r border-outline-variant font-plus-jakarta-sans text-sm font-semibold">
//       <div className="mb-10 px-4">
//         <h1 className="text-lg font-black text-on-surface tracking-tight">LendFlow AI</h1>
//         <p className="text-[10px] uppercase tracking-widest text-secondary opacity-70">Enterprise Risk Suite</p>
//       </div>
//       <nav className="flex-1 space-y-1">
//         {menuItems.map((item) => (
//           <div
//             key={item.label}
//             className={`cursor-pointer flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-all duration-200 ${
//               activeItem === item.label
//                 ? 'bg-white text-primary shadow-sm'
//                 : 'text-secondary hover:bg-surface-container-low hover:translate-x-1'
//             }`}
//             onClick={() => handleItemClick(item.label)}
//           >
//             <span className="material-symbols-outlined">{item.icon}</span>
//             <span>{item.label}</span>
//           </div>
//         ))}
//       </nav>
//       <div className="mt-auto pt-6 space-y-1 border-t border-surface-container">
//         <div className="px-4 mb-4">
//           <button className="w-full py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity">
//             New Analysis
//           </button>
//         </div>
//         <div className="cursor-pointer flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-colors">
//           <span className="material-symbols-outlined">help_outline</span>
//           <span>Support</span>
//         </div>
//         <div className="cursor-pointer flex items-center gap-3 px-4 py-3 text-secondary hover:text-error transition-colors">
//           <span className="material-symbols-outlined">logout</span>
//           <span>Sign Out</span>
//         </div>
//       </div>
//     </aside>
//   );
// }

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SideBar() {
  const [activeItem, setActiveItem] = useState('Overview');
  const navigate = useNavigate();

  const menuItems = [
    { icon: 'dashboard', label: 'Overview', path: '/overview' },
    { icon: 'description', label: 'Loan Applications', path: '/application' },
    { icon: 'analytics', label: 'Risk Simulator', path: '/simulator' },
    { icon: 'insert_chart', label: 'Health Reports', path: '/reports' },
    { icon: 'history', label: 'Audit Log', path: '/dashboard' }, // adjust path if needed
  ];

  const handleItemClick = (item) => {
    setActiveItem(item.label);
    navigate(item.path);
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = '/login'; // Force a full reload to clear state
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-50 bg-surface-container-lowest flex flex-col p-4 border-r border-outline-variant font-plus-jakarta-sans text-sm font-semibold">
      <div className="mb-10 px-4">
        <h1 className="text-lg font-black text-on-surface tracking-tight">LendFlow AI</h1>
        <p className="text-[10px] uppercase tracking-widest text-secondary opacity-70">Enterprise Risk Suite</p>
      </div>
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => (
          <div
            key={item.label}
            className={`cursor-pointer flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-all duration-200 ${
              activeItem === item.label
                ? 'bg-white text-primary shadow-sm'
                : 'text-secondary hover:bg-surface-container-low hover:translate-x-1'
            }`}
            onClick={() => handleItemClick(item)}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-6 space-y-1 border-t border-surface-container">
        <div className="px-4 mb-4">
          <button className="w-full py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/20 hover:opacity-90 transition-opacity">
            New Analysis
          </button>
        </div>
        <div className="cursor-pointer flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-colors">
          <span className="material-symbols-outlined">help_outline</span>
          <span>Support</span>
        </div>
        <div 
          onClick={handleSignOut}
          className="cursor-pointer flex items-center gap-3 px-4 py-3 text-secondary hover:text-error transition-colors"
        >
          <span className="material-symbols-outlined">logout</span>
          <span>Sign Out</span>
        </div>
      </div>
    </aside>
  );
}