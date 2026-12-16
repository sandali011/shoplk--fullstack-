export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error("API Error:", err);

  // PostgreSQL error codes
  if (err.code === "23505") {
    return res.status(409).json({ message: "A record with that value already exists." });
  }
  if (err.code === "22P02") {
    return res.status(400).json({ message: "Invalid parameter format." });
  }
  if (err.code === "23514") {
    return res.status(400).json({ message: "Input violates database constraints." });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error",
  });
}
