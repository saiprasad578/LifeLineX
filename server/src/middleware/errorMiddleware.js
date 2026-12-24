function notFound(req, res) {
  res.status(404).json({ message: "Route not found: " + req.method + " " + req.originalUrl });
}

function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || error.status || 500;
  if (error.name === "ValidationError" || error.name === "CastError") status = 400;
  if (error.code === 11000) status = 409;
  if (!Number.isInteger(status) || status < 400 || status >= 600) status = 500;

  if (status >= 500) console.error(error);
  const message = error.type === "entity.parse.failed"
    ? "Malformed JSON request body."
    : status >= 500
    ? "An unexpected server error occurred."
    : error.code === 11000
      ? "A record with these details already exists."
      : error.name === "ValidationError" || error.name === "CastError"
        ? "Invalid request data."
        : error.message || "Request failed.";
  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
