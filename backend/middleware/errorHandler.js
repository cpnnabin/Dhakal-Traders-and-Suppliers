const AppError = require('../utils/AppError');

/**
 * 404 not found handler
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Not found - ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Global error handler.
 * Sends a consistent JSON error shape:
 * { success: false, message, stack? }
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message);
    error = new AppError(message, 400);
  }

  // Body too large (express.json / express.urlencoded limit)
  if (err.type === 'entity.too large' || err.status === 413) {
    return res.status(413).json({ success: false, message: 'Request body too large.' });
  }

  // Multer upload errors (bad file type, too large, etc.)
  if (err.code === 'LIMIT_FILE_SIZE' || err.message && /Only image files/.test(err.message)) {
    return res.status(400).json({ success: false, message: err.message || 'Invalid upload.' });
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
