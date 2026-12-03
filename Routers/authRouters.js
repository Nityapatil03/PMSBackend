const express = require("express");
const { registerUser, loginUser, getme } = require("../controllers/authController");
const { protect } = require("../Middleware/authmiddleware");
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.route("/me").get(protect, getme).post(protect, getme);

module.exports = router;