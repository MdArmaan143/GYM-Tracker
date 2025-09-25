const express = require('express');
const { authRequired } = require('../middlewares/auth');
const User = require('../models/User');
const UserActivityLog = require('../models/UserActivityLog');

const router = express.Router();

router.use(authRequired);

// Log a user activity
router.post('/', async (req, res, next) => {
  try {
    const { activityType, timestamp } = req.body;
    if (!['workout','meal'].includes(activityType)) return res.status(400).json({ message: 'Invalid activityType' });
    const log = await UserActivityLog.create({ userId: req.user.id, activityType, timestamp: timestamp ? new Date(timestamp) : new Date() });
    // Optionally update lastWorkoutDate for workouts
    if (activityType === 'workout') {
      await User.findByIdAndUpdate(req.user.id, { $set: { lastWorkoutDate: new Date() } });
    }
    res.status(201).json({ log });
  } catch (err) { next(err); }
});

// Get current streak
router.get('/streak', async (req, res, next) => {
  try {
    // Get all activity dates for the last 60 days
    const since = new Date();
    since.setDate(since.getDate() - 60);
    const logs = await UserActivityLog.find({ userId: req.user.id, timestamp: { $gte: since } }).select('timestamp').sort({ timestamp: -1 }).lean();
    // Build a set of YYYY-MM-DD strings
    const days = new Set(logs.map(l => new Date(l.timestamp).toISOString().slice(0,10)));
    // Count consecutive days from today backwards
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 400; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0,10);
      if (days.has(key)) streak += 1; else break;
    }
    // Cache streak and update highest if needed
    const user = await User.findById(req.user.id).lean();
    const highest = Math.max(user?.highestStreak || 1, streak || 0);
    await User.findByIdAndUpdate(req.user.id, { $set: { streakCount: Math.max(1, streak || 0), highestStreak: highest } }).catch(() => {});
    res.json({ streak });
  } catch (err) { next(err); }
});

module.exports = router;


