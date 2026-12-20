export class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class BadRequestError extends AppError {
    constructor(message = "Bad request") { super(message, 400); }
}
export class UnauthorizedError extends AppError {
    constructor(message = "Unauthorized") { super(message, 401); }
}
export class ForbiddenError extends AppError {
    constructor(message = "Forbidden") { super(message, 403); }
}
export class NotFoundError extends AppError {
    constructor(message = "Resource not found") { super(message, 404); }
}
export class ConflictError extends AppError {
    constructor(message = "Conflict occurred") { super(message, 409); }
}

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors).map((e) => e.message).join(", ");
        return res.status(400).json({ success: false, message });
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || "value";
        return res.status(409).json({ success: false, message: `${field} already exists` });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid ID format" });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON body" });
    }

    // Unknown error = bug: log it, don't leak details
    console.error(err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
};