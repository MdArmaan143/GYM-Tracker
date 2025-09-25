const express = require('express');
const { authRequired } = require('../middlewares/auth');
const mongoose = require('mongoose');
const { upload } = require('../middlewares/upload');
const User = require('../models/User');
const WorkoutLog = require('../models/WorkoutLog');
const UserWeight = require('../models/UserWeight');
const UserActivityLog = require('../models/UserActivityLog');
const MealLog = require('../models/MealLog');
const UserTrainingSchedule = require('../models/UserTrainingSchedule');

const router = express.Router();

router.use(authRequired);

// Persist profile picture URL (Cloudinary path comes from multer-storage-cloudinary)
router.put('/profile-picture', upload.single('picture'), async (req, res, next) => {
  try {
    if (!req.file?.path) return res.status(400).json({ message: 'No file provided' });
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { profilePicture: req.file.path, 'profile.avatarUrl': req.file.path } },
      { new: true }
    ).lean();
    return res.json({ profilePicture: user.profilePicture, user: { id: user._id, name: user.name, email: user.email, isOnboarded: user.isOnboarded, profilePicture: user.profilePicture } });
  } catch (err) { next(err); }
});

module.exports = router;

// Summary: calories this week
router.get('/summary/calories', async (req, res, next) => {
  try {
    const now = new Date();
    const day = now.getDay(); // 0=Sun
    const diffToMonday = (day === 0 ? 6 : day - 1);
    const start = new Date(now);
    start.setHours(0,0,0,0);
    start.setDate(now.getDate() - diffToMonday);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const logs = await WorkoutLog.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id), timestamp: { $gte: start, $lt: end } } },
      { $group: { _id: null, total: { $sum: '$caloriesBurned' } } }
    ]);
    res.json({ totalCalories: logs[0]?.total || 0, range: { start, end } });
  } catch (err) { next(err); }
});

// Summary: workouts count this week
router.get('/summary/workouts', async (req, res, next) => {
  try {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? 6 : day - 1);
    const start = new Date(now);
    start.setHours(0,0,0,0);
    start.setDate(now.getDate() - diffToMonday);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const count = await WorkoutLog.countDocuments({ userId: req.user.id, timestamp: { $gte: start, $lt: end } });
    res.json({ workoutsThisWeek: count, range: { start, end } });
  } catch (err) { next(err); }
});

// Latest weight
router.get('/weight/latest', async (req, res, next) => {
  try {
    const latest = await UserWeight.findOne({ userId: req.user.id }).sort({ timestamp: -1 }).lean();
    res.json({ weight: latest?.weight || null, timestamp: latest?.timestamp || null });
  } catch (err) { next(err); }
});

// Personal record (longest) streak
router.get('/streak/personal-record', async (req, res, next) => {
  try {
    const logs = await UserActivityLog.find({ userId: req.user.id }).select('timestamp').sort({ timestamp: -1 }).lean();
    const days = new Set(logs.map(l => new Date(l.timestamp).toISOString().slice(0,10)));
    // Traverse unique days in reverse chronological order and find longest consecutive chain
    const uniqueDates = Array.from(days).sort((a,b) => (a > b ? -1 : 1));
    let best = 0;
    let current = 0;
    let prev = null;
    for (const d of uniqueDates) {
      if (!prev) { current = 1; prev = d; best = Math.max(best, current); continue; }
      const prevDate = new Date(prev);
      const dDate = new Date(d);
      const diff = Math.round((prevDate.getTime() - dDate.getTime()) / (1000*60*60*24));
      if (diff === 1) {
        current += 1;
      } else {
        current = 1;
      }
      best = Math.max(best, current);
      prev = d;
    }
    res.json({ personalRecord: Math.max(1, best || 0) });
  } catch (err) { next(err); }
});

// Recent activity (workout, meal, weight)
router.get('/activity/recent', async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 5));
    const [workouts, meals, weights] = await Promise.all([
      WorkoutLog.find({ userId: req.user.id }).sort({ timestamp: -1 }).limit(limit).lean(),
      MealLog.find({ userId: req.user.id }).sort({ timestamp: -1 }).limit(limit).lean(),
      UserWeight.find({ userId: req.user.id }).sort({ timestamp: -1 }).limit(limit).lean()
    ]);

    const mapped = [
      ...workouts.map(w => ({
        _id: w._id,
        type: 'workout',
        title: w.workoutType,
        caloriesBurned: w.caloriesBurned || 0,
        timestamp: w.timestamp
      })),
      ...meals.map(m => ({
        _id: m._id,
        type: 'meal',
        title: 'Meal Logged',
        calories: m.calories || 0,
        protein: m.protein || 0,
        carbs: m.carbs || 0,
        fat: m.fat || 0,
        timestamp: m.timestamp
      })),
      ...weights.map(wt => ({
        _id: wt._id,
        type: 'weight',
        title: 'Weight Update',
        weight: wt.weight,
        timestamp: wt.timestamp
      }))
    ];

    mapped.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({ items: mapped.slice(0, limit) });
  } catch (err) { next(err); }
});

function getCurrentWeekRange() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const diffToMonday = (day === 0 ? 6 : day - 1);
  const start = new Date(now);
  start.setHours(0,0,0,0);
  start.setDate(now.getDate() - diffToMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return { start, end };
}

// Workouts goal: GET current progress and target, PUT to update target
router.get('/goals/workouts', async (req, res, next) => {
  try {
    const { start, end } = getCurrentWeekRange();
    const target = (await User.findById(req.user.id).select('goalsConfig.workoutsPerWeek').lean())?.goalsConfig?.workoutsPerWeek || 7;
    const count = await WorkoutLog.countDocuments({ userId: req.user.id, timestamp: { $gte: start, $lt: end } });
    res.json({ value: count, target, range: { start, end } });
  } catch (err) { next(err); }
});

