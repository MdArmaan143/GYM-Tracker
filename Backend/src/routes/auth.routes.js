const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { authRequired } = require('../middlewares/auth');

const router = express.Router();

router.post('/register',
  body('name').isString().isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { name, email, password } = req.body;
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ message: 'Email already in use' });
      const user = await User.create({ name, email, password, isOnboarded: false });
      const token = signAccessToken({ userId: user.id, isOnboarded: false });
      const refresh = signRefreshToken({ userId: user.id });
      res.status(201).json({ token, refresh, user: { id: user.id, name: user.name, email: user.email, isOnboarded: user.isOnboarded, profilePicture: user.profilePicture || user.profile?.avatarUrl || '' } });
    } catch (err) { next(err); }
  });

router.post('/login',
  body('email').isEmail(),
  body('password').isString(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const match = await user.comparePassword(password);
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });
      const token = signAccessToken({ userId: user.id, isOnboarded: user.isOnboarded });
      const refresh = signRefreshToken({ userId: user.id });
      res.json({ token, refresh, user: { id: user.id, name: user.name, email: user.email, isOnboarded: user.isOnboarded, profilePicture: user.profilePicture || user.profile?.avatarUrl || '' } });
    } catch (err) { next(err); }
  });

router.get('/profile', authRequired, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    res.json({ user: { id: user._id, name: user.name, email: user.email, profile: user.profile, weeklySchedule: user.weeklySchedule, onboarding: user.onboarding, isOnboarded: !!user.isOnboarded, profilePicture: user.profilePicture || user.profile?.avatarUrl || '' } });
  } catch (err) { next(err); }
});

router.put('/profile', authRequired, async (req, res, next) => {
  try {
    const allowed = ['name', 'profile', 'weeklySchedule'];
    const payload = {};
    for (const k of allowed) if (req.body[k] !== undefined) payload[k] = req.body[k];
    const user = await User.findByIdAndUpdate(req.user.id, { $set: payload }, { new: true }).lean();
    res.json({ user });
  } catch (err) { next(err); }
});

// Dashboard summary
router.get('/summary', authRequired, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    const week = user.weeklySchedule || [];
    const workoutsThisWeek = week.filter(w => w.completed).length;
    const caloriesBurned = week.reduce((acc, w) => acc + (w.minutes ? Math.round(w.minutes * 8) : 0), 0); // approx MET*minutes
    res.json({
      streak: user.streakCount || 1,
      highestStreak: user.highestStreak || 1,
      startWeightKg: user.profile?.startWeightKg || null,
      workoutsThisWeek,
      caloriesBurned,
      weeklySchedule: week
    });
  } catch (err) { next(err); }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refresh } = req.body;
    if (!refresh) return res.status(400).json({ message: 'Missing refresh token' });
    const decoded = verifyRefreshToken(refresh);
    const token = signAccessToken({ userId: decoded.userId });
    res.json({ token });
  } catch (err) { next(err); }
});

module.exports = router;


