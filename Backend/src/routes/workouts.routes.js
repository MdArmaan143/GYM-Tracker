const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const Workout = require('../models/Workout');

const router = express.Router();
const User = require('../models/User');

router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const items = await Workout.find({ user: req.user.id }).sort({ date: -1 }).populate('exercises.exercise');
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/',
  body('date').optional().isISO8601(),
  body('exercises').isArray(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const workout = await Workout.create({ ...req.body, user: req.user.id });
      // Update streak
      const user = await User.findById(req.user.id);
      const today = new Date();
      today.setHours(0,0,0,0);
      const last = user.lastWorkoutDate ? new Date(user.lastWorkoutDate) : null;
      if (!last) {
        user.streakCount = 1;
      } else {
        last.setHours(0,0,0,0);
        const diffDays = Math.round((today - last) / (1000*60*60*24));
        if (diffDays === 1) user.streakCount = (user.streakCount || 1) + 1;
        else if (diffDays >= 2) user.streakCount = 1;
      }
      if (!user.highestStreak || user.streakCount > user.highestStreak) user.highestStreak = user.streakCount;
      user.lastWorkoutDate = new Date();
      await user.save();
      res.status(201).json(workout);
    } catch (err) { next(err); }
  });

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Workout.findOne({ _id: req.params.id, user: req.user.id }).populate('exercises.exercise');
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const item = await Workout.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Workout.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;


