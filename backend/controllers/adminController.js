const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
} = require('../models/store');

const safeUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
});

/**
 * GET /api/admin/users
 * List all users (admin only).
 */
const listUsers = asyncHandler(async (_req, res) => {
  const { db } = require('../models/inventoryDb');
  const rows = db.prepare('SELECT id, name, email, role, createdAt FROM users ORDER BY createdAt DESC').all();
  res.json({ success: true, count: rows.length, data: rows.map(safeUser) });
});

/**
 * POST /api/admin/users
 * Create a user (admin only).
 */
const createAdminUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email and password are required',
    });
  }
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters',
    });
  }

  const existing = findUserByEmail(email);
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'Email is already in use',
    });
  }

  const bcrypt = require('bcryptjs');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = createUser({
    id: String(Date.now()),
    name,
    email,
    password: hashedPassword,
    role: role || 'staff',
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({ success: true, data: safeUser(user) });
});

/**
 * PATCH /api/admin/users/:id
 * Update a user's name/email/role (admin only).
 */
const updateAdminUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, email, role, password } = req.body;

  const existing = findUserById(id);
  if (!existing) return next(new AppError('User not found', 404));

  if (email && email !== existing.email) {
    const taken = findUserByEmail(email);
    if (taken) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use',
      });
    }
  }

  let updates = { name, email, role };
  if (password) {
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    updates.password = await bcrypt.hash(password, salt);
  }

  const updated = updateUser(id, updates);
  if (!updated) return next(new AppError('User not found', 404));

  res.json({ success: true, data: safeUser(updated) });
});

/**
 * DELETE /api/admin/users/:id
 * Delete a user (admin only). Prevents self-deletion.
 */
const deleteAdminUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (req.user && req.user.id === id) {
    return res.status(400).json({
      success: false,
      message: 'You cannot delete your own account',
    });
  }

  const { db } = require('../models/inventoryDb');
  const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(String(id));
  if (!existing) return next(new AppError('User not found', 404));

  db.prepare('DELETE FROM users WHERE id = ?').run(String(id));
  res.json({ success: true, message: 'User deleted' });
});

module.exports = {
  listUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
};
