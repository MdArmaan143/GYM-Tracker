const mongoose = require('mongoose');

const UserActivityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  activityType: { type: String, enum: ['workout', 'meal'], required: true },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

module.exports = mongoose.model('UserActivityLog', UserActivityLogSchema);


