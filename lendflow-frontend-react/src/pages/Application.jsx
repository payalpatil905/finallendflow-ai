import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLoan } from '../context/useLoan';

const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || 'http://localhost:5000';

const initialFormData = {
  name: '',
  email: '',
  phone: '',
  employmentType: 'Salaried',
  employerName: '',
  workExperience: '',
  income: '',
  existingDebt: '',
  creditScore: '',
  loanAmount: '',
  loanPurpose: 'home',
  loanTenure: '',
};

function FormField({ id, label, type = 'text', value, onChange, required = false, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full rounded-xl border px-4 py-3 outline-none transition ${
          error ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white focus:border-primary'
        }`}
        {...props}
      />
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

export default function Application() {
  const { isAnalysisStarted, startAnalysis, resetAnalysis, submitAnalysis, result } = useLoan();
  const [searchParams, setSearchParams] = useSearchParams();
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const searchTerm = searchParams.get('search') || '';

  const filteredLoans = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return loans;
    return loans.filter((loan) => loan.applicantName?.toLowerCase().includes(query));
  }, [loans, searchTerm]);

  useEffect(() => {
    if (localStorage.getItem('pendingAnalysis') === 'true') {
      localStorage.removeItem('pendingAnalysis');
      startAnalysis();
    }
  }, [startAnalysis]);

  useEffect(() => {
    void loadLoans();
  }, []);

  async function loadLoans() {
    try {
      setLoadingLoans(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/loans`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (data.success && Array.isArray(data.data)) {
        setLoans(data.data);
      }
    } finally {
      setLoadingLoans(false);
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Valid email is required';
    if (formData.phone.replace(/\D/g, '').length !== 10) errors.phone = '10 digit phone number required';
    if (Number(formData.income) <= 0) errors.income = 'Monthly income must be greater than 0';
    if (Number(formData.loanAmount) <= 0) errors.loanAmount = 'Loan amount must be greater than 0';
    if (Number(formData.existingDebt) < 0) errors.existingDebt = 'Debt cannot be negative';
    if (Number(formData.creditScore) < 300 || Number(formData.creditScore) > 850) errors.creditScore = 'Credit score must be between 300 and 850';
    if (Number(formData.loanTenure) < 1) errors.loanTenure = 'Loan tenure must be at least 1 month';
    if (Number(formData.workExperience) < 0) errors.workExperience = 'Work experience cannot be negative';
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      setToast('Please correct the highlighted fields.');
      return;
    }

    try {
      setSubmitting(true);
      setToast('');
      await submitAnalysis(formData);
      setToast('Application submitted successfully. Reports and simulator are now synced to this data.');
      setFormData(initialFormData);
      await loadLoans();
    } catch (error) {
      setToast(error.message || 'Unable to submit application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAnalysisStarted) {
    return (
      <div className="grid min-h-[calc(100vh-7rem)] place-items-center">
        <div className="max-w-xl rounded-[28px] border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary">Loan Workspace</p>
          <h1 className="mt-4 text-4xl font-black text-slate-900">Start a new loan application</h1>
          <p className="mt-4 text-slate-500">Create an application, then use the same saved values in reports and the new what-if simulator.</p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button type="button" onClick={startAnalysis} className="rounded-xl bg-primary px-6 py-3 font-semibold text-white">
              Start Application
            </button>
            <Link to="/reports" className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700">
              View Risk Reports
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary">Application Intake</p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">Live loan application</h1>
            <p className="mt-2 text-slate-500">The values you submit here now flow into Reports and the What-If Simulator.</p>
          </div>
          <button type="button" onClick={resetAnalysis} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700">
            Reset Workspace
          </button>
        </div>

        {toast ? <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">{toast}</div> : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.28em] text-slate-400">Applicant Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <FormField id="name" label="Full Name" value={formData.name} onChange={handleChange} required error={formErrors.name} />
              <FormField id="email" label="Email" type="email" value={formData.email} onChange={handleChange} required error={formErrors.email} />
              <FormField id="phone" label="Phone" value={formData.phone} onChange={handleChange} required error={formErrors.phone} />
              <FormField id="employmentType" label="Employment Type" value={formData.employmentType} onChange={handleChange} />
              <FormField id="employerName" label="Employer Name" value={formData.employerName} onChange={handleChange} />
              <FormField id="workExperience" label="Work Experience (years)" type="number" value={formData.workExperience} onChange={handleChange} error={formErrors.workExperience} />
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.28em] text-slate-400">Financial Profile</h2>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <FormField id="income" label="Monthly Income (₹)" type="number" value={formData.income} onChange={handleChange} required error={formErrors.income} />
              <FormField id="existingDebt" label="Existing Debt (₹)" type="number" value={formData.existingDebt} onChange={handleChange} error={formErrors.existingDebt} />
              <FormField id="creditScore" label="Credit Score" type="number" value={formData.creditScore} onChange={handleChange} error={formErrors.creditScore} />
              <FormField id="loanAmount" label="Loan Amount (₹)" type="number" value={formData.loanAmount} onChange={handleChange} required error={formErrors.loanAmount} />
              <FormField id="loanPurpose" label="Loan Purpose" value={formData.loanPurpose} onChange={handleChange} />
              <FormField id="loanTenure" label="Loan Tenure (months)" type="number" value={formData.loanTenure} onChange={handleChange} error={formErrors.loanTenure} />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button type="submit" disabled={submitting} className="rounded-xl bg-primary px-6 py-3 font-semibold text-white disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
            <button type="button" onClick={() => setFormData(initialFormData)} className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700">
              Clear Form
            </button>
          </div>
        </form>
      </section>

      {result ? (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-[28px] bg-[#0f4f3c] p-8 text-white shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-emerald-200">Latest Decision</p>
            <h2 className="mt-3 text-4xl font-black">{result.status}</h2>
            <p className="mt-3 text-emerald-50/80">Risk score {result.riskScore} with {result.confidence}% confidence.</p>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Reason</p>
            <p className="mt-3 text-slate-700 leading-relaxed">{result.aiReason}</p>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Next</p>
            <div className="mt-4 space-y-3">
              <Link to="/reports" className="block rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white">
                Open Explainable Report
              </Link>
              <Link to="/simulator" className="block rounded-xl border border-slate-200 px-4 py-3 text-center font-semibold text-slate-700">
                Open What-If Simulator
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary">Application Search</p>
            <h2 className="mt-2 text-2xl font-black text-slate-900">Search applications by user name</h2>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => {
              const nextValue = event.target.value;
              setSearchParams(nextValue ? { search: nextValue } : {});
            }}
            placeholder="Type applicant name"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none lg:w-80"
          />
        </div>

        <div className="mt-6 space-y-4">
          {loadingLoans ? <p className="text-slate-500">Loading applications...</p> : null}
          {!loadingLoans && filteredLoans.length === 0 ? <p className="text-slate-500">No applications match this search.</p> : null}
          {filteredLoans.map((loan) => (
            <div key={loan._id} className="rounded-2xl border border-slate-200 px-5 py-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{loan.applicantName}</h3>
                  <p className="text-sm text-slate-500">
                    {loan.purpose} loan for {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(loan.amount || 0)} • score {loan.riskScore ?? 'N/A'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Link to={`/reports?loanId=${loan._id}`} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                    Report
                  </Link>
                  <Link to={`/simulator?loanId=${loan._id}`} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">
                    Simulate
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
