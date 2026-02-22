const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['parcel-accepted', 'parcel-in-transit', 'parcel-delivered', 'parcel-failed', 'system'],
    required: true
  },
  title: String,
  message: {
    type: String,
    required: true
  },
  parcel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parcel'
  },
  read: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Notification', notificationSchema);
