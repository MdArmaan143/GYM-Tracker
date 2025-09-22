const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const Exercise = require('../models/Exercise');

const router = express.Router();

router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const q = req.query.q;
    const filter = q ? { name: { $regex: q, $options: 'i' } } : {};
    const items = await Exercise.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/',
  body('name').isString().isLength({ min: 2 }),
  body('muscle_group').isString(),
  body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const item = await Exercise.create({ ...req.body, createdBy: req.user.id });
      res.status(201).json(item);
    } catch (err) { next(err); }
  });

router.put('/:id', async (req, res, next) => {
  try {
    const item = await Exercise.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Exercise.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;


