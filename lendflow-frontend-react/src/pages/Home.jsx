import { Link, useNavigate } from 'react-router-dom';
import { useLoan } from '../context/LoanContext';
import SideBar from '../components/SideBar';
import TopNavbar from '../components/TopNavbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import TrustedBy from '../components/TrustedBy';
import Footer from '../components/Footer';

export default function Home() {
  const navigate = useNavigate();
  const { startAnalysis } = useLoan();

  const handleNewAnalysis = () => {
    // Check if user is authenticated
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
      // Store that user wants to start analysis after login
      localStorage.setItem('pendingAnalysis', 'true');
      navigate('/login');
      return;
    }

    // User is authenticated, start analysis and navigate
    startAnalysis();
    navigate('/application');
  };

  return (
    <div className="bg-surface">
      <SideBar />
      <TopNavbar />
      <main className="ml-64 pt-16 min-h-screen">
        <Hero />
        {/* Navigation Section */}
        <section className="px-10 py-16 bg-surface-container-low">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-on-surface mb-8">Explore Our Services</h2>
            <div className="flex justify-center gap-6">
              <button
                onClick={handleNewAnalysis}
                className="bg-primary text-on-primary px-8 py-4 rounded-lg font-semibold hover:bg-primary-container transition-colors cursor-pointer"
              >
                New Analysis
              </button>
              <Link to="/application" className="bg-tertiary text-on-tertiary px-8 py-4 rounded-lg font-semibold hover:bg-tertiary-container transition-colors">
                Application Form
              </Link>
              <Link to="/overview" className="bg-secondary text-on-secondary px-8 py-4 rounded-lg font-semibold hover:bg-secondary-container transition-colors">
                View Overview
              </Link>
            </div>
          </div>
        </section>
        <Features />
        <TrustedBy />
        <Footer />
      </main>
    </div>
  );
}


