const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  parcel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parcel',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'picked-up', 'in-delivery', 'completed', 'failed'],
    default: 'pending'
  },
  currentLocation: {
    lat: Number,
    lng: Number,
    address: String
  },
  acceptedAt: Date,
  completedAt: Date,
  signature: String,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Delivery', deliverySchema);
