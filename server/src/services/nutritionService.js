const { FOOD_DATABASE, IMAGE_SCAN_MOCKS } = require('../data/foodDatabase');

/**
 * NutritionService — all nutrient calculation logic lives here.
 * Pure functions, no side effects, easily testable.
 */
class NutritionService {
  /**
   * Scale nutrients from base (per 100g) to actual portion.
   * @param {string} foodName - Lowercase food name key.
   * @param {number} portionGrams - Actual portion weight in grams.
   * @returns {{ calories, protein, carbs, fats, foodName, displayName, portionGrams }}
   */
  static calculateNutrients(foodName, portionGrams) {
    const key = foodName.toLowerCase().trim();
    const baseData = FOOD_DATABASE[key];

    if (!baseData) {
      return null;
    }

    const scale = portionGrams / 100;

    return {
      foodName: key,
      displayName: baseData.displayName,
      portionGrams: Math.round(portionGrams * 10) / 10,
      calories: Math.round(baseData.calories * scale * 10) / 10,
      protein:  Math.round(baseData.protein  * scale * 10) / 10,
      carbs:    Math.round(baseData.carbs    * scale * 10) / 10,
      fats:     Math.round(baseData.fats     * scale * 10) / 10,
    };
  }

  /**
   * Returns a random mock scan result (simulates AI image recognition).
   */
  static getImageScanResult() {
    const mock = IMAGE_SCAN_MOCKS[Math.floor(Math.random() * IMAGE_SCAN_MOCKS.length)];
    return { foodName: mock.foodName, portionGrams: mock.portionGrams };
  }

  /**
   * Aggregate totals from an array of meal items.
   * @param {Array} meals - Array of meal objects with { calories, protein, carbs, fats }.
   * @returns {{ calories, protein, carbs, fats }}
   */
  static aggregateTotals(meals) {
    return meals.reduce(
      (totals, meal) => ({
        calories: Math.round((totals.calories + meal.calories) * 10) / 10,
        protein:  Math.round((totals.protein  + meal.protein)  * 10) / 10,
        carbs:    Math.round((totals.carbs    + meal.carbs)    * 10) / 10,
        fats:     Math.round((totals.fats     + meal.fats)     * 10) / 10,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }

  /**
   * Compute progress percentages and budget status against goal thresholds.
   * @param {{ calories, protein, carbs, fats }} totals
   * @param {{ calories, protein, carbs, fats }} thresholds
   * @returns {{ percentages, exceeded, remaining }}
   */
  static computeBudgetStatus(totals, thresholds) {
    const pct = (val, max) => Math.round((val / max) * 1000) / 10;
    const rem = (val, max) => Math.round((max - val) * 10) / 10;

    return {
      percentages: {
        calories: pct(totals.calories, thresholds.calories),
        protein:  pct(totals.protein,  thresholds.protein),
        carbs:    pct(totals.carbs,    thresholds.carbs),
        fats:     pct(totals.fats,     thresholds.fats),
      },
      exceeded: totals.calories > thresholds.calories,
      remaining: {
        calories: rem(totals.calories, thresholds.calories),
        protein:  rem(totals.protein,  thresholds.protein),
        carbs:    rem(totals.carbs,    thresholds.carbs),
        fats:     rem(totals.fats,     thresholds.fats),
      },
    };
  }

  /**
   * Get list of all available food items for autocomplete.
   */
  static getAvailableFoods() {
    return Object.entries(FOOD_DATABASE).map(([key, val]) => ({
      key,
      displayName: val.displayName,
      caloriesPer100g: val.calories,
    }));
  }
}

module.exports = NutritionService;
