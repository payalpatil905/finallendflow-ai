const express = require('express');
const router = express.Router();
const { register, login, getMe, logout, googleLogin, getGoogleClientId } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.get('/google/client-id', getGoogleClientId);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;