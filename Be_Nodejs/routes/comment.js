const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { auth } = require("../middleware");

router.post("/:postId", auth, commentController.createComment);
router.get("/:postId", commentController.getCommentsByPost);
router.patch("/:id", auth, commentController.updateComment);
router.delete("/:id", auth, commentController.deleteComment);

module.exports = router;
