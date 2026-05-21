const Post = require("../models/Post");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get pending posts (Waiting for moderation)
// @route   GET /api/admin/posts/pending
// @access  Private (Admin)
exports.getPendingPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find({ 
    isApproved: false, 
    $or: [
      { isRejected: false },
      { isRejected: { $exists: false } }
    ]
  })
    .populate("user", "username avatar email")
    .populate("category")
    .populate("tags")
    .sort({ createdAt: -1 });
    
  res.json({
    success: true,
    data: posts
  });
});

// @desc    Get all posts for management
// @route   GET /api/admin/posts
// @access  Private (Admin)
exports.getAllPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find()
    .populate("user", "username avatar role")
    .populate("category")
    .sort({ createdAt: -1 });
    
  res.json({
    success: true,
    data: posts
  });
});

// @desc    Get pending VIP verification requests
// @route   GET /api/admin/users/pending
// @access  Private (Admin)
exports.getPendingVerifications = asyncHandler(async (req, res) => {
  const users = await User.find({ verificationStatus: "pending" })
    .select("-password")
    .sort({ updatedAt: -1 });
    
  res.json({
    success: true,
    data: users
  });
});

// @desc    Get moderation history (Processed posts and users)
// @route   GET /api/admin/history
// @access  Private (Admin)
exports.getModerationHistory = asyncHandler(async (req, res) => {
  // Processed posts
  const moderatedPosts = await Post.find({ moderatedAt: { $exists: true } })
    .populate("user", "username avatar")
    .sort({ moderatedAt: -1 })
    .limit(50);

  // Processed users (verified or rejected)
  const moderatedUsers = await User.find({ 
    verificationStatus: { $in: ["verified", "rejected"] } 
  })
    .sort({ updatedAt: -1 })
    .limit(50);

  res.json({
    success: true,
    data: { 
      posts: moderatedPosts, 
      users: moderatedUsers 
    }
  });
});

// @desc    Approve a post
// @route   PUT /api/admin/posts/:id/approve
// @access  Private (Admin)
exports.approvePost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { isApproved: true, isRejected: false, moderatedAt: Date.now() },
    { new: true }
  );
  
  if (!post) {
    res.status(404);
    throw new Error("Không tìm thấy bài viết");
  }

  res.json({
    success: true,
    message: "Bài viết đã được duyệt thành công",
    data: post
  });
});

// @desc    Reject a post
// @route   PUT /api/admin/posts/:id/reject
// @access  Private (Admin)
exports.rejectPost = asyncHandler(async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { isApproved: false, isRejected: true, moderatedAt: Date.now() },
    { new: true }
  );
  
  if (!post) {
    res.status(404);
    throw new Error("Không tìm thấy bài viết");
  }

  res.json({
    success: true,
    message: "Bài viết đã bị từ chối và chuyển vào lịch sử",
    data: post
  });
});

// @desc    Approve user VIP verification
// @route   PUT /api/admin/users/:id/approve
// @access  Private (Admin)
exports.approveUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isVerified: true, verificationStatus: "verified" },
    { new: true }
  );
  
  if (!user) {
    res.status(404);
    throw new Error("Không tìm thấy người dùng");
  }

  res.json({
    success: true,
    message: "Người dùng đã được xác thực thành công",
    data: user
  });
});

// @desc    Reject user VIP verification
// @route   PUT /api/admin/users/:id/reject
// @access  Private (Admin)
exports.rejectUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: "rejected" },
    { new: true }
  );
  
  if (!user) {
    res.status(404);
    throw new Error("Không tìm thấy người dùng");
  }

  res.json({
    success: true,
    message: "Yêu cầu xác thực đã bị từ chối",
    data: user
  });
});
