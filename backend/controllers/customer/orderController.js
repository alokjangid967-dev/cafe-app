const Order = require("../../models/Order");
const Table = require("../../models/Table");
const MenuItem = require("../../models/MenuItem");
const asyncHandler = require("../../middlewares/asyncHandler");
const mongoose = require("mongoose");


/**
 * @desc    Place Order (Customer)
 * @route   POST /api/customer/orders
 * @access  Public
 */
const createOrder = asyncHandler(async (req, res) => {

  const { userId, tableId, items } = req.body;


  // Validate required fields
  if (!userId || !tableId || !items || items.length === 0) {
    res.status(400);
    throw new Error("UserId, tableId and items are required");
  }

  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(tableId)
  ) {
    res.status(400);
    throw new Error("Invalid IDs");
  }

  // Check table exists
  const table = await Table.findOne({
    _id: tableId,
    userId
  });

  if (!table) {
    res.status(404);
    throw new Error("Table not found");
  }

  let totalAmount = 0;
  const formattedItems = [];

  // Validate and calculate items
  for (const item of items) {

    if (!mongoose.Types.ObjectId.isValid(item.menuItemId)) {
      res.status(400);
      throw new Error("Invalid menu item ID");
    }

    const menuItem = await MenuItem.findOne({
      _id: item.menuItemId,
      userId
    });

    if (!menuItem) {
      res.status(404);
      throw new Error("Menu item not found");
    }

    if (!menuItem.isAvailable) {
      res.status(400);
      throw new Error(`${menuItem.name} is currently unavailable`);
    }

    const quantity = item.quantity || 1;

    if (quantity <= 0) {
      res.status(400);
      throw new Error("Quantity must be at least 1");
    }

    // Calculate customization extras
    let customizationExtra = 0;
    const orderCustomizations = [];

    if (item.customizations && item.customizations.length > 0 && menuItem.customizations.length > 0) {
      for (const selection of item.customizations) {
        // Find the matching group in the menu item definition
        const groupDef = menuItem.customizations.find(g => g.groupName === selection.groupName);
        if (!groupDef) continue; // Skip unknown groups

        const validSelected = [];
        for (const sel of (selection.selected || [])) {
          const optionDef = groupDef.options.find(o => o.name === sel.name);
          if (optionDef) {
            customizationExtra += optionDef.extraPrice || 0;
            validSelected.push({ name: optionDef.name, extraPrice: optionDef.extraPrice || 0 });
          }
        }

        // Validate SINGLE type — max 1 selection
        if (groupDef.type === "SINGLE" && validSelected.length > 1) {
          res.status(400);
          throw new Error(`"${groupDef.groupName}" allows only one selection`);
        }

        // Validate MULTIPLE type — respect maxSelect
        if (groupDef.type === "MULTIPLE" && validSelected.length > groupDef.maxSelect) {
          res.status(400);
          throw new Error(`"${groupDef.groupName}" allows max ${groupDef.maxSelect} selections`);
        }

        if (validSelected.length > 0) {
          orderCustomizations.push({ groupName: selection.groupName, selected: validSelected });
        }
      }
    }

    // Validate required customization groups
    if (menuItem.customizations && menuItem.customizations.length > 0) {
      for (const group of menuItem.customizations) {
        if (group.required) {
          const found = orderCustomizations.find(c => c.groupName === group.groupName);
          if (!found || found.selected.length === 0) {
            res.status(400);
            throw new Error(`"${group.groupName}" is required for ${menuItem.name}`);
          }
        }
      }
    }

    const unitPrice = menuItem.price + customizationExtra;
    const itemTotal = unitPrice * quantity;

    totalAmount += itemTotal;

    formattedItems.push({
      menuItemId: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity,
      customizations: orderCustomizations,
      specialInstructions: item.specialInstructions || "",
      total: itemTotal
    });

  }

  // Create order
 const order = await Order.create({
    userId,
    tableId,
    items: formattedItems,
    totalAmount,
    status: "PLACED"
  });
  
  // Update table status to OCCUPIED only if it's not already occupied
  // This prevents redundant saves if multiple orders come from the same table
  if (table.status !== "OCCUPIED") {
    table.status = "OCCUPIED";
    await table.save();

    // Notify owner dashboard about table status change
    global.io.to(userId.toString()).emit("tableStatusUpdated", {
      tableId: table._id,
      status: "OCCUPIED"
    });
  }
  // Emit to owner dashboard
global.io.to(userId.toString()).emit("newOrder", order);

// Emit confirmation to table
global.io.to(tableId.toString()).emit("orderPlaced", order);


  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order
  });

});



/**
 * @desc    Get Orders By Table (Customer tracking)
 * @route   GET /api/customer/orders/:tableId
 * @access  Public
 */
const getOrdersByTable = asyncHandler(async (req, res) => {

  const { tableId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(tableId)) {
    res.status(400);
    throw new Error("Invalid table ID");
  }

  const orders = await Order.find({
    tableId
  })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders
  });

});



/**
 * @desc    Get Single Order (Customer)
 * @route   GET /api/customer/orders/details/:id
 * @access  Public
 */
const getOrderDetails = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid order ID");
  }

  const order = await Order.findById(id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  res.status(200).json({
    success: true,
    data: order
  });

});


module.exports = {
  createOrder,
  getOrdersByTable,
  getOrderDetails
};