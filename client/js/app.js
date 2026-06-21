/**
 * Calorie Tracker — Main Application Logic
 * Handles UI rendering, event binding, and state synchronization with the backend.
 */
;(() => {
  'use strict';

  // --- DOM References ---
  const $ = (id) => document.getElementById(id);
  const themeToggle       = $('theme-toggle');
  const goalToggle        = $('goal-toggle');
  const calConsumed       = $('cal-consumed');
  const calBudgetTarget   = $('cal-budget-target');
  const calPctLabel       = $('cal-pct-label');
  const calProgress       = $('cal-progress');
  const proteinValue      = $('protein-value');
  const proteinProgress   = $('protein-progress');
  const carbsValue        = $('carbs-value');
  const carbsProgress     = $('carbs-progress');
  const fatsValue         = $('fats-value');
  const fatsProgress      = $('fats-progress');
  const logForm           = $('log-form');
  const foodInput         = $('food-name-input');
  const portionInput      = $('portion-input');
  const logBtn            = $('log-btn');
  const scanBtn           = $('scan-btn');
  const mealList          = $('meal-list');
  const mealsEmpty        = $('meals-empty');
  const mealCount         = $('meal-count');
  const warningModal      = $('warning-modal');
  const modalCloseBtn     = $('modal-close-btn');
  const toastContainer    = $('toast-container');
  const autocompleteList  = $('autocomplete-list');

  // --- Local State ---
  let foodsCache = [];
  let wasExceeded = false; // track to only show modal on *transition* to exceeded

  // --- Toast Notifications ---
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // --- Warning Modal ---
  function showWarningModal(overBy) {
    $('modal-text').textContent =
      `You've exceeded your daily calorie target by ${overBy} kcal. Consider lighter options for the rest of the day.`;
    warningModal.classList.add('visible');
  }

  function hideWarningModal() {
    warningModal.classList.remove('visible');
  }

  modalCloseBtn.addEventListener('click', hideWarningModal);
  warningModal.addEventListener('click', (e) => {
    if (e.target === warningModal) hideWarningModal();
  });

  // --- Theme Toggle ---
  function updateThemeIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.textContent = isDark ? '☀️' : '🌙';
  }

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon();
  });
  updateThemeIcon(); // Initialize icon on load

  // --- Render Dashboard ---
  function renderDashboard(data) {
    const { totals, thresholds, budgetStatus, meals, mealCount: count, currentGoal } = data;

    // Calorie display
    calConsumed.textContent = Math.round(totals.calories);
    calBudgetTarget.textContent = thresholds.calories;
    calPctLabel.textContent = `${Math.min(budgetStatus.percentages.calories, 999).toFixed(1)}%`;

    // Calorie progress bar
    const calPct = Math.min(budgetStatus.percentages.calories, 100);
    calProgress.style.width = `${calPct}%`;

    if (budgetStatus.exceeded) {
      calConsumed.className = 'cal-number exceeded';
      calProgress.className = 'progress-fill red';
      calProgress.style.width = '100%';
    } else {
      calConsumed.className = 'cal-number normal';
      calProgress.className = 'progress-fill green';
    }

    // Macro progress bars
    renderMacro(proteinProgress, proteinValue, totals.protein, thresholds.protein, budgetStatus.percentages.protein);
    renderMacro(carbsProgress, carbsValue, totals.carbs, thresholds.carbs, budgetStatus.percentages.carbs);
    renderMacro(fatsProgress, fatsValue, totals.fats, thresholds.fats, budgetStatus.percentages.fats);

    // Goal toggle active state
    document.querySelectorAll('.goal-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.goal === currentGoal);
    });

    // Meal list
    renderMealList(meals);
    mealCount.textContent = count;

    // Sync exceeded state (modal is triggered separately, only from addMeal)
    wasExceeded = budgetStatus.exceeded;
  }

  function renderMacro(progressEl, valueEl, current, target, pct) {
    const clamped = Math.min(pct, 100);
    progressEl.style.width = `${clamped}%`;
    valueEl.textContent = `${Math.round(current)} / ${target}g`;
  }

  // --- Meal List Rendering ---
  function renderMealList(meals) {
    if (meals.length === 0) {
      mealsEmpty.style.display = 'block';
      mealList.innerHTML = '';
      return;
    }

    mealsEmpty.style.display = 'none';
    mealList.innerHTML = meals
      .slice()
      .reverse()
      .map((m) => {
        const time = new Date(m.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `
          <div class="meal-row" data-id="${m.id}">
            <div class="meal-info">
              <div class="meal-name">${escapeHtml(m.displayName)}</div>
              <div class="meal-details">
                <span>${m.portionGrams}g</span>
                <span>P: ${m.protein}g</span>
                <span>C: ${m.carbs}g</span>
                <span>F: ${m.fats}g</span>
              </div>
            </div>
            <div class="meal-cal">${Math.round(m.calories)} kcal</div>
            <div class="meal-time">${time}</div>
            <button class="btn-delete" onclick="App.deleteMeal('${m.id}')" title="Delete meal" aria-label="Delete ${m.displayName}">🗑️</button>
          </div>`;
      })
      .join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Autocomplete ---
  function setupAutocomplete() {
    let highlightIndex = -1;

    foodInput.addEventListener('input', () => {
      const query = foodInput.value.toLowerCase().trim();
      if (query.length < 1) {
        autocompleteList.classList.remove('open');
        return;
      }

      const matches = foodsCache.filter((f) =>
        f.displayName.toLowerCase().includes(query) || f.key.includes(query)
      ).slice(0, 8);

      if (matches.length === 0) {
        autocompleteList.classList.remove('open');
        return;
      }

      highlightIndex = -1;
      autocompleteList.innerHTML = matches
        .map((f, i) => `
          <div class="autocomplete-item" data-key="${f.key}" data-index="${i}">
            <span>${f.displayName}</span>
            <span class="ac-cal">${f.caloriesPer100g} kcal/100g</span>
          </div>`)
        .join('');
      autocompleteList.classList.add('open');
    });

    autocompleteList.addEventListener('click', (e) => {
      const item = e.target.closest('.autocomplete-item');
      if (item) {
        foodInput.value = item.dataset.key;
        autocompleteList.classList.remove('open');
        portionInput.focus();
      }
    });

    foodInput.addEventListener('keydown', (e) => {
      const items = autocompleteList.querySelectorAll('.autocomplete-item');
      if (!items.length || !autocompleteList.classList.contains('open')) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightIndex = Math.min(highlightIndex + 1, items.length - 1);
        updateHighlight(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightIndex = Math.max(highlightIndex - 1, 0);
        updateHighlight(items);
      } else if (e.key === 'Enter' && highlightIndex >= 0) {
        e.preventDefault();
        foodInput.value = items[highlightIndex].dataset.key;
        autocompleteList.classList.remove('open');
        portionInput.focus();
      }
    });

    function updateHighlight(items) {
      items.forEach((el, i) => el.classList.toggle('highlighted', i === highlightIndex));
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.autocomplete-wrapper')) {
        autocompleteList.classList.remove('open');
      }
    });
  }

  // --- Event Handlers ---

  // Log form submission
  logForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const foodName = foodInput.value.trim();
    const portion = Number(portionInput.value);

    if (!foodName || !portion) return;

    logBtn.disabled = true;
    logBtn.innerHTML = '<span class="spinner"></span> Logging…';

    try {
      const prevExceeded = wasExceeded;
      const result = await API.addMeal(foodName, portion);
      renderDashboard(result.dashboard);

      // Show warning modal ONLY when this new meal pushes user over budget
      if (result.dashboard.budgetStatus.exceeded && !prevExceeded) {
        const overBy = Math.round(Math.abs(result.dashboard.budgetStatus.remaining.calories));
        showWarningModal(overBy);
      }

      showToast(`${result.meal.displayName} (${result.meal.portionGrams}g) logged!`, 'success');
      logForm.reset();
      foodInput.focus();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      logBtn.disabled = false;
      logBtn.innerHTML = '<span>➕</span> Log Meal';
    }
  });

  // Image scan button
  scanBtn.addEventListener('click', async () => {
    scanBtn.disabled = true;
    scanBtn.innerHTML = '<span class="spinner"></span> Scanning…';

    try {
      const result = await API.imageScan();
      foodInput.value = result.foodName;
      portionInput.value = result.portionGrams;
      showToast(`📷 Detected: ${result.preview.displayName} (${result.portionGrams}g)`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      scanBtn.disabled = false;
      scanBtn.innerHTML = '<span>📷</span> Image Upload';
    }
  });

  // --- Global: Delete meal (called from onclick in meal rows) ---
  async function deleteMeal(id) {
    try {
      const result = await API.deleteMeal(id);
      renderDashboard(result.dashboard);
      showToast(`${result.removed.displayName} removed`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // --- Goal Toggle ---
  async function setupGoalToggle() {
    try {
      const goals = await API.listGoals();
      goalToggle.innerHTML = goals
        .map((g) => `<button type="button" class="goal-btn" data-goal="${g.key}" role="radio">${g.label}</button>`)
        .join('');

      goalToggle.addEventListener('click', async (e) => {
        const btn = e.target.closest('.goal-btn');
        if (!btn || btn.classList.contains('active')) return;

        try {
          const data = await API.updateGoal(btn.dataset.goal);
          renderDashboard(data);
          showToast(`Goal: ${data.goalLabel}`, 'info');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    } catch (err) {
      showToast('Failed to load goals', 'error');
    }
  }

  // --- Initialization ---
  async function init() {
    try {
      const [dashboard, foods] = await Promise.all([
        API.getDashboard(),
        API.listFoods(),
      ]);

      foodsCache = foods;
      renderDashboard(dashboard);
      await setupGoalToggle();
      setupAutocomplete();

      // Re-render goal active state after toggle setup
      document.querySelectorAll('.goal-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.goal === dashboard.currentGoal);
      });
    } catch (err) {
      showToast('Failed to initialize app. Is the server running?', 'error');
      console.error('Init error:', err);
    }
  }

  // Expose delete globally for inline onclick handlers
  window.App = { deleteMeal };

  // Boot
  document.addEventListener('DOMContentLoaded', init);
})();
