const Finance = require('../models/Finance');

// ─────────────────────────────────────────────
// @desc   Add income or expense entry
// @route  POST /api/finances
// @access Private
// ─────────────────────────────────────────────
exports.addEntry = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    const entryDate = date ? new Date(date) : new Date();

    const entry = await Finance.create({
      user:        req.user.id,
      type,
      amount,
      category,
      description: description || null,
      date:        entryDate,
      month:       entryDate.getMonth() + 1,  // getMonth() is 0-indexed
      year:        entryDate.getFullYear()
    });

    res.status(201).json({
      success: true,
      message: `${type} entry added successfully`,
      data: entry
    });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};


// ─────────────────────────────────────────────
// @desc   Get all entries for current user
// @route  GET /api/finances
// @access Private
// ─────────────────────────────────────────────
exports.getEntries = async (req, res) => {
  try {
    const { type, month, year } = req.query;

    // Build filter dynamically based on query params
    const filter = { user: req.user.id };
    if (type)  filter.type  = type;
    if (month) filter.month = Number(month);
    if (year)  filter.year  = Number(year);

    const entries = await Finance.find(filter).sort({ date: -1 });

    res.json({
      success: true,
      count: entries.length,
      data: entries
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// ─────────────────────────────────────────────
// @desc   Get monthly summary (income vs expense)
// @route  GET /api/finances/summary
// @access Private
// ─────────────────────────────────────────────
exports.getMonthlySummary = async (req, res) => {
  try {
    // Default to current month/year if not provided
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const year  = Number(req.query.year)  || new Date().getFullYear();

    // Aggregation: group by type, sum amounts
    const summary = await Finance.aggregate([
      {
        $match: {
          user:  req.user._id,
          month: month,
          year:  year
        }
      },
      {
        $group: {
          _id:         '$type',
          total:       { $sum: '$amount' },
          count:       { $sum: 1 },
          avgAmount:   { $avg: '$amount' }
        }
      }
    ]);

    // Parse results into clean object
    let totalIncome  = 0;
    let totalExpense = 0;
    let incomeCount  = 0;
    let expenseCount = 0;

    summary.forEach(item => {
      if (item._id === 'income') {
        totalIncome  = item.total;
        incomeCount  = item.count;
      } else {
        totalExpense = item.total;
        expenseCount = item.count;
      }
    });

    const savings      = totalIncome - totalExpense;
    const savingsRate  = totalIncome > 0
      ? Math.round((savings / totalIncome) * 100)
      : 0;

    // Savings score: 0-100
    // 30%+ savings rate = 100 score
    // 0% savings rate   = 0 score
    const savingsScore = Math.min(100, Math.round(savingsRate * (100 / 30)));

    // Expense breakdown by category
    const expenseBreakdown = await Finance.aggregate([
      {
        $match: {
          user:  req.user._id,
          type:  'expense',
          month: month,
          year:  year
        }
      },
      {
        $group: {
          _id:   '$category',
          total: { $sum: '$amount' }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        month,
        year,
        totalIncome,
        totalExpense,
        savings,
        savingsRate:     `${savingsRate}%`,
        savingsScore,
        incomeCount,
        expenseCount,
        expenseBreakdown
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


// ─────────────────────────────────────────────
// @desc   Delete a finance entry
// @route  DELETE /api/finances/:id
// @access Private
// ─────────────────────────────────────────────
exports.deleteEntry = async (req, res) => {
  try {
    const entry = await Finance.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ success: false, error: 'Entry not found' });
    }

    // Only owner can delete their entry
    if (entry.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    await Finance.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Entry deleted' });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};