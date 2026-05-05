const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Setup Route (Predefined Admin)
router.get('/setup', async (req, res) => {
  try {
    const adminEmail = 'admin@harekrishnatraders.com';
    const userExists = await User.findOne({ email: adminEmail });

    if (userExists) {
      userExists.role = 'admin';
      await userExists.save();
      return res.send('Admin already exists and role updated');
    }

    await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: 'admin123',
      role: 'admin'
    });

    res.send('Admin account created: admin@harekrishnatraders.com / admin123');
  } catch (error) {
    res.status(500).send(error.message);
  }
});

module.exports = router;
