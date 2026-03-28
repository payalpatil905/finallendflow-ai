const express = require('express');
const router = express.Router();
const Loan = require('../models/loan');
const { protect } = require('../middleware/auth');
const { buildReportPayload, buildPdfBuffer } = require('../utils/reportUtils');

const canAccessLoan = (loan, user) => {
  const ownerId = loan.user?._id ? loan.user._id.toString() : loan.user.toString();
  return ownerId === user.id || user.role === 'admin';
};

router.get('/latest', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    const latestLoan = await Loan.findOne(filter)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    if (!latestLoan) {
      return res.status(404).json({ success: false, error: 'No loan found' });
    }

    res.json({ success: true, data: buildReportPayload(latestLoan) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:loanId/pdf', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.loanId).populate('user', 'name email role');

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    if (!canAccessLoan(loan, req.user)) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const report = buildReportPayload(loan);
    const pdfBuffer = buildPdfBuffer(report);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="lendflow-report-${loan._id}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:loanId', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.loanId).populate('user', 'name email role');

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    if (!canAccessLoan(loan, req.user)) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.json({ success: true, data: buildReportPayload(loan) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    const search = req.query.search?.trim();

    if (search) {
      filter.applicantName = { $regex: search, $options: 'i' };
    }

    const loans = await Loan.find(filter)
      .select('applicantName applicantEmail amount monthlyIncome existingDebt creditScore purpose status riskScore approvalProbability riskLevel aiReason createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        totalApplications: loans.length,
        byStatus: {
          pending: loans.filter((loan) => loan.status === 'pending').length,
          approved: loans.filter((loan) => loan.status === 'approved').length,
          rejected: loans.filter((loan) => loan.status === 'rejected').length,
          underReview: loans.filter((loan) => loan.status === 'under_review').length,
        },
        loans: loans.map((loan) => ({
          id: loan._id,
          applicant: loan.applicantName,
          applicantEmail: loan.applicantEmail || null,
          amount: loan.amount,
          monthlyIncome: loan.monthlyIncome,
          existingDebt: loan.existingDebt,
          creditScore: loan.creditScore,
          purpose: loan.purpose,
          status: loan.status,
          riskScore: loan.riskScore,
          approvalProbability: loan.approvalProbability,
          riskLevel: loan.riskLevel || 'unknown',
          aiReason: loan.aiReason || null,
          date: loan.createdAt,
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
