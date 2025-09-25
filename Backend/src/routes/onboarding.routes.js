const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authRequired } = require('../middlewares/auth');

const router = express.Router();

// Get onboarding status
router.get('/status', authRequired, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    res.json({ isOnboarded: !!user?.isOnboarded });
  } catch (err) { next(err); }
});

// Complete onboarding: save data and mark as onboarded
router.post('/complete',
  authRequired,
  body('basicInfo.fullName').isString().isLength({ min: 2 }),
  body('basicInfo.age').isInt({ min: 10, max: 100 }),
  body('basicInfo.gender').isIn(['Male','Female','Other']),
  body('basicInfo.height').isFloat({ min: 100, max: 250 }),
  body('basicInfo.weight').isFloat({ min: 30, max: 400 }),
  body('basicInfo.fitnessExperience').isIn(['Beginner','Intermediate','Advanced']),
  body('goals.primaryGoal').isIn(['Weight Loss','Muscle Gain','Endurance','General Fitness']),
  body('goals.targetWeight').optional().isFloat({ min: 30, max: 400 }),
  body('goals.weeklyTarget').isString(),
  body('goals.specificGoals').optional().isString(),
  body('preferences.workoutTime').isIn(['Morning','Evening','Anytime']),
  body('preferences.availableDays').isArray({ min: 1 }),
  body('preferences.equipmentAvailable').isArray(),
  body('preferences.healthConditions').optional().isString(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { basicInfo, goals, preferences } = req.body;

      // Derive initial profile and weekly schedule from onboarding
      const startWeightKg = basicInfo.weight;
      const heightCm = basicInfo.height;
      const weeklyTarget = goals.weeklyTarget || '3-5 days';

      // Simple schedule generator based on available days
      const weeklySchedule = (preferences.availableDays || []).map((day) => ({
        day,
        workout: goals.primaryGoal === 'Endurance' ? 'Cardio & Endurance' : goals.primaryGoal === 'Muscle Gain' ? 'Strength Training' : goals.primaryGoal === 'Weight Loss' ? 'HIIT / Circuit' : 'Balanced Routine',
        completed: false,
        minutes: 0
      }));

      const update = {
        onboarding: { basicInfo, goals, preferences },
        isOnboarded: true,
        profile: {
          ...((await User.findById(req.user.id).lean())?.profile || {}),
          baselineCompleted: true,
          startDate: new Date(),
          startWeightKg,
          heightCm,
          targetNotes: goals.specificGoals || ''
        },
        weeklySchedule
      };

      const user = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true }).lean();
      res.json({ message: 'Onboarding completed', user: { id: user._id, name: user.name, email: user.email, isOnboarded: user.isOnboarded } });
    } catch (err) { next(err); }
  }
);

module.exports = router;


