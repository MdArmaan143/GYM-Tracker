const mongoose = require('mongoose');

const UserWeightSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  weight: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

module.exports = mongoose.model('UserWeight', UserWeightSchema);


