const { findUserById } = require('../models/store');

/**
 * Role-based access middleware.
 * Requires the authenticated user to have one of the allowed roles.
 *
 * Usage:
 *   router.get('/admin/...', protect, requireRole('admin'), handler);
 *   router.get('/admin/...', protect, requireRole('admin', 'staff'), handler);
 *
 * Attaches req.userRole to the request.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !req.user.id) {
    return next(new (require('../utils/AppError'))('Not authorized, no user', 401));
  }
  const user = findUserById(req.user.id);
  if (!user) {
    return next(new (require('../utils/AppError'))('User not found', 401));
  }
  const role = user.role || 'staff';
  if (!allowedRoles.includes(role)) {
    return next(new (require('../utils/AppError'))('Forbidden: admin access required', 403));
  }
  req.userRole = role;
  next();
};

const requireAdmin = requireRole('admin');

module.exports = { requireRole, requireAdmin };
