const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const AuditLog = require('../models/AuditLog');

// Helper to add an audit entry (can be called from other modules)
const addAuditLog = async (userId, action, details) => {
  try {
    await AuditLog.create({
      user: userId,
      action,
      details: details || ''
    });
  } catch (error) {
    console.error('AuditLog Error:', error);
  }
};

// @route   GET /api/audit
// @desc    Get audit logs (admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { limit = 50, action } = req.query;

    const query = {};
    if (action) {
      query.action = action;
    }

    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   POST /api/audit
// @desc    Record an audit event
router.post('/', protect, async (req, res) => {
  try {
    const { action, details } = req.body;

    if (!action) {
      return res.status(400).json({ success: false, error: 'Action is required' });
    }

    await addAuditLog(req.user.id, action, details);

    res.status(201).json({ success: true, message: 'Audit event recorded' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
module.exports.addAuditLog = addAuditLog;