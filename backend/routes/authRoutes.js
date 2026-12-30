const express = require('express');
const router = express.Router();
const {
  register,
  login,
  refreshAccessToken,
  getMe,
  updateMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roles');
const {
  registerValidation,
  loginValidation,
  profileUpdateValidation,
  validate,
} = require('../middleware/validate');

// Public registration is closed — only admins can create users.
router.post('/register', protect, requireAdmin, registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/refresh', refreshAccessToken);
router.get('/me', protect, getMe);
router.patch('/me', protect, profileUpdateValidation, validate, updateMe);

module.exports = router;
