const Category = require("../../models/Category");
const MenuItem = require("../../models/MenuItem");
const asyncHandler = require("../../middlewares/asyncHandler");

/**
 * @desc    Create a new category
 * @route   POST /api/categories
 * @access  Private (Owner/Staff)
 */
exports.createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim().length < 2) {
    res.status(400);
    throw new Error("Category name must be at least 2 characters");
  }

  // Check if this user already has a category with this name
  const existingCategory = await Category.findOne({
    name: name.trim(),
    userId: req.user._id,
  });

  if (existingCategory) {
    res.status(400);
    throw new Error("You already have a category with this name");
  }

  const category = await Category.create({
    name: name.trim(),
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
});

/**
 * @desc    Get all categories for the logged-in owner
 * @route   GET /api/categories
 * @access  Private
 */
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ userId: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

/**
 * @desc    Update a category
 * @route   PUT /api/categories/:id
 * @access  Private (Owner)
 */
exports.updateCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const { id } = req.params;

  if (!name || name.trim().length < 2) {
    res.status(400);
    throw new Error("Category name is required and must be at least 2 characters");
  }

  let category = await Category.findOne({ _id: id, userId: req.user._id });

  if (!category) {
    res.status(404);
    throw new Error("Category not found or unauthorized");
  }

  // Check if the new name conflicts with another existing category of the same user
  const nameConflict = await Category.findOne({
    name: name.trim(),
    userId: req.user._id,
    _id: { $ne: id }
  });

  if (nameConflict) {
    res.status(400);
    throw new Error("Another category already exists with this name");
  }

  category.name = name.trim();
  await category.save();

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
});

/**
 * @desc    Delete a category
 * @route   DELETE /api/categories/:id
 * @access  Private (Owner)
 */
exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ _id: req.params.id, userId: req.user._id });

  if (!category) {
    res.status(404);
    throw new Error("Category not found or unauthorized");
  }

  // SAFETY VALIDATION: Do not delete if menu items are linked to this category
  const itemsCount = await MenuItem.countDocuments({ categoryId: req.params.id });
  if (itemsCount > 0) {
    res.status(400);
    throw new Error(`Cannot delete: This category contains ${itemsCount} menu items. Move or delete them first.`);
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: "Category deleted successfully",
  });
});