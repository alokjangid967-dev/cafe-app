const express = require("express");

const router = express.Router();

const {
  createMenuItem,
  getMenuItems,
  getMenuItemById,
  updateMenuItem,
  deleteMenuItem
} = require("../../controllers/owner/menuItemController");

const { protect } = require("../../middlewares/authMiddleware");
const upload = require("../../middlewares/uploadMiddleware");


// All routes protected
router.post(
  "/",
  protect,
  upload.array("images", 5),
  createMenuItem
);
router.get("/", protect, getMenuItems);

router.get("/:id", protect, getMenuItemById);

router.put(
  "/:id",
  protect,
  upload.array("images", 5),
  updateMenuItem
);
router.delete("/:id", protect, deleteMenuItem);


module.exports = router;