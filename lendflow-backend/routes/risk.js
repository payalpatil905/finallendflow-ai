const express = require('express');
const router = express.Router();
const Loan = require('../models/loan');
const { protect } = require('../middleware/auth');

// @route   POST /api/risk/simulate
// @desc    Run AI risk simulation on a loan application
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
      // Allow ad-hoc simulation without a saved loan
      const { amount, monthlyIncome, existingDebt, purpose } = req.body;
      if (!amount || !monthlyIncome) {
        return res.status(400).json({
          success: false,
          error: 'Provide loanId or (amount, monthlyIncome) for simulation'
        });
      }
      loan = { amount, monthlyIncome, existingDebt: existingDebt || 0, purpose: purpose || 'personal' };
    }

    // --- Simple AI Risk Scoring Algorithm ---
    const dti = loan.existingDebt / loan.monthlyIncome;
    const loanToIncome = loan.amount / (loan.monthlyIncome * 12);

    let riskScore = 50; // base score

    // DTI factor (lower is better)
    if (dti < 0.2) riskScore -= 15;
    else if (dti < 0.35) riskScore -= 5;
    else if (dti > 0.5) riskScore += 20;
    else riskScore += 10;

    // Loan-to-annual-income factor
    if (loanToIncome < 0.5) riskScore -= 10;
    else if (loanToIncome < 1) riskScore -= 0;
    else if (loanToIncome < 2) riskScore += 10;
    else riskScore += 25;

    // Purpose factor
    const purposeWeights = { home: -5, education: -3, car: 0, business: 5, personal: 8 };
    riskScore += purposeWeights[loan.purpose] || 0;

    // Clamp score 0-100
    riskScore = Math.max(0, Math.min(100, riskScore));
    const approvalProbability = Math.max(0, Math.min(100, 100 - riskScore));

    // AI decision reasons
    const reasons = [];
    const improvements = [];

    if (dti > 0.4) {
      reasons.push('High debt-to-income ratio');
      improvements.push('Reduce monthly debt obligations');
    }
    if (dti < 0.2) reasons.push('Excellent debt-to-income ratio');

    if (loanToIncome > 1.5) {
      reasons.push('Loan amount high relative to annual income');
      improvements.push('Consider a smaller loan amount');
    }
    if (loanToIncome < 0.5) reasons.push('Conservative loan-to-income ratio');

    const confidence = approvalProbability >= 75 ? 'high' : approvalProbability >= 50 ? 'moderate' : 'low';

    const result = {
      riskScore,
      approvalProbability,
      dti: Math.round(dti * 1000) / 10,
      loanToIncome: Math.round(loanToIncome * 100) / 100,
      decision: {
        status: approvalProbability >= 75 ? 'likely_approved' : approvalProbability >= 50 ? 'conditional' : 'likely_rejected',
        confidence,
        reasons,
        improvements
      }
    };

    // If linked to a real loan, persist the results
    if (loanId) {
      await Loan.findByIdAndUpdate(loanId, {
        riskScore,
        approvalProbability,
        aiDecision: { reasons, improvements, confidence: approvalProbability }
      });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   GET /api/risk/:loanId
// @desc    Get risk assessment for a specific loan
router.get('/:loanId', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.loanId).select('riskScore approvalProbability aiDecision status');
    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    if (loan.riskScore === null) {
      return res.status(400).json({ success: false, error: 'No risk assessment yet — run /api/risk/simulate first' });
    }

    res.json({ success: true, data: loan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;