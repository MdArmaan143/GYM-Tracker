const express = require('express');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middlewares/auth');
const User = require('../models/User');
const Post = require('../models/Post');

const router = express.Router();

router.use(authRequired);

// Friends / Followers
router.post('/friends/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'Cannot friend yourself' });
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { friends: req.params.id } });
    await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/friends/:id', async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $pull: { friends: req.params.id } });
    await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

// Posts
router.get('/posts', async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate('user', 'name profile.avatarUrl');
    res.json(posts);
  } catch (err) { next(err); }
});

router.post('/posts', body('text').optional().isString(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const post = await Post.create({ user: req.user.id, text: req.body.text });
    res.status(201).json(post);
  } catch (err) { next(err); }
});

router.post('/posts/:id/like', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $addToSet: { likes: req.user.id } }, { new: true });
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) { next(err); }
});

router.post('/posts/:id/unlike', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: req.user.id } }, { new: true });
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) { next(err); }
});

router.post('/posts/:id/comments', body('text').isString(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { user: req.user.id, text: req.body.text } } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) { next(err); }
});

router.delete('/posts/:postId/comments/:commentId', async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.postId,
      { $pull: { comments: { _id: req.params.commentId, user: req.user.id } } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) { next(err); }
});

module.exports = router;


