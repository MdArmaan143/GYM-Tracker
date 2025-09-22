const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ProfileSchema = new mongoose.Schema({
  avatarUrl: String,
  bio: String,
  location: String,
  baselineCompleted: { type: Boolean, default: false },
  startDate: Date,
  startWeightKg: Number,
  heightCm: Number,
  targetNotes: String
}, { _id: false });

const GoalSchema = new mongoose.Schema({
  title: String,
  targetDate: Date,
  completed: { type: Boolean, default: false }
}, { _id: false });

const MeasurementSchema = new mongoose.Schema({
  weight: Number,
  bodyFat: Number,
  chest: Number,
  waist: Number,
  hips: Number,
  biceps: Number,
  thighs: Number,
  date: { type: Date, default: Date.now }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  password: { type: String, required: true, select: false },
  profile: ProfileSchema,
  goals: [GoalSchema],
  measurements: [MeasurementSchema],
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  streakCount: { type: Number, default: 1 },
  highestStreak: { type: Number, default: 1 },
  lastWorkoutDate: { type: Date },
  weeklySchedule: {
    type: [
      {
        day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], required: true },
        workout: { type: String, required: true },
        completed: { type: Boolean, default: false },
        minutes: { type: Number, default: 0 }
      }
    ],
    default: []
  }
}, { timestamps: true });

UserSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', UserSchema);


