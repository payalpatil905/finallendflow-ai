import { useState } from 'react';
import { LoanContext } from './loanContextBase';

export function LoanProvider({ children }) {
  const [isAnalysisStarted, setIsAnalysisStarted] = useState(false);
  const [formData, setFormData] = useState({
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
  });
  const [result, setResult] = useState(null);

  const startAnalysis = () => {
    setIsAnalysisStarted(true);
  };

  const submitAnalysis = async (data) => {
    const token = localStorage.getItem('token');
    const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || 'http://localhost:5000';

    const payload = {
      applicantName: data.name,
      applicantEmail: data.email,
      applicantPhone: data.phone,
      amount: Number(data.loanAmount),
      monthlyIncome: Number(data.income),
      existingDebt: Number(data.existingDebt) || 0,
      purpose: (data.loanPurpose || 'personal').toLowerCase(),
      creditScore: Number(data.creditScore) || null,
      employmentType: data.employmentType || null,
      employerName: data.employerName || null,
      workExperience: data.workExperience,
      loanTenure: data.loanTenure,
    };

    const response = await fetch(`${API_BASE_URL}/api/loans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseData = await response.json().catch(() => ({}));
    if (!response.ok || !responseData.success || !responseData.data) {
      throw new Error(responseData.error || 'Application submission failed');
    }

    const loan = responseData.data;
    const status = loan.aiDecision === 'approved' ? 'Approved' : loan.aiDecision === 'rejected' ? 'Rejected' : 'Pending';

    const nextResult = {
      id: loan._id,
      creditScore: loan.creditScore || loan.riskScore,
      confidence: loan.approvalProbability ?? loan.riskScore,
      status,
      riskScore: loan.riskScore,
      riskLevel: loan.riskLevel,
      aiReason: loan.aiReason,
      formData: data,
      loan,
    };

    setFormData(data);
    setResult(nextResult);
    return nextResult;
  };

  const resetAnalysis = () => {
    setIsAnalysisStarted(false);
    setFormData({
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
    });
    setResult(null);
  };

  return (
    <LoanContext.Provider
      value={{
        isAnalysisStarted,
        startAnalysis,
        resetAnalysis,
        formData,
        setFormData,
        result,
        setResult,
        submitAnalysis,
      }}
    >
      {children}
    </LoanContext.Provider>
  );
}
