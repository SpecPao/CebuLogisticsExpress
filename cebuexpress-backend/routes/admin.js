const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Parcel = require('../models/Parcel');
const Delivery = require('../models/Delivery');

// Get all users
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all drivers
router.get('/drivers', auth, adminOnly, async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver' }).select('-password');
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user status
router.put('/users/:id/status', auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard statistics
router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    const totalParcels = await Parcel.countDocuments();
    const totalDelivered = await Parcel.countDocuments({ status: 'delivered' });
    const totalPending = await Parcel.countDocuments({ status: 'pending' });
    const totalUsers = await User.countDocuments();
    const totalDrivers = await User.countDocuments({ role: 'driver' });
    const totalSenders = await User.countDocuments({ role: 'sender' });

    const stats = {
      totalParcels,
      totalDelivered,
      totalPending,
      totalUsers,
      totalDrivers,
      totalSenders,
      deliveryRate: totalParcels > 0 ? ((totalDelivered / totalParcels) * 100).toFixed(2) : 0
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
