const { generateFinancialResponse } = require('../services/chatbot/financialChatbotService');
const jwt = require('jsonwebtoken');

function getOptionalUserIdFromHeader(req) {
  try {
    const header = req.headers.authorization;
    if (!header) return null;

    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : header;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded?.id || decoded?._id || null;
  } catch (error) {
    return null;
  }
}

exports.chatWithFinancialBot = async (req, res) => {
  try {
    const { message, history } = req.body || {};

    if (typeof message !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Message must be a string'
      });
    }

    const response = await generateFinancialResponse(
      message,
      Array.isArray(history) ? history : [],
      { userId: getOptionalUserIdFromHeader(req) }
    );

    return res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Chatbot failed to respond'
    });
  }
};
