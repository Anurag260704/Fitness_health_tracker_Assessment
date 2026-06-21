const express = require('express');
const {
  getDashboard,
  addMeal,
  deleteMeal,
  updateGoal,
  imageScan,
  listFoods,
  listGoals,
} = require('../controllers/mealController');

const router = express.Router();

// Dashboard
router.get('/dashboard', getDashboard);

// Meals CRUD
router.post('/meals', addMeal);
router.delete('/meals/:id', deleteMeal);

// Fitness Goal
router.put('/goal', updateGoal);
router.get('/goals', listGoals);

// Image scan simulation
router.post('/image-scan', imageScan);

// Food database listing
router.get('/foods', listFoods);

module.exports = router;
