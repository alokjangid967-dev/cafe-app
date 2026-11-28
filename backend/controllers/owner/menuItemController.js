const MenuItem = require("../../models/MenuItem");
// Removed Category import
const asyncHandler = require("../../middlewares/asyncHandler");
const mongoose = require("mongoose");
const { deleteFromCloudinary, uploadToCloudinary } = require("../../utils/cloudinaryUpload");


/**
 * @desc    Create Menu Item
 * @route   POST /api/menuitems
 * @access  Private
 */
const createMenuItem = asyncHandler(async (req, res) => {
  // Added categoryId to destructuring
  const { name, description, price, categoryId, isVeg, preparationTime, customizations } = req.body;

  // Added categoryId validation
  if (!name || !price || !categoryId) {
    res.status(400);
    throw new Error("Name, price, and category are required");
  }

  // Prevent duplicate menu item per user
  const existingItem = await MenuItem.findOne({
    name: name.trim(),
    userId: req.user._id
  });

  if (existingItem) {
    res.status(400);
    throw new Error("Menu item already exists");
  }

  // Image upload logic (kept as is)
  let imageUrls = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const url = await uploadToCloudinary(file.buffer, "menu-items");
      imageUrls.push(url);
    }
  }

  // Parse customizations if sent as JSON string (from FormData)
  let parsedCustomizations = [];
  if (customizations) {
    try {
      parsedCustomizations = typeof customizations === "string" ? JSON.parse(customizations) : customizations;
    } catch (e) {
      res.status(400);
      throw new Error("Invalid customizations format");
    }
  }

  const menuItem = await MenuItem.create({
    name: name.trim(),
    description: description || "",
    price,
    images: imageUrls,
    categoryId,
    userId: req.user._id,
    isAvailable: true,
    isVeg: isVeg !== undefined ? isVeg : true,
    preparationTime: preparationTime || 0,
    customizations: parsedCustomizations
  });

  res.status(201).json({
    success: true,
    message: "Menu item created successfully",
    data: menuItem
  });
});


/**
 * @desc    Get All Menu Items
 * @route   GET /api/menuitems
 * @access  Private
 */
const getMenuItems = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find({
    userId: req.user._id
  })
    .populate("categoryId", "name") // Now shows category name in dashboard
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: menuItems.length,
    data: menuItems
  });
});



/**
 * @desc    Get Single Menu Item
 * @route   GET /api/menuitems/:id
 * @access  Private
 */
const getMenuItemById = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid menu item ID");
  }

  const menuItem = await MenuItem.findOne({
    _id: id,
    userId: req.user._id
  }); // Removed .populate("categoryId")

  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found");
  }

  res.status(200).json({
    success: true,
    data: menuItem
  });

});



/**
 * @desc    Update Menu Item (Enhanced Image Handling)
 * @route   PUT /api/menuitems/:id
 * @access  Private
 */
const updateMenuItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  // Added categoryId to update destructuring
  const { name, description, price, isAvailable, categoryId, remainingImages, isVeg, preparationTime, customizations } = req.body;

  const menuItem = await MenuItem.findOne({ _id: id, userId: req.user._id });
  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found");
  }

  // Granular Image Handling (as discussed previously)
  let currentImages = [];
  if (remainingImages) {
    currentImages = Array.isArray(remainingImages) ? remainingImages : [remainingImages];
  }

  const imagesToDelete = menuItem.images.filter(img => !currentImages.includes(img));
  for (const url of imagesToDelete) {
    await deleteFromCloudinary(url);
  }

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const url = await uploadToCloudinary(file.buffer, "menu-items");
      currentImages.push(url);
    }
  }

  // Update fields
  if (name) menuItem.name = name.trim();
  if (description !== undefined) menuItem.description = description;
  if (price !== undefined) menuItem.price = price;
  if (isAvailable !== undefined) menuItem.isAvailable = isAvailable;
  if (categoryId) menuItem.categoryId = categoryId;
  if (isVeg !== undefined) menuItem.isVeg = (isVeg === "true" || isVeg === true);
  if (preparationTime !== undefined) menuItem.preparationTime = preparationTime;

  // Handle customizations update
  if (customizations !== undefined) {
    try {
      const parsed = typeof customizations === "string" ? JSON.parse(customizations) : customizations;
      menuItem.customizations = parsed;
    } catch (e) {
      res.status(400);
      throw new Error("Invalid customizations format");
    }
  }
  
  menuItem.images = currentImages;

  const updatedItem = await menuItem.save();
  res.status(200).json({
    success: true,
    message: "Menu item updated successfully",
    data: updatedItem
  });
});



/**
 * @desc    Delete Menu Item
 * @route   DELETE /api/menuitems/:id
 * @access  Private
 */
const deleteMenuItem = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid menu item ID");
  }

  const menuItem = await MenuItem.findOne({
    _id: id,
    userId: req.user._id
  });

  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found");
  }


  // DELETE images from cloudinary
  if (menuItem.images && menuItem.images.length > 0) {
    for (const imageUrl of menuItem.images) {
      await deleteFromCloudinary(imageUrl);
    }
  }


  await menuItem.deleteOne();

  res.status(200).json({
    success: true,
    message: "Menu item deleted successfully"
  });

});


module.exports = {
  createMenuItem,
  getMenuItems,
  getMenuItemById,
  updateMenuItem,
  deleteMenuItem
};