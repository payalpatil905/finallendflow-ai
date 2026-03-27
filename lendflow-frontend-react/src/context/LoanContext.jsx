import { createContext, useContext, useState } from 'react';

const LoanContext = createContext();

export const LoanProvider = ({ children }) => {
  const [isAnalysisStarted, setIsAnalysisStarted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    income: '',
    loanAmount: ''
  });
  const [result, setResult] = useState(null);

  const startAnalysis = () => {
    setIsAnalysisStarted(true);
  };

  const submitAnalysis = async (data) => {
    try {
      const token = localStorage.getItem('token');
      const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";

      const payload = {
        applicantName: data.name,
        amount: Number(data.loanAmount),
        monthlyIncome: Number(data.income),
        existingDebt: Number(data.existingDebt) || 0,
        purpose: (data.loanPurpose || 'personal').toLowerCase()
      };

      const response = await fetch(`${API_BASE_URL}/api/loans`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Application submission failed from backend");
      }

      const responseData = await response.json();
      
      if (responseData.success && responseData.data) {
        const loan = responseData.data;
        
        let status = 'Pending';
        if (loan.aiDecision === 'approved') status = 'Approved';
        else if (loan.aiDecision === 'rejected') status = 'Rejected';
        
        setResult({
          creditScore: loan.riskScore,
          confidence: loan.riskScore,
          status: status,
          formData: data
        });
      } else {
        throw new Error(responseData.error || "Unknown error creating loan");
      }
    } catch (error) {
      console.error("Submission error:", error);
      throw error;
    }
  };

  const resetAnalysis = () => {
    setIsAnalysisStarted(false);
    setFormData({ name: '', email: '', income: '', loanAmount: '' });
    setResult(null);
  };

  return (
    <LoanContext.Provider value={{
      isAnalysisStarted,
      startAnalysis,
      resetAnalysis,
      formData,
      setFormData,
      result,
      setResult,
      submitAnalysis
    }}>
      {children}
    </LoanContext.Provider>
  );
};

export const useLoan = () => {
  const context = useContext(LoanContext);
  if (!context) {
    throw new Error('useLoan must be used within LoanProvider');
  }
  return context;
};
