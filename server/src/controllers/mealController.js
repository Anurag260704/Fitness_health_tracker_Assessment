const { v4: uuidv4 } = require('uuid');
const NutritionService = require('../services/nutritionService');
const { GOAL_THRESHOLDS, VALID_GOALS } = require('../data/goalThresholds');

/**
 * In-memory state store for the daily tracker session.
 * In production, this would be backed by a database.
 */
const state = {
  currentGoal: 'maintenance',
  meals: [],
};

/**
 * Helper: build the full dashboard response payload.
 * Reused by every mutation endpoint to return consistent state.
 */
function buildDashboardPayload() {
  const thresholds = GOAL_THRESHOLDS[state.currentGoal];
  const totals = NutritionService.aggregateTotals(state.meals);
  const budgetStatus = NutritionService.computeBudgetStatus(totals, thresholds);

  return {
    currentGoal: state.currentGoal,
    goalLabel: thresholds.label,
    thresholds,
    totals,
    budgetStatus,
    meals: state.meals,
    mealCount: state.meals.length,
  };
}

// --- Route Handlers ---

/**
 * GET /api/dashboard — Full dashboard state.
 */
function getDashboard(req, res) {
  res.json({ success: true, data: buildDashboardPayload() });
}

/**
 * POST /api/meals — Log a new food item.
 * Body: { foodName: string, portionGrams: number }
 */
function addMeal(req, res) {
  const { foodName, portionGrams } = req.body;

  if (!foodName || typeof foodName !== 'string') {
    return res.status(400).json({ success: false, error: 'foodName is required and must be a string.' });
  }

  const portion = Number(portionGrams);
  if (!portion || portion <= 0 || portion > 5000) {
    return res.status(400).json({ success: false, error: 'portionGrams must be a positive number (max 5000g).' });
  }

  const nutrients = NutritionService.calculateNutrients(foodName, portion);
  if (!nutrients) {
    return res.status(404).json({ success: false, error: `Food "${foodName}" not found in database.` });
  }

  const meal = {
    id: uuidv4(),
    ...nutrients,
    loggedAt: new Date().toISOString(),
  };

  state.meals.push(meal);

  res.status(201).json({ success: true, data: { meal, dashboard: buildDashboardPayload() } });
}

/**
 * DELETE /api/meals/:id — Remove a logged meal by ID.
 */
function deleteMeal(req, res) {
  const { id } = req.params;
  const index = state.meals.findIndex((m) => m.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Meal not found.' });
  }

  const [removed] = state.meals.splice(index, 1);
  res.json({ success: true, data: { removed, dashboard: buildDashboardPayload() } });
}

/**
 * PUT /api/goal — Change fitness goal.
 * Body: { goal: 'weight_loss' | 'maintenance' | 'muscle_gain' }
 */
function updateGoal(req, res) {
  const { goal } = req.body;

  if (!goal || !VALID_GOALS.includes(goal)) {
    return res.status(400).json({
      success: false,
      error: `Invalid goal. Must be one of: ${VALID_GOALS.join(', ')}`,
    });
  }

  state.currentGoal = goal;
  res.json({ success: true, data: buildDashboardPayload() });
}

/**
 * POST /api/image-scan — Simulate AI image scanner.
 * Returns mock food data for auto-fill.
 */
function imageScan(req, res) {
  const scanResult = NutritionService.getImageScanResult();
  const nutrients = NutritionService.calculateNutrients(scanResult.foodName, scanResult.portionGrams);

  res.json({
    success: true,
    data: {
      foodName: scanResult.foodName,
      portionGrams: scanResult.portionGrams,
      preview: nutrients,
    },
  });
}

/**
 * GET /api/foods — List available foods for autocomplete / validation.
 */
function listFoods(req, res) {
  res.json({ success: true, data: NutritionService.getAvailableFoods() });
}

/**
 * GET /api/goals — List available fitness goals.
 */
function listGoals(req, res) {
  const goals = Object.entries(GOAL_THRESHOLDS).map(([key, val]) => ({
    key,
    ...val,
  }));
  res.json({ success: true, data: goals });
}

module.exports = {
  getDashboard,
  addMeal,
  deleteMeal,
  updateGoal,
  imageScan,
  listFoods,
  listGoals,
};
