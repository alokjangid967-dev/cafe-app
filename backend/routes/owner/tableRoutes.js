const express = require("express");

const router = express.Router();

const {
  createTable,
  getTables,
  getTableById,
  updateTable,
  deleteTable
} = require("../../controllers/owner/tableController");

const { protect } = require("../../middlewares/authMiddleware");


// Protected routes
router.post("/", protect, createTable);

router.get("/", protect, getTables);

router.get("/:id", protect, getTableById);

router.put("/:id", protect, updateTable);

router.delete("/:id", protect, deleteTable);


module.exports = router;