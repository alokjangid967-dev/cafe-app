const express = require("express");

const router = express.Router();

const {
  createOrder,
  getOrdersByTable,
  getOrderDetails
} = require("../../controllers/customer/orderController");


// Public routes (no authentication)
router.post("/", createOrder);

router.get("/:tableId", getOrdersByTable);

router.get("/details/:id", getOrderDetails);


module.exports = router;