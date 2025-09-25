const mongoose = require('mongoose');

const WorkoutLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutTemplate' },
  workoutType: { type: String, default: '' },
  durationMin: { type: Number, default: 0 },
  caloriesBurned: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

module.exports = mongoose.model('WorkoutLog', WorkoutLogSchema);


