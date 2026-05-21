const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { auth } = require("../middleware");

router.post("/register", userController.register);
router.post("/login", userController.login);
router.post("/refresh-token", userController.refreshToken);

// ƯU TIÊN: Các route tĩnh phải nằm trên các route có tham số :id
router.get("/profile", auth, userController.getProfile);
router.get("/me", auth, userController.getProfile);
router.put("/me", auth, userController.updateMe);
router.post("/request-verification", auth, userController.requestVerification);

router.get("/:id", userController.getUser);
router.get("/:id/posts", userController.getUserPosts);
router.put("/:id", auth, userController.updateUser);
router.delete("/:id", auth, userController.deleteUser);

module.exports = router;
