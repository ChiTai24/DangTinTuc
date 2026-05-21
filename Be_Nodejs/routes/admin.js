const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { auth, isAdmin } = require("../middleware");

// Tất cả các route admin phải qua auth và isAdmin
router.use(auth);
router.use(isAdmin);

// 1. Quản lý Bài viết
router.get("/pending-posts", adminController.getPendingPosts);
router.get("/all-posts", adminController.getAllPosts); // Route mới
router.post("/posts/:id/approve", adminController.approvePost);
router.post("/posts/:id/reject", adminController.rejectPost);

// 2. Quản lý Người dùng / VIP
router.get("/pending-verifications", adminController.getPendingVerifications);
router.post("/users/:id/approve", adminController.approveUser);
router.post("/users/:id/reject", adminController.rejectUser);

// 3. Hệ thống & Lịch sử
router.get("/history", adminController.getModerationHistory); // Route mới

module.exports = router;
