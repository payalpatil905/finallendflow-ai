export default function Footer() {
  return (
    <footer className="bg-inverse-surface text-white px-12 py-24 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_#008254_0%,_transparent_70%)]"></div>
      </div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-headline text-4xl font-extrabold mb-6">Ready to redefine your lending operations?</h2>
          <p className="text-surface-dim text-lg mb-10 opacity-80">Join 500+ enterprises automating their risk assessment with LendFlow AI.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button className="w-full sm:w-auto px-10 py-4 bg-primary text-white rounded-xl font-bold hover:shadow-2xl hover:shadow-primary/40 transition-all">
              Get Started Today
            </button>
            <button className="w-full sm:w-auto px-10 py-4 border border-outline-variant/30 text-white rounded-xl font-bold hover:bg-white/10 transition-all">
              Request a Demo
            </button>
          </div>
        </div>

        <div className="pt-12 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-8 text-left text-xs">
          <div>
            <h4 className="font-bold mb-4 uppercase text-white opacity-100">Product</h4>
            <ul className="space-y-2 opacity-60">
              <li>Risk Modeling</li>
              <li>Fraud Detection</li>
              <li>Explainable AI</li>
              <li>API Integration</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 uppercase text-white opacity-100">Company</h4>
            <ul className="space-y-2 opacity-60">
              <li>About Us</li>
              <li>Careers</li>
              <li>Security</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 uppercase text-white opacity-100">Resources</h4>
            <ul className="space-y-2 opacity-60">
              <li>Documentation</li>
              <li>Whitepapers</li>
              <li>API Status</li>
              <li>Knowledge Base</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 uppercase text-white opacity-100">Legal</h4>
            <ul className="space-y-2 opacity-60">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Cookie Policy</li>
              <li>Compliance</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}