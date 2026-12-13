const express = require('express');
const User = require('../models/User');
const Note = require('../models/Note');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, authorizeRoles('admin'));

router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
});

router.get('/notes', async (req, res) => {
  try {
    const notes = await Note.find().populate('owner', 'username email');
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch notes' });
  }
});

module.exports = router;
