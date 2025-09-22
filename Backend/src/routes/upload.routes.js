const express = require('express');
const { authRequired } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');
const User = require('../models/User');

const router = express.Router();

router.use(authRequired);

router.post('/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: 'No file' });
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { 'profile.avatarUrl': file.path } },
      { new: true }
    );
    res.json({ url: file.path, user });
  } catch (err) { next(err); }
});

module.exports = router;


