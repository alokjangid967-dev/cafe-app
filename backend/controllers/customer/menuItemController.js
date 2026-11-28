const MenuItem = require("../../models/MenuItem");
const asyncHandler = require("../../middlewares/asyncHandler");
const mongoose = require("mongoose");

/**
 * @desc    Get Menu Items with Cafe and Category details
 * @route   GET /api/customer/menuitems/:userId?search=&available=&category=
 * @access  Public
 */
const getMenuItems = asyncHandler(async (req, res) => {
  const {userId} = req.params;

  // Added category to query parameters
  const {search, available, category, minPrice, maxPrice} = req.query;

  // Validate userId
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    res.status(400);
    throw new Error("Invalid cafe ID");
  }

  // Base filter: scope to the specific cafe
  const filter = {userId};

  //  Category Filter
  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.categoryId = category;
  }

  // 4. Availability Filter (Default to true)
  if (available !== undefined) {
    filter.isAvailable = available === "true";
  } else {
    filter.isAvailable = true;
  }

  // 5. Search by Name (Case-insensitive)
  if (search) {
    filter.name = {
      $regex: search,
      $options: "i",
    };
  }

  // 6. Price Range Filter
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice); // Greater than or equal to
    if (maxPrice) filter.price.$lte = Number(maxPrice); // Less than or equal to
  }

  const menuItems = await MenuItem.find(filter)
    .populate({
      path: "userId",
      select: "name cafeName cafeAddress cafePhone cafeLogo",
    })
    .populate("categoryId", "name")
    .sort({createdAt: -1});

  res.status(200).json({
    success: true,
    count: menuItems.length,
    data: menuItems,
  });
});

module.exports = {
  getMenuItems,
};
