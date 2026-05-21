const Post = require("../models/Post");
const Category = require("../models/Category");
const Hashtag = require("../models/Hashtag");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// Helpers for Auto-Upsert
const resolveCategory = async (category) => {
  if (!category) return null;
  
  if (category.match(/^[0-9a-fA-F]{24}$/)) {
    const exists = await Category.findById(category);
    if (exists) return exists._id;
  }
  
  const cat = await Category.findOne({ name: category });
  if (!cat) {
    throw new Error(`Chuyên mục '${category}' không tồn tại trong hệ thống.`);
  }
  return cat._id;
};

const resolveTags = async (tags) => {
  if (!tags || !Array.isArray(tags)) return [];
  const tagIds = [];
  for (const tagName of tags) {
    const normalizedTag = tagName.toLowerCase().trim();
    let tag = await Hashtag.findOne({ name: normalizedTag });
    if (!tag) {
      tag = new Hashtag({ name: normalizedTag });
      await tag.save();
    }
    tagIds.push(tag._id);
    await Hashtag.findByIdAndUpdate(tag._id, { $inc: { count: 1 } });
  }
  return tagIds;
};

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
exports.createPost = asyncHandler(async (req, res) => {
  const { title, content, image, category, tags, expiresAt } = req.body;
  const userId = req.user.id;

  const user = await User.findById(userId);
  const isApproved = user && (user.role === 'admin' || user.isVerified === true);

  const categoryId = await resolveCategory(category);
  const tagIds = await resolveTags(tags);

  const post = new Post({
    title,
    content,
    image,
    category: categoryId,
    user: userId,
    tags: tagIds,
    isApproved: isApproved,
    expiresAt: expiresAt || null
  });

  await post.save();
  
  const populatedPost = await Post.findById(post._id)
    .populate("user", "username avatar role")
    .populate("category")
    .populate("tags");

  res.status(201).json({
    success: true,
    data: populatedPost
  });
});

// @desc    Get all posts (filtered by status and expiry)
// @route   GET /api/posts
// @access  Public
exports.getPosts = asyncHandler(async (req, res) => {
  const now = new Date();
  let query = { 
    isApproved: true,
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: null },
      { expiresAt: { $gt: now } }
    ]
  };

  if (req.user) {
    if (req.user.role === 'admin') {
      query = {};
    } else {
      query = {
        $or: [
          query,
          { user: req.user.id }
        ]
      };
    }
  }

  const posts = await Post.find(query)
    .populate("user", "username avatar role")
    .populate("category")
    .populate("tags")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: posts.length,
    data: posts
  });
});

// @desc    Get post by ID
// @route   GET /api/posts/:id
// @access  Public
exports.getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate("user", "username avatar role")
    .populate("category")
    .populate("tags")
    .populate({
      path: 'comments',
      populate: {
        path: 'user',
        select: 'username avatar'
      }
    });
  
  if (!post) {
    res.status(404);
    throw new Error("Bài viết không tồn tại");
  }

  const isExpired = post.expiresAt && new Date(post.expiresAt) < new Date();
  const isOwner = req.user && post.user && post.user._id.toString() === req.user.id;
  const isAdmin = req.user && req.user.role === 'admin';

  if (isExpired && !isOwner && !isAdmin) {
    res.status(410);
    throw new Error("Bài viết này đã hết hạn hiển thị");
  }

  if (!post.isApproved && !post.isRejected && !isOwner && !isAdmin) {
    res.status(403);
    throw new Error("Bài viết này đang chờ duyệt");
  }
  
  if (post.isRejected && !isAdmin && !isOwner) {
    res.status(403);
    throw new Error("Bài viết này đã bị từ chối");
  }

  res.json({
    success: true,
    data: post
  });
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Owner or Admin)
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Bài viết không tồn tại");
  }

  if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error("Bạn không có quyền chỉnh sửa bài viết này");
  }

  const { title, content, image, category, tags, isApproved, expiresAt } = req.body;

  if (title) post.title = title;
  if (content) post.content = content;
  if (image !== undefined) post.image = image;
  if (category) post.category = await resolveCategory(category);
  if (tags) post.tags = await resolveTags(tags);
  if (expiresAt !== undefined) post.expiresAt = expiresAt;
  
  if (isApproved !== undefined && req.user.role === 'admin') {
    post.isApproved = isApproved;
    if (isApproved) {
      post.isRejected = false;
      post.moderatedAt = Date.now();
    }
  }
  
  post.updatedAt = Date.now();
  await post.save();

  const updatedPost = await Post.findById(post._id)
    .populate("user", "username avatar role")
    .populate("category")
    .populate("tags");

  res.json({
    success: true,
    data: updatedPost
  });
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Owner or Admin)
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Bài viết không tồn tại");
  }

  if (post.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error("Bạn không có quyền xóa bài viết này");
  }

  await Post.findByIdAndDelete(req.params.id);
  res.json({
    success: true,
    message: "Bài viết đã được xóa thành công"
  });
});
