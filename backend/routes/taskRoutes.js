const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const {
  createTask, getTasks, getTask, updateTask, deleteTask, getStats
} = require("../controllers/taskController");

router.use(protect);
router.get("/stats", getStats);
router.route("/").post(createTask).get(getTasks);
router.route("/:id").get(getTask).put(updateTask).delete(deleteTask);
module.exports = router;
