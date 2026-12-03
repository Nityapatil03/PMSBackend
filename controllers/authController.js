const JWT = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");   
const User = require("../Models/user");


const generateToken = (id) => {
    return JWT.sign({id}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || "8d"});
}; 

//@desc Register a new user/patient
//@route POST /api/auth/register
//@access Public

const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        res.status(400);
        throw new Error("Name, email, and password are required");
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error("A user with this email already exists");
    }

    const user = await User.create({ name, email, password, role });
    if (user) {
        res.status(201).json({
            success: true,
            user: user.toSafeObject(),
            token: generateToken(user._id),
            message: "User created successfully"
        });
    } else {
        res.status(400);
        throw new Error("Invalid user data");
    }
});

// @desc Login and receive a JWT
// @route POST /api/auth/login
// @access Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
        res.status(401);
        throw new Error("Invalid email or password");
    }

    res.status(200).json({
        success: true,
        user: user.toSafeObject(),
        token: generateToken(user._id),
    });
});

// @desc Get current user's profile (auth)
// @route GET /api/auth/me
// @access Protected
const getme = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        user: req.user && req.user.toSafeObject ? req.user.toSafeObject() : null
    });
});

module.exports = { registerUser, loginUser, getme };
