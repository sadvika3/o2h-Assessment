const Task = require("./Task");

// In-memory storage (for when MongoDB is not available)
let tasksMemory = [];
let idCounter = 1;

// GET all tasks
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    // Return in-memory tasks if database fails
    res.json(tasksMemory);
  }
};

// CREATE task
exports.createTask = async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.json(task);
  } catch (err) {
    // Use in-memory storage
    const newTask = {
      _id: String(idCounter++),
      ...req.body,
      created_at: new Date()
    };
    tasksMemory.push(newTask);
    res.json(newTask);
  }
};

// UPDATE task
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(task);
  } catch (err) {
    // Update in-memory task
    const idx = tasksMemory.findIndex(t => t._id === req.params.id);
    if (idx !== -1) {
      tasksMemory[idx] = { ...tasksMemory[idx], ...req.body };
      res.json(tasksMemory[idx]);
    } else {
      res.status(404).json({ message: "Task not found" });
    }
  }
};

// DELETE task
exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    // Delete from in-memory storage
    tasksMemory = tasksMemory.filter(t => t._id !== req.params.id);
    res.json({ message: "Deleted" });
  }
};