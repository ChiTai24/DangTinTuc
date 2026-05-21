const Category = require("../models/Category");
const Hashtag = require("../models/Hashtag");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get suggestions (categories and hashtags)
// @route   GET /api/suggestions
// @access  Public
exports.getSuggestions = asyncHandler(async (req, res) => {
  // 1. Get all categories
  const categories = await Category.find().select("name").sort({ name: 1 });

  // 2. Get top 10 popular hashtags (sorted by count desc)
  const hashtags = await Hashtag.find()
    .sort({ count: -1 })
    .limit(10)
    .select("name count");

  res.json({
    success: true,
    data: {
      categories: categories.map(c => c.name),
      hashtags: hashtags.map(h => h.name)
    }
  });
});
