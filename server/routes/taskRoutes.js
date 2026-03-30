const express = require("express");
const router = express.Router();
const taskController = require("../controllers/taskController");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, taskController.createTask);
router.get("/", auth, taskController.getTasks);
router.patch("/:id", auth, taskController.updateTask);
router.delete("/:id", auth, taskController.deleteTask);
router.patch("/:id/hide", auth, taskController.toggleHideTask);
router.get("/analytics/stats", auth, taskController.getAnalytics);

module.exports = router;
