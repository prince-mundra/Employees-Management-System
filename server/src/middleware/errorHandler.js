export const notFound = (req, res) => {
    res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, _req, res, _next) => {
    console.error(err);

    let status = err.statusCode || 500;
    let message = err.message || "Server error";

    if (err.name === "ValidationError") {
        status = 400;
        message = Object.values(err.errors)
            .map((item) => item.message)
            .join(", ");
    }

    if (err.code === 11000) {
        status = 409;
        message = "A record with that value already exists";
    }

    if (err.name === "CastError") {
        status = 400;
        message = "Invalid identifier";
    }

    res.status(status).json({
        message,
        ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
    });
};
