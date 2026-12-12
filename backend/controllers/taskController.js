const mongoose = require("mongoose");
const Task = require("../models/Task");

const validStatuses = ["todo", "in-progress", "completed"];
const validPriorities = ["low", "medium", "high"];

function validateTaskInput(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) errors.push("Task title is required");
    else if (body.title.trim().length > 120) errors.push("Title cannot exceed 120 characters");
  }
  if (body.status !== undefined && !validStatuses.includes(body.status)) errors.push("Invalid status");
  if (body.priority !== undefined && !validPriorities.includes(body.priority)) errors.push("Invalid priority");
  if (body.description !== undefined && typeof body.description !== "string") errors.push("Description must be text");
  if (body.dueDate && Number.isNaN(Date.parse(body.dueDate))) errors.push("Invalid due date");
  return errors;
}

exports.createTask = async (req, res, next) => {
  try {
    const errors = validateTaskInput(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors[0] });
    const { title, description = "", status = "todo", priority = "medium", dueDate = null } = req.body;
    const task = await Task.create({ title: title.trim(), description, status, priority, dueDate: dueDate || null, user: req.user._id });
    res.status(201).json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.getTasks = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 100);
    const filter = { user: req.user._id };
    if (req.query.search && req.query.search.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escaped, $options: "i" };
    }
    if (req.query.status && req.query.status !== "all") {
      if (!validStatuses.includes(req.query.status)) return res.status(400).json({ success: false, message: "Invalid status filter" });
      filter.status = req.query.status;
    }
    if (req.query.priority && req.query.priority !== "all") {
      if (!validPriorities.includes(req.query.priority)) return res.status(400).json({ success: false, message: "Invalid priority filter" });
      filter.priority = req.query.priority;
    }
    const [tasks, totalTasks] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Task.countDocuments(filter)
    ]);
    const totalPages = Math.ceil(totalTasks / limit);
    res.json({
      success: true, data: tasks,
      pagination: {
        currentPage: page, totalPages, totalTasks, limit,
        hasNextPage: page < totalPages, hasPrevPage: page > 1
      }
    });
  } catch (error) { next(error); }
};

exports.getTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const errors = validateTaskInput(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: errors[0] });
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    if (updates.title) updates.title = updates.title.trim();
    if (updates.dueDate === "") updates.dueDate = null;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) { next(error); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [total, completed, inProgress, todo] = await Promise.all([
      Task.countDocuments({ user: req.user._id }),
      Task.countDocuments({ user: req.user._id, status: "completed" }),
      Task.countDocuments({ user: req.user._id, status: "in-progress" }),
      Task.countDocuments({ user: req.user._id, status: "todo" })
    ]);
    res.json({ success: true, data: { total, completed, inProgress, pending: todo } });
  } catch (error) { next(error); }
};
