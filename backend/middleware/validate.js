const { body, validationResult } = require('express-validator');

/**
 * Register validation rules
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name must be under 50 chars'),
  body('email')
    .normalizeEmail()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

/**
 * Login validation rules
 */
const loginValidation = [
  body('email').normalizeEmail().isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * Task validation rules (create) - title required
 */
const taskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title must be under 100 chars'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be under 500 chars'),
  body('isCompleted')
    .optional()
    .isBoolean()
    .withMessage('isCompleted must be a boolean'),
];

/**
 * Task update validation rules (patch) - all fields optional
 */
const taskUpdateValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Title must be under 100 chars'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be under 500 chars'),
  body('isCompleted')
    .optional()
    .isBoolean()
    .withMessage('isCompleted must be a boolean'),
];

/**
 * Profile update validation rules (patch) - all fields optional
 */
const profileUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Name must be under 50 chars'),
  body('email')
    .optional()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please enter a valid email'),
];

/**
 * Website contact form validation rules
 */
const contactValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be under 100 chars'),
  body('email')
    .optional({ values: 'falsy' })
    .normalizeEmail()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone must be under 30 chars'),
  body().custom((_, { req }) => {
    const hasPhone = String(req.body?.phone || '').trim().length > 0;
    const hasEmail = String(req.body?.email || '').trim().length > 0;
    if (!hasPhone && !hasEmail) {
      throw new Error('Please provide a phone number or email address');
    }
    return true;
  }),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 100 })
    .withMessage('Subject must be under 100 chars'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 1000 })
    .withMessage('Message must be under 1000 chars'),
];

/**
 * Website product inquiry / order request validation rules
 */
const inquiryValidation = [
  body('productName')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 120 })
    .withMessage('Product name must be under 120 chars'),
  body('qty')
    .isInt({ min: 1, max: 100000 })
    .withMessage('Quantity must be a positive integer'),
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be under 100 chars'),
  body('customerPhone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .isLength({ max: 30 })
    .withMessage('Phone must be under 30 chars'),
  body('customerEmail')
    .optional({ values: 'falsy' })
    .normalizeEmail()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 300 })
    .withMessage('Address must be under 300 chars'),
  body('note')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Note must be under 500 chars'),
];

/**
 * Express-validator result handler: sends 400 if validation fails.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path || e.param, message: e.msg })),
    });
  }
  next();
};

module.exports = {
  registerValidation,
  loginValidation,
  taskValidation,
  taskUpdateValidation,
  profileUpdateValidation,
  contactValidation,
  inquiryValidation,
  validate,
};
