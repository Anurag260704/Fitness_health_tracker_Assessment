/**
 * API Client — thin wrapper over fetch for all backend calls.
 * Centralizes error handling and response parsing.
 */
const API = (() => {
  const BASE = '/api';

  async function request(method, path, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${BASE}${path}`, opts);
    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error || 'Unknown server error');
    }
    return data.data;
  }

  return {
    getDashboard:  ()                     => request('GET',    '/dashboard'),
    addMeal:       (foodName, portionGrams) => request('POST',   '/meals', { foodName, portionGrams }),
    deleteMeal:    (id)                    => request('DELETE', `/meals/${id}`),
    updateGoal:    (goal)                  => request('PUT',    '/goal', { goal }),
    imageScan:     ()                     => request('POST',   '/image-scan'),
    listFoods:     ()                     => request('GET',    '/foods'),
    listGoals:     ()                     => request('GET',    '/goals'),
  };
})();
