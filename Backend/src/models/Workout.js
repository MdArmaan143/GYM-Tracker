const mongoose = require('mongoose');

const SetSchema = new mongoose.Schema({
  reps: Number,
  weight: Number
}, { _id: false });

const WorkoutExerciseSchema = new mongoose.Schema({
  exercise: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
  sets: [SetSchema]
}, { _id: false });

const WorkoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  notes: String,
  exercises: [WorkoutExerciseSchema]
}, { timestamps: true });

module.exports = mongoose.model('Workout', WorkoutSchema);


