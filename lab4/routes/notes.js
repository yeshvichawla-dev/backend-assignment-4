const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

const router = express.Router();
router.use(verifyToken); // every notes route is protected

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/notes
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'title and content are required' });

    const note = await Note.create({ title, content, owner: req.user.id });
    appEvents.emit('note:created', note);
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/notes  -> only my notes
router.get('/', async (req, res) => {
  const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
  res.status(200).json(notes);
});

// GET /api/notes/admin/all  -> RBAC: admin only
router.get('/admin/all', authorizeRoles('admin'), async (req, res) => {
  const notes = await Note.find().sort({ createdAt: 1 });
  res.status(200).json(notes);
});

// GET /api/notes/:id
router.get('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid note id' });
  const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
  if (!note) return res.status(404).json({ message: 'Note not found' });
  res.status(200).json(note);
});

// PUT /api/notes/:id
router.put('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid note id' });
  const { title, content } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    { ...(title && { title }), ...(content && { content }) },
    { new: true }
  );
  if (!note) return res.status(404).json({ message: 'Note not found' });
  res.status(200).json(note);
});

// DELETE /api/notes/:id  (owner or admin)
router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid note id' });
  const filter = req.user.role === 'admin'
    ? { _id: req.params.id }
    : { _id: req.params.id, owner: req.user.id };
  const note = await Note.findOneAndDelete(filter);
  if (!note) return res.status(404).json({ message: 'Note not found' });
  appEvents.emit('note:deleted', note._id);
  res.status(200).json({ message: 'Note deleted' });
});

module.exports = router;
