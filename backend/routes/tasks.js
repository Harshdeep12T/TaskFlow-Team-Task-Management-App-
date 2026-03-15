const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const Board = require('../models/Board');

// GET tasks for a board
router.get('/board/:boardId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ board: req.params.boardId }).populate('assignedTo', 'name').sort({ order: 1, createdAt: 1 });
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create task
router.post('/', auth, async (req, res) => {
  try {
    const { board, title, description, priority, assignedTo, dueDate } = req.body;
    const count = await Task.countDocuments({ board });
    const task = new Task({ board, title, description, priority, assignedTo: assignedTo || null, dueDate: dueDate || null, order: count, createdBy: req.user.id });
    await task.save();
    await task.populate('assignedTo', 'name');
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT update task (status, title, etc.)
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('assignedTo', 'name');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const board = await Board.findById(task.board);
    const isOwner = board?.owner.toString() === req.user.id;
    const isCreator = task.createdBy?.toString() === req.user.id;
    if (!isOwner && !isCreator) return res.status(403).json({ message: 'Not authorized' });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT reorder tasks
router.put('/reorder/batch', auth, async (req, res) => {
  try {
    const { tasks } = req.body; // [{id, status, order}]
    await Promise.all(tasks.map(t => Task.findByIdAndUpdate(t.id, { status: t.status, order: t.order })));
    res.json({ message: 'Reordered' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
