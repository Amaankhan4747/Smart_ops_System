export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.statusCode || 500;
  res.status(status).json({
    message: status === 500 ? "Something went wrong" : error.message,
    detail: process.env.NODE_ENV === "production" ? undefined : error.message
  });
}
