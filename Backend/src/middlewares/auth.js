const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

async function authRequired(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    req.user = { id: user.id, isOnboarded: user.isOnboarded };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

function onboardedRequired(req, res, next) {
  if (!req.user?.isOnboarded) return res.status(403).json({ message: 'Onboarding required' });
  next();
}

module.exports = { authRequired, onboardedRequired };


