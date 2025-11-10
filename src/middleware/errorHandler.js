const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || err.code || 500;
  const message = err.message || 'Internal Server Error';

  console.error('Error details:', {
    message: err.message,
    stack: err.stack,
    name: err.name,
    code: err.code
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      error: err.message 
    })
  });
};

export default errorHandler;

