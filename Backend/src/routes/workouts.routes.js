const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const Workout = require('../models/Workout');

const router = express.Router();
const User = require('../models/User');
const WorkoutTemplate = require('../models/WorkoutTemplate');
const WorkoutLog = require('../models/WorkoutLog');

router.use(authRequired);

// Workout Templates CRUD
router.get('/templates', async (req, res, next) => {
  try {
    const items = await WorkoutTemplate.find({ userId: req.user.id }).sort({ updatedAt: -1 }).lean();
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/templates', async (req, res, next) => {
  try {
    const { name, day, muscleGroup, exercises, estimatedDurationMin } = req.body;
    if (!name) return res.status(400).json({ message: 'name required' });
    const item = await WorkoutTemplate.create({ userId: req.user.id, name, day: day || '', muscleGroup: muscleGroup || '', exercises: Array.isArray(exercises) ? exercises : [], estimatedDurationMin: Number(estimatedDurationMin) || 0 });
    res.status(201).json(item);
  } catch (err) { next(err); }
});

router.put('/templates/:id', async (req, res, next) => {
  try {
    const { name, day, muscleGroup, exercises, estimatedDurationMin } = req.body;
    const item = await WorkoutTemplate.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { name, day, muscleGroup, exercises, estimatedDurationMin } },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/templates/:id', async (req, res, next) => {
  try {
    const item = await WorkoutTemplate.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});

// Finish workout: create log and update template lastCompletedAt
router.post('/finish', async (req, res, next) => {
  try {
    const { templateId, startedAt, finishedAt, caloriesBurned, notes } = req.body;
    const start = startedAt ? new Date(startedAt) : new Date();
    const end = finishedAt ? new Date(finishedAt) : new Date();
    const durationMin = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
    let template = null;
    if (templateId) {
      template = await WorkoutTemplate.findOne({ _id: templateId, userId: req.user.id });
    }
    const log = await WorkoutLog.create({
      userId: req.user.id,
      templateId: template?._id,
      workoutType: template?.name || '',
      durationMin,
      caloriesBurned: Number(caloriesBurned) || 0,
      notes: notes || '',
      timestamp: end,
    });
    if (template) {
      template.lastCompletedAt = end;
      template.lastDurationMin = durationMin;
      await template.save();
    }
    // update streak meta on user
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
    res.status(201).json({ log });
  } catch (err) { next(err); }
});

// Recent workout logs with notes (for PR/notes feed)
router.get('/logs', async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(20, parseInt(req.query.limit, 10) || 10));
    const items = await WorkoutLog.find({ userId: req.user.id, notes: { $ne: '' } })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    res.json(items);
  } catch (err) { next(err); }
});

// Update a workout log note/calories/duration (restricted to owner)
router.put('/logs/:id', async (req, res, next) => {
  try {
    const { notes, caloriesBurned, durationMin } = req.body;
    const update = {};
    if (typeof notes === 'string') update.notes = notes;
    if (typeof caloriesBurned !== 'undefined') update.caloriesBurned = Number(caloriesBurned) || 0;
    if (typeof durationMin !== 'undefined') update.durationMin = Math.max(0, Number(durationMin) || 0);
    const item = await WorkoutLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: update },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

// Delete a workout log (restricted to owner)
router.delete('/logs/:id', async (req, res, next) => {
  try {
    const item = await WorkoutLog.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});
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


