const express = require("express");

const router = express.Router();

const {
  getMenuItems
} = require("../../controllers/customer/menuItemController");


// Single flexible route
router.get("/:userId", getMenuItems);

module.exports = router;