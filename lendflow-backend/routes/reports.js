const express = require('express');
const router = express.Router();
const Loan = require('../models/loan');
const { protect } = require('../middleware/auth');

// @route   GET /api/reports/:loanId
// @desc    Get a full report for a specific loan
router.get('/:loanId', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.loanId).populate('user', 'name email');

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    // Check ownership
    if (loan.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const dti = loan.monthlyIncome > 0
      ? Math.round((loan.existingDebt / loan.monthlyIncome) * 1000) / 10
      : 0;

    const report = {
      applicant: {
        name: loan.applicantName,
        email: loan.user.email
      },
      loan: {
        id: loan._id,
        amount: loan.amount,
        purpose: loan.purpose,
        status: loan.status,
        appliedAt: loan.createdAt
      },
      financials: {
        monthlyIncome: loan.monthlyIncome,
        existingDebt: loan.existingDebt,
        dtiRatio: dti
      },
      riskAssessment: {
        riskScore: loan.riskScore,
        approvalProbability: loan.approvalProbability,
        aiDecision: loan.aiDecision || null
      },
      generatedAt: new Date().toISOString()
    };

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   GET /api/reports
// @desc    Get summary report of all loans
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    const loans = await Loan.find(filter).select('applicantName amount status riskScore approvalProbability createdAt');

    const summary = {
      totalApplications: loans.length,
      byStatus: {
        pending: loans.filter(l => l.status === 'pending').length,
        approved: loans.filter(l => l.status === 'approved').length,
        rejected: loans.filter(l => l.status === 'rejected').length,
        conditional: loans.filter(l => l.status === 'conditional').length
      },
      loans: loans.map(l => ({
        id: l._id,
        applicant: l.applicantName,
        amount: l.amount,
        status: l.status,
        riskScore: l.riskScore,
        approvalProbability: l.approvalProbability,
        date: l.createdAt
      }))
    };

    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;