router.put('/goals/workouts', async (req, res, next) => {
  try {
    const { target } = req.body;
    if (typeof target !== 'number' || target < 1 || target > 14) return res.status(400).json({ message: 'Invalid target' });
    await User.findByIdAndUpdate(req.user.id, { $set: { 'goalsConfig.workoutsPerWeek': Math.round(target) } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Calories burned goal: GET/PUT
router.get('/goals/calories', async (req, res, next) => {
  try {
    const { start, end } = getCurrentWeekRange();
    const target = (await User.findById(req.user.id).select('goalsConfig.caloriesPerWeek').lean())?.goalsConfig?.caloriesPerWeek || 20000;
    const logs = await WorkoutLog.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id), timestamp: { $gte: start, $lt: end } } },
      { $group: { _id: null, total: { $sum: '$caloriesBurned' } } }
    ]);
    const total = logs[0]?.total || 0;
    res.json({ value: total, target, range: { start, end } });
  } catch (err) { next(err); }
});

router.put('/goals/calories', async (req, res, next) => {
  try {
    const { target } = req.body;
    if (typeof target !== 'number' || target < 0) return res.status(400).json({ message: 'Invalid target' });
    await User.findByIdAndUpdate(req.user.id, { $set: { 'goalsConfig.caloriesPerWeek': Math.round(target) } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Calories intake goal: GET/PUT
router.get('/goals/calories-intake', async (req, res, next) => {
  try {
    const { start, end } = getCurrentWeekRange();
    const target = (await User.findById(req.user.id).select('goalsConfig.caloriesIntakePerWeek').lean())?.goalsConfig?.caloriesIntakePerWeek || 14000;
    const logs = await MealLog.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id), timestamp: { $gte: start, $lt: end } } },
      { $group: { _id: null, total: { $sum: '$calories' } } }
    ]);
    const total = logs[0]?.total || 0;
    res.json({ value: total, target, range: { start, end } });
  } catch (err) { next(err); }
});

router.put('/goals/calories-intake', async (req, res, next) => {
  try {
    const { target } = req.body;
    if (typeof target !== 'number' || target < 0) return res.status(400).json({ message: 'Invalid target' });
    await User.findByIdAndUpdate(req.user.id, { $set: { 'goalsConfig.caloriesIntakePerWeek': Math.round(target) } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Protein goal: GET/PUT
router.get('/goals/protein', async (req, res, next) => {
  try {
    const { start, end } = getCurrentWeekRange();
    const target = (await User.findById(req.user.id).select('goalsConfig.proteinPerWeek').lean())?.goalsConfig?.proteinPerWeek || 600;
    const logs = await MealLog.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id), timestamp: { $gte: start, $lt: end } } },
      { $group: { _id: null, total: { $sum: '$protein' } } }
    ]);
    const total = logs[0]?.total || 0;
    res.json({ value: total, target, range: { start, end } });
  } catch (err) { next(err); }
});

router.put('/goals/protein', async (req, res, next) => {
  try {
    const { target } = req.body;
    if (typeof target !== 'number' || target < 0) return res.status(400).json({ message: 'Invalid target' });
    await User.findByIdAndUpdate(req.user.id, { $set: { 'goalsConfig.proteinPerWeek': Math.round(target) } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Weekly training schedule - GET current plan with completion flags
router.get('/schedule/week', async (req, res, next) => {
  try {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const entries = await UserTrainingSchedule.find({ userId: req.user.id, dayOfWeek: { $in: days } }).lean();
    // Build date range for each day this week
    const now = new Date();
    const dayIdx = now.getDay(); // 0=Sun .. 6=Sat
    const monday = new Date(now);
    monday.setHours(0,0,0,0);
    monday.setDate(now.getDate() - (dayIdx === 0 ? 6 : dayIdx - 1));
    const ranges = days.map((_, i) => {
      const start = new Date(monday);
      start.setDate(monday.getDate() + i);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);
      return { start, end };
    });
    const items = await Promise.all(days.map(async (d, i) => {
      const e = entries.find(x => x.dayOfWeek === d);
      const { start, end } = ranges[i];
      const completed = await WorkoutLog.exists({ userId: req.user.id, timestamp: { $gte: start, $lt: end } });
      return {
        dayOfWeek: d,
        muscleGroup: e?.muscleGroup || '',
        exercises: e?.exercises || [],
        completed: !!completed
      };
    }));
    res.json({ items });
  } catch (err) { next(err); }
});

// Weekly training schedule - PUT to create/update weekly plan
router.put('/schedule/week', async (req, res, next) => {
  try {
    const { plan } = req.body; // [{ dayOfWeek, muscleGroup, exercises }]
    if (!Array.isArray(plan)) return res.status(400).json({ message: 'Invalid plan' });
    const days = new Set(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
    for (const p of plan) {
      if (!days.has(p.dayOfWeek)) return res.status(400).json({ message: `Invalid day: ${p.dayOfWeek}` });
      const muscleGroup = String(p.muscleGroup || '').trim();
      const exercises = Array.isArray(p.exercises) ? p.exercises.map((s) => String(s).trim()).filter(Boolean) : [];
      await UserTrainingSchedule.findOneAndUpdate(
        { userId: req.user.id, dayOfWeek: p.dayOfWeek },
        { $set: { muscleGroup, exercises } },
        { upsert: true, new: true }
      );
    }
    res.json({ ok: true });
  } catch (err) { next(err); }
});


