const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const auth = require("../middleware/authMiddleware");
 // Assuming there is an auth middleware

router.post("/", auth, categoryController.createCategory);
router.get("/", auth, categoryController.getAllCategories);
router.delete("/:id", auth, categoryController.deleteCategory);

module.exports = router;
