const express = require('express');
const router  = express.Router();

const { protect }  = require('../middleware/auth');
const adminOnly    = require('../middleware/adminOnly');
const Loan         = require('../models/loan');
const Finance      = require('../models/Finance');

// ─────────────────────────────────────────────
// @desc   Admin dashboard stats
// @route  GET /api/dashboard/admin
// @access Admin only
// ─────────────────────────────────────────────
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {

    // 1. Loan counts by status
    const loansByStatus = await Loan.aggregate([
      {
        $group: {
          _id:   '$status',
          count: { $sum: 1 },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // 2. Total amounts
    const totalDisbursed = await Loan.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // 3. Average risk score
    const riskAvg = await Loan.aggregate([
      { $match: { riskScore: { $ne: null } } },
      { $group: { _id: null, avgRisk: { $avg: '$riskScore' } } }
    ]);

    // 4. Loans by purpose
    const loansByPurpose = await Loan.aggregate([
      {
        $group: {
          _id:   '$purpose',
          count: { $sum: 1 },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // 5. Loans by risk level
    const loansByRisk = await Loan.aggregate([
      {
        $group: {
          _id:   '$riskLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    // 6. Recent 5 loans
    const recentLoans = await Loan.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // 7. Total users with loans
    const totalApplicants = await Loan.distinct('user');

    res.json({
      success: true,
      data: {
        overview: {
          totalLoans:       await Loan.countDocuments(),
          totalApplicants:  totalApplicants.length,
          totalDisbursed:   totalDisbursed[0]?.total || 0,
          avgRiskScore:     Math.round(riskAvg[0]?.avgRisk || 0)
        },
        loansByStatus,
        loansByPurpose,
        loansByRisk,
        recentLoans
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


// ─────────────────────────────────────────────
// @desc   User personal dashboard
// @route  GET /api/dashboard/me
// @access Private
// ─────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // My loans summary
    const myLoans = await Loan.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id:          '$status',
          count:        { $sum: 1 },
          totalAmount:  { $sum: '$amount' }
        }
      }
    ]);

    // My latest loan
    const latestLoan = await Loan.findOne({ user: userId })
      .sort({ createdAt: -1 });

    // This month's finance summary
    const month = new Date().getMonth() + 1;
    const year  = new Date().getFullYear();

    const financeSummary = await Finance.aggregate([
      { $match: { user: userId, month, year } },
      {
        $group: {
          _id:   '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    let income  = 0;
    let expense = 0;
    financeSummary.forEach(f => {
      if (f._id === 'income')  income  = f.total;
      if (f._id === 'expense') expense = f.total;
    });

    res.json({
      success: true,
      data: {
        myLoans,
        latestLoan,
        thisMonth: {
          income,
          expense,
          savings:      income - expense,
          savingsScore: income > 0
            ? Math.min(100, Math.round(((income - expense) / income) * 100 * (100/30)))
            : 0
        }
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;