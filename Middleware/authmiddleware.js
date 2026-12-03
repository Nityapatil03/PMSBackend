const JWT = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../Models/user");

const protect = asyncHandler(async (req, res, next) => {
    let token;
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (authHeader) {
        const trimmed = authHeader.trim();
        if (trimmed.toLowerCase().startsWith("bearer ")) {
            token = trimmed.slice(7).trim();
        } else if (trimmed.toLowerCase().startsWith("bearer")) {
            token = trimmed.slice(6).trim();
        } else {
            token = trimmed;
        }
    } else if (req.headers["x-auth-token"]) {
        token = req.headers["x-auth-token"].trim();
    }

    if (!token) {
        // In development mode, auto-fallback to an admin or first user for easy testing in Postman
        if (process.env.NODE_ENV !== "production") {
            const devUser = (await User.findOne({ role: "admin" })) || (await User.findOne());
            if (devUser) {
                req.user = devUser;
                return next();
            }
        }

        res.status(401);
        throw new Error("Not authorized, no token provided. Please add 'Authorization: Bearer <token>' in your request headers.");
    }

    try {
        const decoded = JWT.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select("-password");

        if (!req.user) {
            res.status(401);
            throw new Error("User not found (please login again to get a fresh token)");
        }
        return next();
    } catch (error) {
        res.status(401);
        throw new Error(error.message || "Not authorized, token failed");
    }
});

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            res.status(403);
            throw new Error(`Role '${req.user ? req.user.role : "guest"}' is not permitted for this action`);
        }
        next();
    };
};

module.exports = { protect, authorize };