import { useContext } from 'react';
import { LoanContext } from './loanContextBase';

export function useLoan() {
  const context = useContext(LoanContext);
  if (!context) {
    throw new Error('useLoan must be used within LoanProvider');
  }
  return context;
}
