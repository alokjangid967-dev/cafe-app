const express = require("express");

const router = express.Router();
const { registerUser, loginUser, getUserProfile, logoutUser } = require("../../controllers/owner/authController");

const { protect } = require("../../middlewares/authMiddleware");
const upload = require("../../middlewares/uploadMiddleware");

// Public routes
router.post(
  "/register",
  upload.single("cafeLogo"),
  registerUser
);router.post("/login", loginUser);
router.post("/logout", logoutUser);


// Protected routes
router.get("/profile", protect, getUserProfile);


module.exports = router;