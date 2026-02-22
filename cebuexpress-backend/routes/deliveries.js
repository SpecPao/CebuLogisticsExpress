const express = require('express');
const router = express.Router();
const { auth, driverOnly } = require('../middleware/auth');
const Delivery = require('../models/Delivery');
const Parcel = require('../models/Parcel');
const Notification = require('../models/Notification');

// Accept parcel (Driver)
router.post('/accept', auth, driverOnly, async (req, res) => {
  try {
    const { parcelId } = req.body;

    const parcel = await Parcel.findById(parcelId);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    // Update parcel
    parcel.driver = req.user.id;
    parcel.status = 'accepted';
    await parcel.save();

    // Create delivery record
    const delivery = new Delivery({
      parcel: parcelId,
      driver: req.user.id,
      status: 'pending',
      acceptedAt: new Date()
    });

    await delivery.save();

    // Send notification to sender
    const notification = new Notification({
      recipient: parcel.sender,
      type: 'parcel-accepted',
      title: 'Parcel Accepted',
      message: `Your parcel ${parcel.trackingCode} has been accepted by driver`,
      parcel: parcelId
    });

    await notification.save();

    // Emit socket event
    const io = req.app.get('io');
    io.emit('parcel-accepted', { parcelId, driverId: req.user.id });

    res.json({ message: 'Parcel accepted', delivery });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get driver deliveries
router.get('/driver/list', auth, driverOnly, async (req, res) => {
  try {
    const deliveries = await Delivery.find({ driver: req.user.id })
      .populate('parcel')
      .sort({ createdAt: -1 });

    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update delivery status
router.put('/:id/status', auth, driverOnly, async (req, res) => {
  try {
    const { status, currentLocation, notes } = req.body;

    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      { status, currentLocation, notes },
      { new: true }
    ).populate('parcel');

    if (status === 'completed') {
      delivery.completedAt = new Date();
      await delivery.save();

      // Update parcel status
      const parcel = await Parcel.findByIdAndUpdate(
        delivery.parcel._id,
        { status: 'delivered', deliveredAt: new Date() },
        { new: true }
      );

      // Send notification
      const notification = new Notification({
        recipient: parcel.sender,
        type: 'parcel-delivered',
        title: 'Parcel Delivered',
        message: `Your parcel ${parcel.trackingCode} has been delivered`,
        parcel: parcel._id
      });

      await notification.save();

      // Emit socket event
      const io = req.app.get('io');
      io.emit('parcel-delivered', { parcelId: parcel._id });
    }

    res.json(delivery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
