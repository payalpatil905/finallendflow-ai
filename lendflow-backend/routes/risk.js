const express = require('express');
const router = express.Router();
const Loan = require('../models/loan');
const { protect } = require('../middleware/auth');
const { calculateRiskProfile } = require('../utils/simulatorUtils');

router.post('/simulate', protect, async (req, res) => {
  try {
    const { loanId } = req.body;

    let loan;
    if (loanId) {
      loan = await Loan.findById(loanId);
      if (!loan) {
        return res.status(404).json({ success: false, error: 'Loan not found' });
      }
    } else {
      const { amount, monthlyIncome, existingDebt, purpose, creditScore } = req.body;
      if (!amount || !monthlyIncome) {
        return res.status(400).json({
          success: false,
          error: 'Provide loanId or (amount, monthlyIncome) for simulation',
        });
      }

      loan = {
        amount,
        monthlyIncome,
        existingDebt: existingDebt || 0,
        purpose: purpose || 'personal',
        creditScore: creditScore || null,
      };
    }

    const result = calculateRiskProfile({
      amount: loan.amount,
      monthlyIncome: loan.monthlyIncome,
      existingDebt: loan.existingDebt,
      purpose: loan.purpose,
      creditScore: loan.creditScore,
    });

    if (loanId) {
      await Loan.findByIdAndUpdate(loanId, {
        riskScore: result.riskScore,
        approvalProbability: result.approvalProbability,
        riskLevel: result.riskLevel,
        aiDecision: result.aiDecision,
        aiReason: result.aiReason,
      });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:loanId', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.loanId).select('riskScore approvalProbability aiDecision aiReason riskLevel status');
    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    if (loan.riskScore === null) {
      return res.status(400).json({ success: false, error: 'No risk assessment yet - run /api/risk/simulate first' });
    }

    res.json({ success: true, data: loan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const {
  calculateDebtPayoffSummary,
  calculateWhatIfSummary,
  calculateLoanEligibilitySummary,
  calculateEmiSummary,
} = require('../utils/simulatorUtils');

router.post('/debt-payoff', protect, (req, res) => {
  try {
    const result = calculateDebtPayoffSummary(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/what-if', protect, (req, res) => {
  try {
    const result = calculateWhatIfSummary(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/eligibility', protect, (req, res) => {
  try {
    const result = calculateLoanEligibilitySummary(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/emi-calculator', protect, (req, res) => {
  try {
    const result = calculateEmiSummary(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
