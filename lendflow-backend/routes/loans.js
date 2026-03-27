const express  = require('express');
const router   = express.Router();

const { protect } = require('../middleware/auth');
const adminOnly   = require('../middleware/adminOnly');

const {
  applyLoan,
  getLoans,
  getLoanById,
  reviewLoan,
  deleteLoan,
  getLoanStats
} = require('../controllers/loanControllers');

router.post('/',               protect,            applyLoan);
router.get('/',                protect,            getLoans);
router.get('/stats',           protect, adminOnly, getLoanStats);
router.get('/:id',             protect,            getLoanById);
router.patch('/:id/review',    protect, adminOnly, reviewLoan);
router.delete('/:id',          protect,            deleteLoan);

module.exports = router;