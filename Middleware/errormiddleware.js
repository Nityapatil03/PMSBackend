const notFound = (req, res, next) => {
    res.status(404);
    next(new Error(`Route Not Found - ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;
    if (err.name === "CastError" && err.kind === "ObjectId") {
        message = " Resource Not Found ";
        statusCode = 404;
    }
    if (err.code === 11000) {
        statusCode = 400;
        message = `Duplicate Field Value Entered: ${Object.keys(err.keyValue).join(", ")}`;
    }
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors).map((err) => err.message).join(", ");
    }

    res.status(statusCode).json({
        success: false,
        message: message,
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
};

module.exports = { notFound, errorHandler };