const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const authController = require('../controllers/authController');

// Protected routes
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;