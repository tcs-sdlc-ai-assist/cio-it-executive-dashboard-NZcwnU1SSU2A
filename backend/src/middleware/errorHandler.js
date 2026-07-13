const notFound = (req, res, next) => {
  const err = new Error(`Not Found - ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (err.type === 'validation') {
    console.error(`[Validation Error] ${message}`);
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message,
      ...(err.details && { details: err.details }),
    });
  }

  if (statusCode === 404) {
    console.error(`[Not Found] ${message}`);
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message,
    });
  }

  console.error(`[Error] ${statusCode} - ${message}`);
  if (statusCode === 500) {
    console.error(err.stack);
  }

  return res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? 'Internal Server Error' : message,
    message: statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : message,
  });
};

module.exports = { notFound, errorHandler };