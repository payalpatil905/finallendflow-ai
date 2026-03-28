const Loan = require('../models/loan');

// AI Risk Calculator
const calculateRisk = (monthlyIncome, existingDebt, amount) => {
  const debtToIncome = monthlyIncome > 0 ? (existingDebt / monthlyIncome) : 1;
  const loanToIncome = monthlyIncome > 0 ? (amount / (monthlyIncome * 12)) : 1;

  let score = 100;
  score -= debtToIncome * 40;
  score -= loanToIncome * 30;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const level    = score >= 70 ? 'low' : score >= 40 ? 'medium' : 'high';
  const decision = score >= 60 ? 'approved' : score >= 40 ? 'review' : 'rejected';

  const reasons = [];
  if (debtToIncome > 0.5) reasons.push('High existing debt-to-income ratio');
  if (loanToIncome > 3)   reasons.push('Loan amount is very high relative to income');
  if (score >= 70)        reasons.push('Good financial profile — low risk');

  return {
    riskScore:  score,
    riskLevel:  level,
    aiDecision: decision,
    aiReason:   reasons.join('. ') || 'Standard risk assessment applied'
  };
};


// @desc   Apply for a loan
// @route  POST /api/loans
// @access Private
exports.applyLoan = async (req, res) => {
  try {
    const {
      applicantName,
      applicantEmail,
      applicantPhone,
      amount,
      monthlyIncome,
      existingDebt,
      purpose,
      creditScore,
      employmentType,
      employerName,
      workExperience,
      loanTenure
    } = req.body;

    const riskResult = calculateRisk(
      Number(monthlyIncome),
      Number(existingDebt) || 0,
      Number(amount)
    );

    const loan = await Loan.create({
      user: req.user.id,
      applicantName,
      applicantEmail: applicantEmail || null,
      applicantPhone: applicantPhone || null,
      amount,
      monthlyIncome,
      existingDebt: existingDebt || 0,
      purpose,
      creditScore: creditScore ? Number(creditScore) : null,
      employmentType: employmentType || null,
      employerName: employerName || null,
      workExperience: workExperience !== undefined && workExperience !== '' ? Number(workExperience) : null,
      loanTenure: loanTenure !== undefined && loanTenure !== '' ? Number(loanTenure) : null,
      ...riskResult
    });

    res.status(201).json({
      success: true,
      message: 'Loan application submitted successfully',
      data: loan
    });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};


// @desc   Get loans
// @route  GET /api/loans
// @access Private
exports.getLoans = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };

    const loans = await Loan.find(filter)
      .populate('user', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: loans.length,
      data: loans
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// @desc   Get single loan
// @route  GET /api/loans/:id
// @access Private
exports.getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('user', 'name email')
      .populate('reviewedBy', 'name email');

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    const isOwner = loan.user._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.json({ success: true, data: loan });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// @desc   Admin approves or rejects loan
// @route  PATCH /api/loans/:id/review
// @access Admin only
exports.reviewLoan = async (req, res) => {
  try {
    const { status, adminNote } = req.body;

    if (!['approved', 'rejected', 'under_review'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Status must be: approved, rejected, or under_review'
      });
    }

    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    if (loan.status === 'approved' || loan.status === 'rejected') {
      return res.status(400).json({
        success: false,
        error: `Loan already ${loan.status}. Cannot change.`
      });
    }

    loan.status     = status;
    loan.adminNote  = adminNote || null;
    loan.reviewedBy = req.user.id;
    loan.reviewedAt = new Date();

    await loan.save();

    const updatedLoan = await Loan.findById(loan._id)
      .populate('user', 'name email')
      .populate('reviewedBy', 'name email');

    res.json({
      success: true,
      message: `Loan has been ${status}`,
      data: updatedLoan
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// @desc   Delete loan
// @route  DELETE /api/loans/:id
// @access Private
exports.deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({ success: false, error: 'Loan not found' });
    }

    const isOwner = loan.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    await Loan.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Loan deleted' });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// @desc   Get loan stats for admin dashboard
// @route  GET /api/loans/stats
// @access Admin only
exports.getLoanStats = async (req, res) => {
  try {
    const stats = await Loan.aggregate([
      {
        $group: {
          _id:           '$status',
          count:         { $sum: 1 },
          totalAmount:   { $sum: '$amount' },
          avgRiskScore:  { $avg: '$riskScore' }
        }
      }
    ]);

    const totalLoans   = await Loan.countDocuments();
    const pendingCount = await Loan.countDocuments({ status: 'pending' });

    res.json({
      success: true,
      data: {
        total:     totalLoans,
        pending:   pendingCount,
        breakdown: stats
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
