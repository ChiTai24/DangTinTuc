const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  image: { type: String },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hashtag' }],
  isApproved: { type: Boolean, default: false },
  isRejected: { type: Boolean, default: false }, // Đánh dấu bài bị từ chối
  expiresAt: { type: Date }, // Ngày hết hạn bài viết
  moderatedAt: { type: Date }, // Ngày admin thực hiện duyệt/từ chối
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true }, id: true });

// Virtual populate cho comments
postSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'post'
});

module.exports = mongoose.model("Post", postSchema);
