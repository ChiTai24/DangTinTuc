const Category = require("../models/Category");
const Post = require("../models/Post");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({
    success: true,
    data: categories
  });
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private (Admin)
exports.createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  
  const existing = await Category.findOne({ name });
  if (existing) {
    res.status(400);
    throw new Error("Chuyên mục đã tồn tại");
  }

  const category = new Category({ name });
  await category.save();
  
  res.status(201).json({
    success: true,
    data: category
  });
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private (Admin)
exports.updateCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name },
    { new: true, runValidators: true }
  );

  if (!category) {
    res.status(404);
    throw new Error("Chuyên mục không tồn tại");
  }

  res.json({
    success: true,
    data: category
  });
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
exports.deleteCategory = asyncHandler(async (req, res) => {
  const categoryId = req.params.id;

  // Kiểm tra xem có bài viết nào thuộc chuyên mục này không
  const postCount = await Post.countDocuments({ category: categoryId });

  if (postCount > 0) {
    res.status(400);
    throw new Error(`Không thể xóa! Hiện đang có ${postCount} bài viết trong chuyên mục này. Vui lòng dọn dẹp trước.`);
  }

  const category = await Category.findByIdAndDelete(categoryId);
  if (!category) {
    res.status(404);
    throw new Error("Chuyên mục không tồn tại");
  }
  
  res.json({ success: true, message: "Đã xóa chuyên mục thành công" });
});
