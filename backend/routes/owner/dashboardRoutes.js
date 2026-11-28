const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../../controllers/owner/dashboardController");
const { protect } = require("../../middlewares/authMiddleware");


router.get(
  "/stats", 
  protect, 
  getDashboardStats
);

module.exports = router;