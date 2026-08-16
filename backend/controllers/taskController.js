/**
 * 📝 taskController.js - Tasks CRUD Operations
 * 
 * Handles reading, creating, updating, and deleting tasks for the logged in user.
 */

const { TaskDB } = require('../data/db');

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks belonging to the current user
 * @access  Private
 */
const getTasks = (req, res) => {
  try {
    const tasks = TaskDB.findByUserId(req.user.userId);
    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving tasks.' });
  }
};

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
const createTask = (req, res) => {
  try {
    const { title, category, priority } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Task title is required.'
      });
    }

    const newTask = TaskDB.create({
      userId: req.user.userId,
      title: title.trim(),
      category: category ? category.trim() : 'General',
      priority: priority || 'medium' // 'low', 'medium', 'high'
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully!',
      task: newTask
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({ success: false, message: 'Server error creating task.' });
  }
};

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update task status or content
 * @access  Private
 */
const updateTask = (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed, category, priority } = req.body;

    const existingTask = TaskDB.findById(id);
    if (!existingTask) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Ensure the task belongs to the requesting user
    if (existingTask.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this task.' });
    }

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (completed !== undefined) updates.completed = Boolean(completed);
    if (category !== undefined) updates.category = category.trim();
    if (priority !== undefined) updates.priority = priority;

    const updatedTask = TaskDB.update(id, req.user.userId, updates);

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully!',
      task: updatedTask
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(500).json({ success: false, message: 'Server error updating task.' });
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
const deleteTask = (req, res) => {
  try {
    const { id } = req.params;

    const existingTask = TaskDB.findById(id);
    if (!existingTask) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    if (existingTask.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task.' });
    }

    TaskDB.delete(id, req.user.userId);

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully!'
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting task.' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
