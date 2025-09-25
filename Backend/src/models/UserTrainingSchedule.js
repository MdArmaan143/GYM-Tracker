const mongoose = require('mongoose');

const UserTrainingScheduleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  dayOfWeek: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], required: true, index: true },
  muscleGroup: { type: String, default: '' },
  exercises: { type: [String], default: [] },
}, { timestamps: true });

UserTrainingScheduleSchema.index({ userId: 1, dayOfWeek: 1 }, { unique: true });

module.exports = mongoose.model('UserTrainingSchedule', UserTrainingScheduleSchema);
