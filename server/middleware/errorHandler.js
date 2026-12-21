export function notFound(req, res, next) {
    const error = new Error(`Not Found — ${req.originalUrl}`);
    res.status(404);
    next(error);
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    let message = err.message || "Internal server error";

    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid resource identifier." });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || "field";
        return res
            .status(409)
            .json({ message: `A record with that ${field} already exists.` });
    }

    if (err.name === "ValidationError") {
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(", ");
        return res.status(400).json({ message });
    }

    res.status(statusCode).json({
        message,
        ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    });
}
