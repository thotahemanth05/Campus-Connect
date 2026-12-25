
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Server Error';

  // Safe server-side logging
  console.error('Request error:', {
    name: err.name,
    code: err.code,
    statusCode
  });

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];

    statusCode = 400;
    message = field
      ? `${field} already exists`
      : 'Record already exists';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map(val => val.message)
      .join(', ');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Ensure valid HTTP status code
  if (!Number.isInteger(statusCode) ||
      statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1';

  // Hide internal server errors in production
  if (isProduction && statusCode >= 500) {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(!isProduction &&
      process.env.NODE_ENV === 'development' && {
        stack: err.stack
      })
  });
};

module.exports = { errorHandler };
