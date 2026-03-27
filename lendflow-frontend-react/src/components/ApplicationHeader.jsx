// ApplicationHeader.jsx - Reusable header component
export default function ApplicationHeader({ onLogout }) {
  return (
    <header className="flex justify-between items-center px-10 h-16 w-full sticky top-0 z-40 bg-surface/80 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <span className="material-symbols-outlined text-secondary cursor-pointer">arrow_back</span>
        <h2 className="font-headline font-bold text-xl text-on-surface">Loan Application</h2>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant/20">
          <span className="material-symbols-outlined text-primary text-sm">search</span>
          <input className="bg-transparent border-none outline-none text-sm w-48 font-label" placeholder="Search applications..." type="text" />
        </div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-secondary cursor-pointer">notifications</span>
          <span className="material-symbols-outlined text-secondary cursor-pointer">help_outline</span>
          <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden cursor-pointer" onClick={onLogout}>
            <img alt="User profile" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcujX4npjBtrFe9LVWH7WLT2cPKWOkyCKot7K-xAnphJdz8j5nrbponpQjY0HVgDuMFjrStEfK-LFk8L1N-hY-rqUZHJAxUl6_0yEBfDOkuZopfpcF47meMlpsYNq4lPC4XXt7DjTjq2Um3DJAfCZKUzOsz_Sw_QKWPqL6HVLBQj_N9ZKt9CkfXhMljW3KXlB0iQrN-MHUlHjdlsh08CMLRqtWvaMoOmo0JS5FiPmQKQl5YeWr8SrhdBcxlfnrYhN0hrhx-kJCRhO1" />
          </div>
        </div>
      </div>
    </header>
  );
}