const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { validateAuth } = require("../middleware/validation");
const asyncHandler = require("../middleware/asyncHandler");
const authController = require("../controllers/authController");

const router = express.Router();

router.post("/register", validateAuth("register"), asyncHandler(authController.register));
router.post("/login", validateAuth("login"), asyncHandler(authController.login));
router.get("/me", requireAuth, authController.me);

module.exports = router;
