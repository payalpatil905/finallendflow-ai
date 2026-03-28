const express = require('express');
const router = express.Router();

const { chatWithFinancialBot } = require('../controllers/chatbotController');

// POST /api/chatbot/message
router.post('/message', chatWithFinancialBot);

module.exports = router;
