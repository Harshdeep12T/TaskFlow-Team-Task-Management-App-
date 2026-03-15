const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Board = require('../models/Board');
const Task = require('../models/Task');

// GET all boards for user
router.get('/', auth, async (req, res) => {
  try {
    const boards = await Board.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] }).populate('owner', 'name').sort({ createdAt: -1 });
    res.json(boards);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create board
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const board = new Board({ name, description, color, owner: req.user.id, members: [req.user.id] });
    await board.save();
    res.status(201).json(board);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET board by id
router.get('/:id', auth, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id).populate('members', 'name email');
    if (!board) return res.status(404).json({ message: 'Board not found' });
    res.json(board);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE board (owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Not found' });
    if (board.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Only the owner can delete this board' });
    await Task.deleteMany({ board: req.params.id });
    await board.deleteOne();
    res.json({ message: 'Board deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
