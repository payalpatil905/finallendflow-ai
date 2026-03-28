const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  debtPayoffSimulator,
  whatIfSimulator,
  loanEligibilitySimulator,
  emiCalculator,
} = require('../controllers/simulatorController');

router.post('/debt-payoff', protect, debtPayoffSimulator);
router.post('/what-if', protect, whatIfSimulator);
router.post('/eligibility', protect, loanEligibilitySimulator);
router.post('/emi', protect, emiCalculator);

module.exports = router;
