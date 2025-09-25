const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const xss = require('xss-clean');
const mongoSanitize = require('express-mongo-sanitize');

const { apiLimiter } = require('./middlewares/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middlewares/error');

const authRoutes = require('./routes/auth.routes');
const workoutRoutes = require('./routes/workouts.routes');
const exerciseRoutes = require('./routes/exercises.routes');
const nutritionRoutes = require('./routes/nutrition.routes');
const progressRoutes = require('./routes/progress.routes');
const socialRoutes = require('./routes/social.routes');
const uploadRoutes = require('./routes/upload.routes');
const userRoutes = require('./routes/user.routes');
const activityRoutes = require('./routes/activity.routes');
const onboardingRoutes = require('./routes/onboarding.routes');

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
const allowedOrigins = (() => {
  const env = process.env.CLIENT_URL || '';
  const list = env.split(',').map(s => s.trim()).filter(Boolean);
  if (list.length === 0) list.push('http://localhost:5173', 'http://localhost:8080');
  return list;
})();

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true); // allow non-browser or same-origin
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(morgan('dev'));
app.use(compression());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(xss());
app.use(mongoSanitize());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/user', userRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/onboarding', onboardingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;


