const express = require('express');
const router  = express.Router();

const { protect } = require('../middleware/auth');

const {
  addEntry,
  getEntries,
  getMonthlySummary,
  deleteEntry
} = require('../controllers/financeController');

// POST /api/finances         → add income or expense
router.post('/',          protect, addEntry);

// GET  /api/finances         → get all entries
// GET  /api/finances?type=income&month=3&year=2026
router.get('/',           protect, getEntries);

// GET  /api/finances/summary → monthly summary
// GET  /api/finances/summary?month=3&year=2026
router.get('/summary',    protect, getMonthlySummary);

// DELETE /api/finances/:id   → delete entry
router.delete('/:id',     protect, deleteEntry);

module.exports = router;