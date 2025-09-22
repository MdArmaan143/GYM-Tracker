const mongoose = require('mongoose');

const MacroSchema = new mongoose.Schema({
  protein: Number,
  carbs: Number,
  fats: Number
}, { _id: false });

const FoodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  calories: { type: Number, required: true },
  macros: MacroSchema
}, { _id: false });

const MealSchema = new mongoose.Schema({
  type: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
  items: [FoodSchema]
}, { _id: false });

const NutritionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  meals: [MealSchema]
}, { timestamps: true });

module.exports = mongoose.model('Nutrition', NutritionSchema);


