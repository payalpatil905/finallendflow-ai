// SupportCard.jsx - Support information card component
export default function SupportCard() {
  return (
    <div className="mt-8 bg-surface-container-highest rounded-xl p-6 border border-outline-variant/20">
      <h5 className="font-headline font-bold text-on-surface mb-2">Need a Human View?</h5>
      <p className="text-xs text-secondary mb-4 leading-relaxed">Our senior risk analysts are available to review the AI's findings with you.</p>
      <div className="flex items-center gap-3 bg-white p-3 rounded-lg">
        <img alt="Expert" className="w-8 h-8 rounded-full bg-surface-container" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcujX4npjBtrFe9LVWH7WLT2cPKWOkyCKot7K-xAnphJdz8j5nrbponpQjY0HVgDuMFjrStEfK-LFk8L1N-hY-rqUZHJAxUl6_0yEBfDOkuZopfpcF47meMlpsYNq4lPC4XXt7DjTjq2Um3DJAfCZKUzOsz_Sw_QKWPqL6HVLBQj_N9ZKt9CkfXhMljW3KXlB0iQrN-MHUlHjdlsh08CMLRqtWvaMoOmo0JS5FiPmQKQl5YeWr8SrhdBcxlfnrYhN0hrhx-kJCRhO1" />
        <div className="flex-1">
          <p className="text-[10px] font-bold text-primary uppercase">Risk Specialist</p>
          <p className="text-xs font-semibold">Schedule a 15-min call</p>
        </div>
        <span className="material-symbols-outlined text-secondary">calendar_month</span>
      </div>
    </div>
  );
}