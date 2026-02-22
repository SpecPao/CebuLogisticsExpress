const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema({
  trackingCode: {
    type: String,
    unique: true,
    required: true,
    uppercase: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverName: {
    type: String,
    required: true
  },
  receiverPhone: {
    type: String,
    required: true
  },
  receiverAddress: {
    type: String,
    required: true
  },
  receiverEmail: String,
  weight: {
    type: Number,
    required: true
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  },
  content: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cost: Number,
  pickupLocation: {
    address: String,
    lat: Number,
    lng: Number
  },
  deliveryLocation: {
    address: String,
    lat: Number,
    lng: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  deliveredAt: Date
});

module.exports = mongoose.model('Parcel', parcelSchema);
