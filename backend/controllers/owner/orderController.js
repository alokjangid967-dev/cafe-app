const Order = require("../../models/Order");
const Table = require("../../models/Table");
const asyncHandler = require("../../middlewares/asyncHandler");
const mongoose = require("mongoose");

/**
 * @desc    Get All Orders (Owner Side)
 * @route   GET /api/owner/orders
 * @access  Private
 */
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    userId: req.user._id,
  })
    .populate("tableId", "tableNumber status")
    .populate({
      path: "items.menuItemId",
      select: "images"
    })
    .sort({createdAt: -1});

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  }); 
});

/**
 * @desc    Get Single Order
 * @route   GET /api/owner/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const {id} = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const order = await Order.findOne({
    _id: id,
    userId: req.user._id,
  }).populate("tableId", "tableNumber status")
  .populate({
      path: "items.menuItemId",
      select: "images"
    });

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

/**
 * @desc    Update Order Status
 * @route   PUT /api/owner/orders/:id
 * @access  Private
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const {id} = req.params;
  const {status} = req.body;

  const validStatus = ["PLACED", "SERVED", "COMPLETED"];
  if (!validStatus.includes(status)) {
    res.status(400);
    throw new Error("Invalid order status");
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const order = await Order.findOne({
    _id: id,
    userId: req.user._id,
  });

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.status = status;
  await order.save();

  // Notify customer table
  global.io.to(order.tableId.toString()).emit("orderStatusUpdated", order);

  // Notify owner dashboard (optional refresh)
  global.io.to(req.user._id.toString()).emit("orderUpdated", order);

  // If completed → check if it's the LAST active order for this table
  if (status === "COMPLETED") {
    // Check if there are ANY other orders for this specific table
    // that are still in "PLACED" or "SERVED" status
    const remainingActiveOrders = await Order.findOne({
      tableId: order.tableId,
      status: {$in: ["PLACED", "SERVED"]},
      _id: {$ne: id}, // Exclude the current order we just updated
    });

    // If no other active orders are found, free the table
    if (!remainingActiveOrders) {
      const table = await Table.findById(order.tableId);
      if (table) {
        table.status = "AVAILABLE";
        await table.save();

        // Optional: Emit socket event to update Table Management UI
        global.io.to(req.user._id.toString()).emit("tableStatusUpdated", {
          tableId: table._id,
          status: "AVAILABLE",
        });
      }
    }
  }

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    data: order,
  });
});

/**
 * @desc    Delete Order (optional)
 * @route   DELETE /api/owner/orders/:id
 * @access  Private
 */
const deleteOrder = asyncHandler(async (req, res) => {
  const {id} = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const order = await Order.findOne({
    _id: id,
    userId: req.user._id,
  });

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  await order.deleteOne();

  res.status(200).json({
    success: true,
    message: "Order deleted successfully",
  });
});

module.exports = {
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
