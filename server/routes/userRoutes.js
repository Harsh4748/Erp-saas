const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const tenantMiddleware = require("../middleware/tenantMiddleware");

const {
  getUsers,
  createUser,
  updateUserRole,
  deleteUser
} = require("../controllers/userController");

router.get("/", protect, tenantMiddleware, getUsers);
router.post("/", protect, tenantMiddleware, createUser);
router.patch("/:id", protect, tenantMiddleware, updateUserRole);
router.delete("/:id", protect, tenantMiddleware, deleteUser);

module.exports = router;