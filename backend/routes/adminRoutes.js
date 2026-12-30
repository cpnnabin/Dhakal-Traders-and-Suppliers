const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roles');
const {
  listUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
} = require('../controllers/adminController');

// All admin routes require an authenticated admin user.
router.use(protect, requireAdmin);

router.get('/users', listUsers);
router.post('/users', createAdminUser);
router.patch('/users/:id', updateAdminUser);
router.delete('/users/:id', deleteAdminUser);

module.exports = router;
