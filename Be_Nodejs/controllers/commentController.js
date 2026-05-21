const Comment = require("../models/Comment");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Create a comment
// @route   POST /api/comments/:postId
// @access  Private
exports.createComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user.id;
  const { content } = req.body;

  if (!content) {
    res.status(400);
    throw new Error("Content is required");
  }

  const comment = new Comment({
    content,
    post: postId,
    user: userId
  });

  await comment.save();
  
  const populatedComment = await Comment.findById(comment._id).populate("user", "-password");
  res.status(201).json({
    success: true,
    data: populatedComment
  });
});

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
// @access  Public
exports.getCommentsByPost = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate("user", "-password")
    .sort({ createdAt: -1 });
  res.json({
    success: true,
    data: comments
  });
});

// @desc    Update a comment
// @route   PATCH /api/comments/:id
// @access  Private (Owner only)
exports.updateComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    res.status(404);
    throw new Error("Comment not found");
  }

  // Check ownership
  if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error("Bạn không có quyền chỉnh sửa bình luận này");
  }

  comment.content = content || comment.content;
  const updatedComment = await comment.save();
  
  const populatedComment = await Comment.findById(updatedComment._id).populate("user", "-password");
  res.json({
    success: true,
    data: populatedComment
  });
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Owner or Admin)
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error("Comment not found");
  }

  // Check ownership/admin
  if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error("Bạn không có quyền xóa bình luận này");
  }

  await Comment.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Bình luận đã được xóa thành công" });
});
