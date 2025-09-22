const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const Progress = require('../models/Progress');
const { upload } = require('../middlewares/upload');

const router = express.Router();

router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const items = await Progress.find({ user: req.user.id }).sort({ date: -1 });
    res.json(items);
  } catch (err) { next(err); }
});

router.post('/',
  body('date').optional().isISO8601(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const item = await Progress.create({ ...req.body, user: req.user.id });
      res.status(201).json(item);
    } catch (err) { next(err); }
  });

router.post('/:id/photos', upload.array('photos', 5), async (req, res, next) => {
  try {
    const progress = await Progress.findOne({ _id: req.params.id, user: req.user.id });
    if (!progress) return res.status(404).json({ message: 'Not found' });
    const files = req.files || [];
    const photos = files.map(f => ({ url: f.path, publicId: f.filename }));
    progress.photos.push(...photos);
    await progress.save();
    res.json(progress);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const item = await Progress.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Progress.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;


