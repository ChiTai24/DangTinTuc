const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { auth } = require("../middleware");

router.get("/", categoryController.getCategories);
router.post("/", auth, categoryController.createCategory);
router.put("/:id", auth, categoryController.updateCategory);
router.delete("/:id", auth, categoryController.deleteCategory);

module.exports = router;
