const PURPOSE_WEIGHTS = {
  home: 5,
  education: 4,
  car: 1,
  vehicle: 1,
  business: -2,
  personal: -4,
  medical: 2,
  other: 0,
};

const roundTo = (value, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getMonthlyRate = (annualInterestRate) => Number(annualInterestRate || 0) / 12 / 100;

function calculateEmiAmount(principal, annualInterestRate, tenureMonths) {
  const amount = Number(principal || 0);
  const months = Number(tenureMonths || 0);
  const monthlyRate = getMonthlyRate(annualInterestRate);

  if (amount <= 0 || months <= 0) {
    return 0;
  }

  if (monthlyRate === 0) {
    return amount / months;
  }

  const growthFactor = (1 + monthlyRate) ** months;
  return (amount * monthlyRate * growthFactor) / (growthFactor - 1);
}

function generateAmortizationSchedule({ principal, annualInterestRate, tenureMonths, monthlyPayment }) {
  const amount = Number(principal || 0);
  const months = Number(tenureMonths || 0);
  const monthlyRate = getMonthlyRate(annualInterestRate);
  const emi = monthlyPayment ? Number(monthlyPayment) : calculateEmiAmount(amount, annualInterestRate, months);

  if (amount <= 0) {
    return {
      schedule: [],
      totalInterest: 0,
      totalPaid: 0,
      months: 0,
      remainingDebtByMonth: [],
      debtClearedPercentByMonth: [],
      yearWiseBreakdown: [],
    };
  }

  let balance = amount;
  let currentMonth = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule = [];
  const yearMap = new Map();

  while (balance > 0.01 && currentMonth < Math.max(months || 1200, 1200)) {
    currentMonth += 1;
    const openingBalance = balance;
    const interestPaid = monthlyRate === 0 ? 0 : openingBalance * monthlyRate;
    const paymentForMonth = Math.min(emi, openingBalance + interestPaid);
    const principalPaid = Math.max(0, paymentForMonth - interestPaid);
    balance = Math.max(0, openingBalance - principalPaid);

    totalInterest += interestPaid;
    totalPaid += paymentForMonth;

    const monthSummary = {
      month: currentMonth,
      payment: roundTo(paymentForMonth),
      principalPaid: roundTo(principalPaid),
      interestPaid: roundTo(interestPaid),
      remainingDebt: roundTo(balance),
      debtClearedPercent: amount > 0 ? roundTo((principalPaid / amount) * 100) : 0,
      cumulativeDebtClearedPercent: amount > 0 ? roundTo(((amount - balance) / amount) * 100) : 0,
    };

    schedule.push(monthSummary);

    const yearNumber = Math.ceil(currentMonth / 12);
    const existingYear = yearMap.get(yearNumber) || {
      year: yearNumber,
      principalPaid: 0,
      interestPaid: 0,
      totalPaid: 0,
      endingBalance: roundTo(balance),
    };

    existingYear.principalPaid += principalPaid;
    existingYear.interestPaid += interestPaid;
    existingYear.totalPaid += paymentForMonth;
    existingYear.endingBalance = roundTo(balance);
    yearMap.set(yearNumber, existingYear);

    if (paymentForMonth <= interestPaid && balance > 0) {
      throw new Error('Monthly payment is too low to reduce the debt balance');
    }
  }

  return {
    schedule,
    totalInterest: roundTo(totalInterest),
    totalPaid: roundTo(totalPaid),
    months: currentMonth,
    remainingDebtByMonth: schedule.map((item) => ({ month: item.month, remainingDebt: item.remainingDebt })),
    debtClearedPercentByMonth: schedule.map((item) => ({ month: item.month, debtClearedPercent: item.debtClearedPercent })),
    yearWiseBreakdown: Array.from(yearMap.values()).map((year) => ({
      ...year,
      principalPaid: roundTo(year.principalPaid),
      interestPaid: roundTo(year.interestPaid),
      totalPaid: roundTo(year.totalPaid),
    })),
  };
}

function calculateRiskProfile({
  amount,
  monthlyIncome,
  existingDebt = 0,
  purpose = 'personal',
  creditScore = null,
}) {
  const safeIncome = Number(monthlyIncome || 0);
  const safeAmount = Number(amount || 0);
  const safeDebt = Number(existingDebt || 0);
  const safeCreditScore = creditScore === null || creditScore === undefined || creditScore === ''
    ? null
    : Number(creditScore);

  const dtiRatio = safeIncome > 0 ? safeDebt / safeIncome : 1;
  const loanToIncomeRatio = safeIncome > 0 ? safeAmount / (safeIncome * 12) : 1;

  let score = 50;

  if (dtiRatio <= 0.2) score += 12;
  else if (dtiRatio <= 0.35) score += 6;
  else if (dtiRatio <= 0.5) score -= 6;
  else score -= 18;

  if (loanToIncomeRatio <= 0.5) score += 8;
  else if (loanToIncomeRatio <= 1) score += 3;
  else if (loanToIncomeRatio <= 2) score -= 8;
  else score -= 16;

  if (safeCreditScore !== null) {
    if (safeCreditScore >= 760) score += 12;
    else if (safeCreditScore >= 700) score += 6;
    else if (safeCreditScore >= 650) score -= 4;
    else score -= 12;
  }

  score += (PURPOSE_WEIGHTS[purpose] || 0) * 0.8;
  score += (0.4 - dtiRatio) * 18;
  score += (0.8 - loanToIncomeRatio) * 6;
  score = clamp(Math.round(score), 0, 100);

  const approvalProbability = clamp(
    Math.round(score * 0.88 + Math.max(-6, 10 - dtiRatio * 18)),
    0,
    100
  );

  const riskLevel = score >= 70 ? 'low' : score >= 45 ? 'medium' : 'high';
  const reasons = [];
  const improvements = [];

  if (dtiRatio > 0.4) {
    reasons.push('Debt-to-income ratio is elevated');
    improvements.push('Reduce monthly debt obligations');
  }
  if (loanToIncomeRatio > 1.5) {
    reasons.push('Loan amount is high relative to annual income');
    improvements.push('Reduce desired loan amount or increase tenure');
  }
  if (safeCreditScore !== null && safeCreditScore < 700) {
    reasons.push('Credit score is below preferred threshold');
    improvements.push('Improve credit score before applying');
  }
  if (!reasons.length) {
    reasons.push('Financial profile is within preferred lending thresholds');
  }

  return {
    riskScore: score,
    approvalProbability,
    riskLevel,
    dtiRatio: roundTo(dtiRatio * 100, 1),
    loanToIncomeRatio: roundTo(loanToIncomeRatio, 2),
    aiDecision: approvalProbability >= 75 ? 'approved' : approvalProbability >= 55 ? 'conditional' : 'review',
    aiReason: reasons.join('. '),
    decision: {
      status: approvalProbability >= 75 ? 'likely_approved' : approvalProbability >= 55 ? 'conditional' : 'needs_improvement',
      confidence: approvalProbability >= 75 ? 'high' : approvalProbability >= 55 ? 'moderate' : 'low',
      reasons,
      improvements,
    },
  };
}

function calculateDebtPayoffSummary({ currentDebt, monthlyPayment, interestRate }) {
  const result = generateAmortizationSchedule({
    principal: currentDebt,
    annualInterestRate: interestRate,
    monthlyPayment,
  });

  return {
    monthsRemaining: result.months,
    totalInterestPayable: result.totalInterest,
    totalAmountPayable: result.totalPaid,
    remainingDebtByMonth: result.remainingDebtByMonth,
    debtClearedPercentByMonth: result.debtClearedPercentByMonth,
    schedule: result.schedule,
  };
}

function calculateWhatIfSummary({
  currentDebt,
  extraMonthlyPayment = 0,
  monthlyIncome,
  existingMonthlyEMI,
  interestRate = 7.5,
}) {
  const originalDebt = Number(currentDebt || 0);
  const extraPayment = Number(extraMonthlyPayment || 0);
  const monthlyObligation = Number(existingMonthlyEMI || 0);
  const rate = Number(interestRate || 7.5);

  if (originalDebt <= 0) {
    return {
      message: 'No debt to simulate',
      approvalChanceChangePercent: 0,
    };
  }

  // Calculate baseline (current situation)
  const baseline = generateAmortizationSchedule({
    principal: originalDebt,
    annualInterestRate: rate,
    monthlyPayment: monthlyObligation,
  });

  // Calculate what-if (with extra monthly payment)
  const whatIf = generateAmortizationSchedule({
    principal: originalDebt,
    annualInterestRate: rate,
    monthlyPayment: monthlyObligation + extraPayment,
  });

  const monthsSaved = Math.max(0, baseline.months - whatIf.months);
  const interestSaved = Math.max(0, baseline.totalInterest - whatIf.totalInterest);

  const oldRisk = calculateRiskProfile({
    amount: originalDebt,
    monthlyIncome,
    existingDebt: monthlyObligation,
    purpose: 'personal',
  });

  const newRisk = calculateRiskProfile({
    amount: originalDebt,
    monthlyIncome,
    existingDebt: monthlyObligation + extraPayment,
    purpose: 'personal',
  });

  // Scale probability based on how much faster the debt is cleared
  const speedupFactor = baseline.months > 0 ? monthsSaved / baseline.months : 0;
  const adjustedNewApprovalProbability = clamp(
    newRisk.approvalProbability + Math.round(speedupFactor * 25),
    0,
    100
  );
  const approvalDelta = roundTo(adjustedNewApprovalProbability - oldRisk.approvalProbability);

  return {
    previousDebt: roundTo(originalDebt),
    monthsSaved,
    interestSaved: roundTo(interestSaved),
    previousApprovalProbability: oldRisk.approvalProbability,
    newApprovalProbability: adjustedNewApprovalProbability,
    approvalChanceChangePercent: approvalDelta,
    previousDti: oldRisk.dtiRatio,
    newDti: newRisk.dtiRatio,
    message:
      approvalDelta >= 0
        ? `Your approval chances increased by ${approvalDelta}%`
        : `Your approval chances decreased by ${Math.abs(approvalDelta)}%`,
  };
}

function calculateLoanEligibilitySummary({
  monthlyIncome,
  existingDebt,
  desiredLoanAmount,
  desiredTenureMonths,
}) {
  const safeIncome = Number(monthlyIncome || 0);
  const currentObligations = Number(existingDebt || 0);
  const desiredAmount = Number(desiredLoanAmount || 0);
  const tenureMonths = Number(desiredTenureMonths || 0);
  const standardRate = 12;
  const maxDtiRatio = 0.45;
  const maxAffordableEmi = Math.max(0, safeIncome * maxDtiRatio - currentObligations);
  const desiredEmi = calculateEmiAmount(desiredAmount, standardRate, tenureMonths);

  let maximumEligibleAmount = 0;
  if (maxAffordableEmi > 0 && tenureMonths > 0) {
    if (standardRate === 0) {
      maximumEligibleAmount = maxAffordableEmi * tenureMonths;
    } else {
      const monthlyRate = getMonthlyRate(standardRate);
      const growthFactor = (1 + monthlyRate) ** tenureMonths;
      maximumEligibleAmount = maxAffordableEmi * ((growthFactor - 1) / (monthlyRate * growthFactor));
    }
  }

  const incomeNeeded = desiredEmi > 0
    ? roundTo((currentObligations + desiredEmi) / maxDtiRatio)
    : 0;

  const projectedRisk = calculateRiskProfile({
    amount: desiredAmount,
    monthlyIncome: safeIncome,
    existingDebt: currentObligations + desiredEmi,
    purpose: 'personal',
  });

  return {
    eligible: desiredEmi <= maxAffordableEmi && desiredAmount <= maximumEligibleAmount,
    maximumEligibleLoanAmount: roundTo(maximumEligibleAmount),
    recommendedEmiAmount: roundTo(Math.min(desiredEmi || 0, maxAffordableEmi || 0)),
    incomeNeededForDesiredAmount: incomeNeeded,
    riskLevelAfterTakingLoan: projectedRisk.riskLevel,
    projectedRiskScore: projectedRisk.riskScore,
    projectedApprovalProbability: projectedRisk.approvalProbability,
  };
}

function calculateEmiSummary({
  loanAmount,
  interestRate,
  tenureMonths,
  monthlyIncome = null,
}) {
  const emi = calculateEmiAmount(loanAmount, interestRate, tenureMonths);
  const schedule = generateAmortizationSchedule({
    principal: loanAmount,
    annualInterestRate: interestRate,
    tenureMonths,
    monthlyPayment: emi,
  });

  return {
    monthlyEmiAmount: roundTo(emi),
    totalAmountPayable: schedule.totalPaid,
    totalInterestPayable: schedule.totalInterest,
    yearWiseBreakdown: schedule.yearWiseBreakdown,
    percentOfMonthlyIncomeConsumed:
      monthlyIncome && Number(monthlyIncome) > 0
        ? roundTo((emi / Number(monthlyIncome)) * 100)
        : null,
  };
}

module.exports = {
  roundTo,
  calculateRiskProfile,
  calculateEmiAmount,
  calculateDebtPayoffSummary,
  calculateWhatIfSummary,
  calculateLoanEligibilitySummary,
  calculateEmiSummary,
};
