const express = require("express");

const router = express.Router();

const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
} = require("../../controllers/owner/orderController");

const { protect } = require("../../middlewares/authMiddleware");


// All owner routes protected
router.get("/", protect, getOrders);

router.get("/:id", protect, getOrderById);

router.put("/:id", protect, updateOrderStatus);

router.delete("/:id", protect, deleteOrder);

module.exports = router;