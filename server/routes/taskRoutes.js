import { Router } from "express";
import Task from "../db/models/task.model.js";
import { createTaskValidation, updateTaskValidation } from "../validations/taskValidation.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/tasks", verifyToken, async (req, res) => {
  try {
    const tasks = await Task.findAll({ where: { userId: req.userId } });
    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ message: "No tasks found" });
    }
    res.status(200).json({ message: "List of tasks", tasks });
  } catch (error) {
    res.status(500).json({ message: "Error fetching tasks", error: error.message });
  }
});

router.get("/all-tasks", async (req, res) => {
  try {
    const tasks = await Task.findAll();
    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ message: "No tasks found" });
    }
    res.status(200).json({ message: "List of all tasks", tasks });
  } catch (error) {
    res.status(500).json({ message: "Error fetching tasks", error: error.message });
  }
});

router.get("/tasks/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ where: { id, userId: req.userId } });
    if (!task) {
      return res.status(404).json({ message: `Task ${id} not found` });
    }
    res.json({ message: `Details of task ${id}`, task });
  } catch (error) {
    res.status(500).json({ message: "Error fetching task", error: error.message });
  }
});

router.post("/create-task", verifyToken, async (req, res) => {
  try {
    const { error, value } = createTaskValidation.validate(req.body);
    
    if (error) {
      return res.status(400).json({ 
        message: "Validation error", 
        error: error.details[0].message 
      });
    }

    const { title, description, status, dueDate } = value;
    const newTask = await Task.create({ 
      userId: req.userId,
      title, 
      description, 
      status, 
      dueDate 
    });
    if (!newTask) {
      return res.status(500).json({ message: "Failed to create task" });
    }
    res.status(201).json({ message: "Create a new task", task: newTask });
  } catch (error) {
    res.status(500).json({ message: "Error creating task", error: error.message });
  }
});

router.put("/tasks/:id", verifyToken, async (req, res) => {
  try {
    const { error, value } = updateTaskValidation.validate(req.body);
    
    if (error) {
      return res.status(400).json({ 
        message: "Validation error", 
        error: error.details[0].message 
      });
    }

    const { id } = req.params;
    const { title, description, status, dueDate } = value;
    const task = await Task.findOne({ where: { id, userId: req.userId } });
    if (!task) {
      return res.status(404).json({ message: `Task ${id} not found` });
    }
    const updatedTask = await task.update({ title, description, status, dueDate });
    res.json({ message: `Update task ${id}`, task: updatedTask });
  } catch (error) {
    res.status(500).json({ message: "Error updating task", error: error.message });
  }
});

router.delete("/tasks/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ where: { id, userId: req.userId } });
    if (!task) {
      return res.status(404).json({ message: `Task ${id} not found` });
    }
    await task.destroy();
    res.json({ message: `Delete task ${id}`, task });
  } catch (error) {
    res.status(500).json({ message: "Error deleting task", error: error.message });
  }
});

export default router;
