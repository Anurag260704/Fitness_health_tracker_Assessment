/**
 * Food Nutrient Database
 * All values are per 100g (base portion).
 * Structure: { calories, protein, carbs, fats } per 100g
 */
const FOOD_DATABASE = {
  'rice':            { calories: 130, protein: 2.7,  carbs: 28.2, fats: 0.3,  displayName: 'Rice' },
  'chicken breast':  { calories: 165, protein: 31.0, carbs: 0.0,  fats: 3.6,  displayName: 'Chicken Breast' },
  'egg':             { calories: 155, protein: 13.0, carbs: 1.1,  fats: 11.0, displayName: 'Egg' },
  'banana':          { calories: 89,  protein: 1.1,  carbs: 22.8, fats: 0.3,  displayName: 'Banana' },
  'bread':           { calories: 265, protein: 9.0,  carbs: 49.0, fats: 3.2,  displayName: 'Bread' },
  'milk':            { calories: 42,  protein: 3.4,  carbs: 5.0,  fats: 1.0,  displayName: 'Milk' },
  'apple':           { calories: 52,  protein: 0.3,  carbs: 13.8, fats: 0.2,  displayName: 'Apple' },
  'salmon':          { calories: 208, protein: 20.4, carbs: 0.0,  fats: 13.4, displayName: 'Salmon' },
  'pasta':           { calories: 131, protein: 5.0,  carbs: 25.0, fats: 1.1,  displayName: 'Pasta' },
  'broccoli':        { calories: 34,  protein: 2.8,  carbs: 7.0,  fats: 0.4,  displayName: 'Broccoli' },
  'oatmeal':         { calories: 68,  protein: 2.4,  carbs: 12.0, fats: 1.4,  displayName: 'Oatmeal' },
  'sweet potato':    { calories: 86,  protein: 1.6,  carbs: 20.1, fats: 0.1,  displayName: 'Sweet Potato' },
  'avocado':         { calories: 160, protein: 2.0,  carbs: 8.5,  fats: 14.7, displayName: 'Avocado' },
  'yogurt':          { calories: 59,  protein: 10.0, carbs: 3.6,  fats: 0.4,  displayName: 'Yogurt' },
  'almonds':         { calories: 579, protein: 21.2, carbs: 21.6, fats: 49.9, displayName: 'Almonds' },
  'paneer':          { calories: 265, protein: 18.3, carbs: 1.2,  fats: 20.8, displayName: 'Paneer' },
  'dal':             { calories: 116, protein: 9.0,  carbs: 20.0, fats: 0.4,  displayName: 'Dal' },
  'chapati':         { calories: 240, protein: 7.9,  carbs: 49.9, fats: 1.0,  displayName: 'Chapati' },
  'tofu':            { calories: 76,  protein: 8.0,  carbs: 1.9,  fats: 4.8,  displayName: 'Tofu' },
  'peanut butter':   { calories: 588, protein: 25.0, carbs: 20.0, fats: 50.0, displayName: 'Peanut Butter' },
};

/**
 * Mock data for simulated "Image Upload" AI scanner.
 * Returns a random food with a random realistic portion.
 */
const IMAGE_SCAN_MOCKS = [
  { foodName: 'chicken breast', portionGrams: 150 },
  { foodName: 'rice',           portionGrams: 200 },
  { foodName: 'banana',         portionGrams: 120 },
  { foodName: 'salmon',         portionGrams: 180 },
  { foodName: 'pasta',          portionGrams: 250 },
  { foodName: 'avocado',        portionGrams: 100 },
  { foodName: 'egg',            portionGrams: 60  },
  { foodName: 'oatmeal',        portionGrams: 300 },
];

module.exports = { FOOD_DATABASE, IMAGE_SCAN_MOCKS };
