export default function Footer() {

  const footerSections = [
    {
      title: 'Product',
      links: ['Risk Modeling', 'Fraud Detection', 'Explainable AI', 'API Integration'],
    },
    {
      title: 'Company',
      links: ['About Us', 'Careers', 'Security', 'Contact'],
    },
    {
      title: 'Resources',
      links: ['Documentation', 'Whitepapers', 'API Status', 'Knowledge Base'],
    },
    {
      title: 'Legal',
      links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Compliance'],
    },
  ];

  return (
    <footer className="bg-inverse-surface text-inverse-on-surface px-12 py-24 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-container via-transparent to-transparent"></div>
      </div>
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="headline-font text-4xl font-extrabold mb-6">Ready to redefine your lending operations?</h2>
        <p className="text-surface-dim text-lg mb-10 opacity-80">Join 500+ enterprises automating their risk assessment with LendFlow AI.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button className="w-full sm:w-auto px-10 py-4 bg-primary text-white rounded-xl font-bold hover:shadow-2xl hover:shadow-primary/40 transition-all">
            Get Started Today
          </button>
          <button className="w-full sm:w-auto px-10 py-4 border border-outline-variant/30 text-inverse-on-surface rounded-xl font-bold hover:bg-white/10 transition-all">
            Request a Demo
          </button>
        </div>
        <div className="mt-20 pt-12 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-8 text-left text-xs opacity-60">
          {footerSections.map((section, index) => (
            <div key={index}>
              <h4 className="font-bold mb-4 uppercase text-inverse-on-surface opacity-100">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link, i) => (
                  <li key={i}>{link}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}