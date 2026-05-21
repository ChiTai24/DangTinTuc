const Favorite = require("../models/Favorite");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Toggle favorite for a post
// @route   POST /api/favorites/:postId
// @access  Private
exports.toggleFavorite = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user.id;
  
  if (!postId) {
    res.status(400);
    throw new Error("Cần cung cấp postId");
  }
  
  const existing = await Favorite.findOne({ user: userId, post: postId });
  
  if (existing) {
    await Favorite.findByIdAndDelete(existing._id);
    return res.json({ 
      success: true, 
      message: "Đã xóa khỏi danh sách yêu thích", 
      action: "removed",
      isFavorite: false 
    });
  } else {
    const favorite = new Favorite({ user: userId, post: postId });
    await favorite.save();
    return res.status(201).json({ 
      success: true, 
      message: "Đã thêm vào danh sách yêu thích", 
      action: "added", 
      isFavorite: true,
      favorite 
    });
  }
});

// @desc    Get favorites for current user
// @route   GET /api/favorites
// @access  Private
exports.getFavorites = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const favorites = await Favorite.find({ user: userId }).populate({
    path: "post",
    populate: [
      { path: "user", select: "username avatar" },
      { path: "category" },
      { path: "tags" }
    ]
  }).sort({ createdAt: -1 });
  
  res.json({
    success: true,
    data: favorites
  });
});

// @desc    Get favorites for a specific user ID
// @route   GET /api/favorites/user/:userId
// @access  Public
exports.getFavoritesByUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  if (!userId || userId === "undefined" || userId.length !== 24) {
    return res.json({ success: true, data: [] });
  }

  const favorites = await Favorite.find({ user: userId }).populate({
    path: "post",
    populate: [
      { path: "user", select: "username avatar" },
      { path: "category" },
      { path: "tags" }
    ]
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: favorites
  });
});

// @desc    Remove a favorite by ID
// @route   DELETE /api/favorites/:id
// @access  Private (Owner)
exports.removeFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findById(req.params.id);
  if (!favorite) {
    res.status(404);
    throw new Error("Không tìm thấy mục yêu thích");
  }

  if (favorite.user.toString() !== req.user.id) {
    res.status(403);
    throw new Error("Bạn không có quyền thực hiện hành động này");
  }

  await Favorite.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Mục yêu thích đã được xóa" });
});
