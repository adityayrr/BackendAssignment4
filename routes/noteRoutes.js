const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const authMiddleware = require('../middleware/authMiddleware');
const appEmitter = require('../events/appEmitter');

const router = express.Router();

router.use(authMiddleware);

async function getAuthorizedNote(req, res, allowAdmin) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404).json({ message: 'Note not found' });
    return null;
  }

  const note = await Note.findById(req.params.id);
  if (!note) {
    res.status(404).json({ message: 'Note not found' });
    return null;
  }

  const isOwner = note.owner.toString() === req.user.id;
  const isAdmin = allowAdmin && req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403).json({ message: 'Access denied' });
    return null;
  }

  return note;
}

router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body || {};
    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof content !== 'string' ||
      !content.trim()
    ) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title: title.trim(),
      content,
      owner: req.user.id
    });

    appEmitter.emit('note:created', {
      ownerId: req.user.id,
      title: note.title
    });

    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create note' });
  }
});

router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch notes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const note = await getAuthorizedNote(req, res, true);
    if (!note) {
      return;
    }
    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch note' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const note = await getAuthorizedNote(req, res, false);
    if (!note) {
      return;
    }

    const { title, content } = req.body || {};
    if (title === undefined && content === undefined) {
      return res.status(400).json({ message: 'Title or content is required to update' });
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      note.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ message: 'Content cannot be empty' });
      }
      note.content = content;
    }

    await note.save();

    appEmitter.emit('note:updated', {
      ownerId: req.user.id,
      title: note.title
    });

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update note' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const note = await getAuthorizedNote(req, res, true);
    if (!note) {
      return;
    }

    await note.deleteOne();

    appEmitter.emit('note:deleted', {
      ownerId: req.user.id,
      noteId: note._id
    });

    return res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete note' });
  }
});

module.exports = router;
