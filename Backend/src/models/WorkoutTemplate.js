const mongoose = require('mongoose');

const WorkoutTemplateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  name: { type: String, required: true },
  day: { type: String, default: '' },
  muscleGroup: { type: String, default: '' },
  exercises: { type: [String], default: [] },
  estimatedDurationMin: { type: Number, default: 0 },
  lastCompletedAt: { type: Date, default: null },
  lastDurationMin: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('WorkoutTemplate', WorkoutTemplateSchema);


