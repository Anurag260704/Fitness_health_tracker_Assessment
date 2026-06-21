/**
 * Fitness Goal Thresholds
 * Each goal defines daily targets for calories, protein (g), carbs (g), and fats (g).
 * These are the base budget ceilings used for progress calculation and overage warnings.
 */
const GOAL_THRESHOLDS = {
  weight_loss: {
    label: 'Weight Loss',
    calories: 1500,
    protein: 120,
    carbs: 130,
    fats: 45,
  },
  maintenance: {
    label: 'Maintenance',
    calories: 2000,
    protein: 100,
    carbs: 250,
    fats: 65,
  },
  muscle_gain: {
    label: 'Muscle Gain',
    calories: 2800,
    protein: 180,
    carbs: 350,
    fats: 80,
  },
};

const VALID_GOALS = Object.keys(GOAL_THRESHOLDS);

module.exports = { GOAL_THRESHOLDS, VALID_GOALS };
