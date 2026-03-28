import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLoan } from '../context/useLoan';
import { formatCurrencyINR } from '../utils/currency';

export default function Overview() {
  const { result, startAnalysis } = useLoan();
  
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0 });
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    // Determine stats only when viewing the default dashboard (i.e. no active application `result`)
    if (!result) {
      const fetchLoans = async () => {
        setLoadingStats(true);
        try {
          const token = localStorage.getItem('token');
          const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";
          const res = await fetch(`${API_BASE_URL}/api/loans`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success && data.data) {
            const all = data.data;
            setStats({
              total: all.length,
              approved: all.filter(l => l.status === 'approved').length,
              pending: all.filter(l => l.status === 'pending').length
            });
          }
        } catch (e) {
          console.error("Error fetching overview stats", e);
        } finally {
          setLoadingStats(false);
        }
      };
      fetchLoans();
    }
  }, [result]);


  return (
    <div className="bg-surface font-body text-on-surface antialiased min-h-screen">
      <div className="flex min-h-screen">
        {/* Simple Sidebar for Overview */}
        {/* <aside className="fixed left-0 top-0 h-screen w-64 bg-surface-container-lowest flex flex-col p-4 z-50 shadow-[24px_0_40px_rgba(17,28,44,0.04)]"> */}
          {/* <div className="flex items-center gap-3 px-2 mb-10">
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
            <Link to="/overview" className="flex items-center gap-3 px-4 py-3 bg-surface-container-low text-primary font-semibold rounded-lg transition-all duration-200 font-label">
              <span className="material-symbols-outlined">dashboard</span>
              <span>Overview</span>
            </Link>
            <Link to="/application" className="flex items-center gap-3 px-4 py-3 text-secondary hover:text-primary transition-all duration-200 font-label">
              <span className="material-symbols-outlined">description</span>
              <span>Application</span>
            </Link>
          </nav> */}
        {/* </aside> */}

        {/* Main Content */}
        <main className="flex-1  min-h-screen relative pb-20">
          <header className="flex justify-between items-center px-10 h-16 w-full sticky top-0 z-40 bg-surface/80 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-secondary cursor-pointer">arrow_back</span>
              <h2 className="font-headline font-bold text-xl text-on-surface">Overview</h2>
            </div>
          </header>

          <div className="px-10 mt-8 max-w-7xl mx-auto">
            {/* If result exists, show analysis results */}
            {result ? (
              <>
                <div className="bg-surface-container-lowest rounded-xl p-8 shadow-md mb-8">
                  <h1 className="text-3xl font-bold mb-2">Analysis Results</h1>
                  <p className="text-secondary mb-6">Your loan application has been evaluated. Here are your results:</p>

                  {/* Result Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Credit Score Card */}
                    <div className="bg-white p-6 rounded-lg shadow hover:shadow-xl transition-shadow">
                      <h3 className="text-lg font-semibold mb-2 text-secondary">Credit Score</h3>
                      <p className="text-4xl font-bold text-primary">{result.creditScore}</p>
                      <p className="text-xs text-secondary mt-2">
                        {result.creditScore > 750 ? 'Excellent' : result.creditScore > 700 ? 'Good' : 'Fair'}
                      </p>
                    </div>

                    {/* Confidence Level Card */}
                    <div className="bg-white p-6 rounded-lg shadow hover:shadow-xl transition-shadow">
                      <h3 className="text-lg font-semibold mb-2 text-secondary">Confidence Level</h3>
                      <p className="text-4xl font-bold text-tertiary">{result.confidence}%</p>
                      <div className="mt-3 h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-tertiary" style={{ width: `${result.confidence}%` }}></div>
                      </div>
                    </div>

                    {/* Status Card */}
                    <div className={`p-6 rounded-lg shadow hover:shadow-xl transition-shadow ${
                      result.status === 'Approved' ? 'bg-green-50' : result.status === 'Pending' ? 'bg-yellow-50' : 'bg-red-50'
                    }`}>
                      <h3 className="text-lg font-semibold mb-2 text-secondary">Application Status</h3>
                      <p className={`text-4xl font-bold ${
                        result.status === 'Approved' ? 'text-green-600' : result.status === 'Pending' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {result.status}
                      </p>
                    </div>
                  </div>

                  {/* Applicant Information Card */}
                  <div className="bg-white p-6 rounded-lg shadow mb-8">
                    <h2 className="text-xl font-bold mb-4">Application Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-secondary">Name</p>
                        <p className="text-lg font-semibold">{result.formData.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-secondary">Email</p>
                        <p className="text-lg font-semibold">{result.formData.email}</p>
                      </div>
                      <div>
                        <p className="text-sm text-secondary">Annual Income</p>
                        <p className="text-lg font-semibold">{formatCurrencyINR(result.formData.income)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-secondary">Requested Loan Amount</p>
                        <p className="text-lg font-semibold">{formatCurrencyINR(result.formData.loanAmount)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation Section */}
                  <div className={`p-6 rounded-lg mb-8 ${
                    result.status === 'Approved' 
                      ? 'bg-green-50 border border-green-200' 
                      : result.status === 'Pending' 
                      ? 'bg-yellow-50 border border-yellow-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <h3 className="text-lg font-semibold mb-2">Next Steps</h3>
                    <p className="text-sm text-on-surface">
                      {result.status === 'Approved' 
                        ? 'Congratulations! Your application has been approved. We will contact you shortly with the next steps.' 
                        : result.status === 'Pending' 
                        ? 'Your application is under review. Our team will contact you within 2-3 business days.' 
                        : 'Unfortunately, your application has been rejected. Please review the requirements and try again.'}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 flex gap-4">
                    <Link to="/" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors">
                      Back to Home
                    </Link>
                    <button
                      onClick={() => startAnalysis()}
                      className="bg-secondary text-on-secondary px-6 py-3 rounded-lg font-semibold hover:bg-secondary-container transition-colors"
                    >
                      Start New Analysis
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Default Dashboard when no result */
              <>
                <div className="bg-surface-container-lowest rounded-xl p-8 shadow-md mb-8">
                  <h1 className="text-3xl font-bold mb-4">Loan Overview Dashboard</h1>
                  <p className="text-secondary mb-6">Get insights into your loan applications and risk assessments.</p>
                  
                  {loadingStats ? (
                    <div className="text-center py-8 text-secondary font-semibold">Loading Live Statistics...</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white p-6 rounded-lg shadow text-left hover:shadow-xl transition-shadow cursor-pointer">
                        <h3 className="text-lg font-semibold mb-2">Total Applications</h3>
                        <p className="text-3xl font-bold text-primary">{stats.total}</p>
                      </div>
                      <div className="bg-white p-6 rounded-lg shadow text-left hover:shadow-xl transition-shadow cursor-pointer">
                        <h3 className="text-lg font-semibold mb-2">Approved Loans</h3>
                        <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
                      </div>
                      <div className="bg-white p-6 rounded-lg shadow text-left hover:shadow-xl transition-shadow cursor-pointer">
                        <h3 className="text-lg font-semibold mb-2">Pending Reviews</h3>
                        <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Empty State Message */}
                <div className="bg-white rounded-xl p-12 text-center shadow">
                  <span className="material-symbols-outlined text-5xl text-secondary mb-4 inline-block">description</span>
                  <h2 className="text-2xl font-bold mb-4">No Analysis Results Yet</h2>
                  <p className="text-secondary mb-6">Start a new analysis from the home page to see your loan application results here.</p>
                  <Link to="/" className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors">
                    Go to Home
                  </Link>
                </div>

                {/* Navigation Buttons */}
                <div className="mt-8 flex gap-4">
                  <Link to="/" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors">
                    Back to Home
                  </Link>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// ./pages/Overview.jsx
// export default function Overview() {
//   return <div className="p-6 text-xl">Overview Page</div>;
// }
