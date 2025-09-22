const mongoose = require('mongoose');

const MeasurementSchema = new mongoose.Schema({
  weight: Number,
  chest: Number,
  waist: Number,
  hips: Number,
  biceps: Number,
  thighs: Number
}, { _id: false });

const PhotoSchema = new mongoose.Schema({
  url: String,
  publicId: String
}, { _id: false });

const ProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  measurements: MeasurementSchema,
  photos: [PhotoSchema]
}, { timestamps: true });

module.exports = mongoose.model('Progress', ProgressSchema);


