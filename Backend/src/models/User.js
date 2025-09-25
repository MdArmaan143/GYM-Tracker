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
  isOnboarded: { type: Boolean, default: false },
  profilePicture: { type: String, default: '' },
  onboarding: {
    basicInfo: {
      fullName: String,
      age: Number,
      gender: { type: String, enum: ['Male','Female','Other'] },
      height: Number, // cm
      weight: Number, // kg
      fitnessExperience: { type: String, enum: ['Beginner','Intermediate','Advanced'] }
    },
    goals: {
      primaryGoal: { type: String, enum: ['Weight Loss','Muscle Gain','Endurance','General Fitness'] },
      targetWeight: Number,
      weeklyTarget: String,
      specificGoals: String
    },
    preferences: {
      workoutTime: { type: String, enum: ['Morning','Evening','Anytime'] },
      availableDays: [String],
      equipmentAvailable: [String],
      healthConditions: String
    }
  },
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
  },
  goalsConfig: {
    workoutsPerWeek: { type: Number, default: 7, min: 1, max: 14 },
    caloriesPerWeek: { type: Number, default: 20000, min: 0 },
    proteinPerWeek: { type: Number, default: 600, min: 0 }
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


