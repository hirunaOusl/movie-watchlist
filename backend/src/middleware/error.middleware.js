function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error.';

  if (error.name === 'MulterError') {
    statusCode = 400;

    if (error.code === 'LIMIT_FILE_SIZE') {
      message = 'Poster image must be smaller than 5MB.';
    } else {
      message = 'Poster image upload failed.';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};