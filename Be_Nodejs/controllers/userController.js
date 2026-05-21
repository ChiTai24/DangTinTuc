const User = require("../models/User");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Favorite = require("../models/Favorite");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");

const signAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET || "secretkey",
    { expiresIn: "1h" },
  );
};

const signRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || "refreshsecretkey",
    { expiresIn: "7d" },
  );
};

// @desc    Get user profile with stats
// @route   GET /api/profile
// @access  Private
exports.getProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const user = await User.findById(userId).select("-password");
  if (!user) {
    res.status(404);
    throw new Error("Người dùng không tồn tại");
  }

  const posts = await Post.find({ user: userId })
    .populate("category")
    .populate("tags")
    .sort({ createdAt: -1 });

  const postIds = posts.map(p => p._id);

  let totalComments = 0;
  if (postIds.length > 0) {
    totalComments = await Comment.countDocuments({ post: { $in: postIds } });
  }

  let totalFavorites = 0;
  if (postIds.length > 0) {
    totalFavorites = await Favorite.countDocuments({ post: { $in: postIds } });
  }

  res.json({
    success: true,
    data: {
      user,
      posts,
      stats: {
        postCount: posts.length,
        approvedCount: posts.filter(p => p.isApproved).length,
        pendingCount: posts.filter(p => !p.isApproved).length,
        totalComments,
        totalFavorites
      }
    }
  });
});

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
exports.register = asyncHandler(async (req, res) => {
  const { username, password, email } = req.body;
  
  const existingUser = await User.findOne({ $or: [{ username }, { email }] });
  if (existingUser) {
    const field = existingUser.username === username ? "Tên đăng nhập" : "Email";
    res.status(400);
    throw new Error(`${field} đã tồn tại`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashedPassword, email });
  
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  
  user.refreshToken = refreshToken;
  await user.save();

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.refreshToken;

  res.status(201).json({
    success: true,
    token: accessToken,
    refreshToken,
    data: userObj
  });
});

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  
  if (!user) {
    res.status(404);
    throw new Error("Người dùng không tồn tại");
  }
  
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(400);
    throw new Error("Mật khẩu không chính xác");
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  
  user.refreshToken = refreshToken;
  await user.save();

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.refreshToken;

  res.json({
    success: true,
    token: accessToken,
    refreshToken,
    data: userObj
  });
});

// @desc    Refresh access token
// @route   POST /api/users/refresh-token
// @access  Public
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401);
    throw new Error("Yêu cầu token làm mới");
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || "refreshsecretkey");
  } catch (err) {
    res.status(403);
    throw new Error("Token làm mới không hợp lệ hoặc đã hết hạn");
  }

  const user = await User.findById(decoded.id);
  if (!user || user.refreshToken !== refreshToken) {
    res.status(403);
    throw new Error("Token làm mới không khớp hoặc người dùng không tồn tại");
  }

  const newAccessToken = signAccessToken(user);
  res.json({ success: true, token: newAccessToken });
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    res.status(404);
    throw new Error("Người dùng không tồn tại");
  }
  res.json({ success: true, data: user });
});

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private (Owner or Admin)
exports.updateUser = asyncHandler(async (req, res) => {
  if (req.user.id !== req.params.id && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Bạn không có quyền cập nhật người dùng này");
  }

  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  }).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("Người dùng không tồn tại");
  }
  res.json({ success: true, data: user });
});

// @desc    Update current user profile
// @route   PUT /api/users/me
// @access  Private
exports.updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user.id, req.body, {
    new: true,
  }).select("-password");
  res.json({ success: true, data: user });
});

// @desc    Request profile verification
// @route   POST /api/users/request-verification
// @access  Private
exports.requestVerification = asyncHandler(async (req, res) => {
  const { requestText } = req.body;
  const user = await User.findById(req.user.id);
  
  if (user.verificationStatus === "verified") {
    res.status(400);
    throw new Error("Tài khoản của bạn đã được xác thực");
  }

  user.verificationStatus = "pending";
  user.verificationRequest = requestText || "Yêu cầu xác thực tài khoản VIP";
  user.updatedAt = Date.now();
  await user.save();

  res.json({
    success: true,
    message: "Yêu cầu xác thực đã được gửi, vui lòng chờ Admin duyệt",
    data: user
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
exports.deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Người dùng đã được xóa thành công" });
});

// @desc    Get user's posts
// @route   GET /api/users/:id/posts
// @access  Public
exports.getUserPosts = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const posts = await Post.find({ user: userId })
    .populate("user", "username avatar")
    .populate("category")
    .populate("tags")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: posts });
});
