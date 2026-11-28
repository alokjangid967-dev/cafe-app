const Table = require("../../models/Table");
const asyncHandler = require("../../middlewares/asyncHandler");
const mongoose = require("mongoose");


/**
 * @desc    Create Table
 * @route   POST /api/tables
 * @access  Private
 */
const createTable = asyncHandler(async (req, res) => {

  const { tableNumber } = req.body;

  if (!tableNumber) {
    res.status(400);
    throw new Error("Table number is required");
  }

  if (tableNumber <= 0) {
    res.status(400);
    throw new Error("Table number must be greater than 0");
  }

  // Check duplicate table number
  const existingTable = await Table.findOne({
    tableNumber,
    userId: req.user._id
  });

  if (existingTable) {
    res.status(400);
    throw new Error("Table number already exists");
  }

  // Create table first
  const table = await Table.create({
    tableNumber,
    userId: req.user._id,
    qrCodeUrl: "temp"
  });

  // Generate QR URL
  const frontendBaseUrl = (
    process.env.FRONTEND_URL || "https://cafe-app-self.vercel.app"
  ).replace(/\/$/, "");
  const qrCodeUrl = `${frontendBaseUrl}/customer/${req.user._id}/table/${table._id}`;

  table.qrCodeUrl = qrCodeUrl;

  await table.save();

  res.status(201).json({
    success: true,
    message: "Table created successfully",
    data: table
  });

});



/**
 * @desc    Get All Tables
 * @route   GET /api/tables
 * @access  Private
 */
const getTables = asyncHandler(async (req, res) => {

  const tables = await Table.find({
    userId: req.user._id
  }).sort({ tableNumber: 1 });

  res.status(200).json({
    success: true,
    count: tables.length,
    data: tables
  });

});



/**
 * @desc    Get Single Table
 * @route   GET /api/tables/:id
 * @access  Private
 */
const getTableById = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid table ID");
  }

  const table = await Table.findOne({
    _id: id,
    userId: req.user._id
  });

  if (!table) {
    res.status(404);
    throw new Error("Table not found");
  }

  res.status(200).json({
    success: true,
    data: table
  });

});



/**
 * @desc    Update Table
 * @route   PUT /api/tables/:id
 * @access  Private
 */
const updateTable = asyncHandler(async (req, res) => {

  const { id } = req.params;
  const { tableNumber, status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid table ID");
  }

  const table = await Table.findOne({
    _id: id,
    userId: req.user._id
  });

  if (!table) {
    res.status(404);
    throw new Error("Table not found");
  }

  // Update tableNumber
  if (tableNumber !== undefined) {

    if (tableNumber <= 0) {
      res.status(400);
      throw new Error("Table number must be greater than 0");
    }

    const duplicate = await Table.findOne({
      tableNumber,
      userId: req.user._id,
      _id: { $ne: id }
    });

    if (duplicate) {
      res.status(400);
      throw new Error("Table number already exists");
    }

    table.tableNumber = tableNumber;
  }

  // Update status
  if (status !== undefined) {

    const validStatus = ["AVAILABLE", "OCCUPIED"];

    if (!validStatus.includes(status)) {
      res.status(400);
      throw new Error("Invalid table status");
    }

    table.status = status;
  }

  const updatedTable = await table.save();

  res.status(200).json({
    success: true,
    message: "Table updated successfully",
    data: updatedTable
  });

});



/**
 * @desc    Delete Table
 * @route   DELETE /api/tables/:id
 * @access  Private
 */
const deleteTable = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid table ID");
  }

  const table = await Table.findOne({
    _id: id,
    userId: req.user._id
  });

  if (!table) {
    res.status(404);
    throw new Error("Table not found");
  }

  await table.deleteOne();

  res.status(200).json({
    success: true,
    message: "Table deleted successfully"
  });

});


module.exports = {
  createTable,
  getTables,
  getTableById,
  updateTable,
  deleteTable
};