const {
  calculateDebtPayoffSummary,
  calculateWhatIfSummary,
  calculateLoanEligibilitySummary,
  calculateEmiSummary,
} = require('../utils/simulatorUtils');

const toNumber = (value) => Number(value);

const ensurePositive = (value, fieldName) => {
  const number = toNumber(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${fieldName} must be a number greater than 0`);
  }
  return number;
};

const ensureNonNegative = (value, fieldName) => {
  const number = toNumber(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${fieldName} must be a number greater than or equal to 0`);
  }
  return number;
};

exports.debtPayoffSimulator = async (req, res) => {
  try {
    const currentDebt = ensurePositive(req.body.currentDebt, 'currentDebt');
    const monthlyPayment = ensurePositive(req.body.monthlyPayment, 'monthlyPayment');
    const interestRate = ensureNonNegative(req.body.interestRate, 'interestRate');

    const result = calculateDebtPayoffSummary({
      currentDebt,
      monthlyPayment,
      interestRate,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.whatIfSimulator = async (req, res) => {
  try {
    const currentDebt = ensurePositive(req.body.currentDebt, 'currentDebt');
    const amountTheyWantToPayExtra = ensureNonNegative(req.body.amountTheyWantToPayExtra, 'amountTheyWantToPayExtra');
    const monthlyIncome = ensurePositive(req.body.monthlyIncome, 'monthlyIncome');
    const existingMonthlyEMI = ensurePositive(req.body.existingMonthlyEMI, 'existingMonthlyEMI');

    const result = calculateWhatIfSummary({
      currentDebt,
      amountTheyWantToPayExtra,
      monthlyIncome,
      existingMonthlyEMI,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.loanEligibilitySimulator = async (req, res) => {
  try {
    const monthlyIncome = ensurePositive(req.body.monthlyIncome, 'monthlyIncome');
    const existingDebt = ensureNonNegative(req.body.existingDebt, 'existingDebt');
    const desiredLoanAmount = ensurePositive(req.body.desiredLoanAmount, 'desiredLoanAmount');
    const desiredTenureMonths = ensurePositive(req.body.desiredTenureMonths, 'desiredTenureMonths');

    const result = calculateLoanEligibilitySummary({
      monthlyIncome,
      existingDebt,
      desiredLoanAmount,
      desiredTenureMonths,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.emiCalculator = async (req, res) => {
  try {
    const loanAmount = ensurePositive(req.body.loanAmount, 'loanAmount');
    const interestRate = ensureNonNegative(req.body.interestRate, 'interestRate');
    const tenureMonths = ensurePositive(req.body.tenureMonths, 'tenureMonths');
    const monthlyIncome = req.body.monthlyIncome === undefined || req.body.monthlyIncome === null || req.body.monthlyIncome === ''
      ? null
      : ensurePositive(req.body.monthlyIncome, 'monthlyIncome');

    const result = calculateEmiSummary({
      loanAmount,
      interestRate,
      tenureMonths,
      monthlyIncome,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
