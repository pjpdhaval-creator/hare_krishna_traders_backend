const express = require('express');
const router = express.Router();
const Inquiry = require('../models/Inquiry');
const { protect, admin } = require('../middleware/authMiddleware');

// Public: Submit contact form
router.post('/', async (req, res) => {
  try {
    const { name, phone, message } = req.body;
    const inquiry = await Inquiry.create({ name, phone, message });
    res.status(201).json(inquiry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Admin: Get all inquiries
router.get('/', protect, admin, async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Update inquiry status
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(inquiry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
