const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const Nutrition = require('../models/Nutrition');

const router = express.Router();

router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const items = await Nutrition.find({ user: req.user.id }).sort({ date: -1 });
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/',
  body('date').optional().isISO8601(),
  body('meals').isArray(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const item = await Nutrition.create({ ...req.body, user: req.user.id });
      res.status(201).json(item);
    } catch (err) { next(err); }
  });

router.put('/:id', async (req, res, next) => {
  try {
    const item = await Nutrition.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await Nutrition.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    // Idempotent delete: always succeed
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;


