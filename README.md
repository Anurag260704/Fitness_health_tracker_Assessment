<div align="center">

# 🔥 Calorie Tracker & Macro Dashboard

**Real-time food journal with calorie budgeting and macronutrient tracking**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Vanilla JS](https://img.shields.io/badge/Frontend-Vanilla_JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/)

</div>

---

## 📸 App Previews

<div align="center">
  <table>
    <tr>
      <td align="center"><strong>☀️ Light Mode</strong></td>
      <td align="center"><strong>🌙 Dark Mode</strong></td>
    </tr>
    <tr>
      <td><img src="docs/light-mode.png" alt="Light Theme Screenshot" width="100%"/></td>
      <td><img src="docs/dark-mode.png" alt="Dark Theme Screenshot" width="100%"/></td>
    </tr>
  </table>
  <p><em>Beautiful Light &amp; Dark themes with system-preference detection and local persistence.</em></p>
</div>

---

## ⚡ Quick Start

```bash
git clone https://github.com/<your-username>/calorie-tracker.git
cd calorie-tracker
npm install
npm run dev        # → http://localhost:3000
```

---

## 🎯 What It Does

| | Feature | How |
|:--|:--------|:----|
| 🍽️ | **Log Food** | Type food name + portion (grams), or click **Image Upload** to simulate AI food scanning with mock data |
| 📊 | **Live Dashboard** | Calorie progress bar + 3 macro meters (Protein, Carbs, Fats) update instantly on every action |
| 🚨 | **Budget Alert** | Bar turns **crimson red** + warning modal fires the moment a new meal exceeds your daily limit |
| 🗑️ | **Meal History** | Full meal list with delete — totals recalculate in real time |
| 🌓 | **Theme Switcher** | Toggle between clean **Light Mode** and deep **Dark Mode**, saves to `localStorage` |
| 🎯 | **Goal Toggle** | Switch between **Weight Loss** (1500 kcal) · **Maintenance** (2000 kcal) · **Muscle Gain** (2800 kcal) — meals preserved, thresholds recalculated |

---

## 🧠 Architecture

```
client/                              server/src/
├── index.html                       ├── server.js ─── Express entry + static files
├── css/styles.css                   ├── routes/apiRoutes.js
└── js/                              ├── controllers/mealController.js ─── State + handlers
    ├── api.js ─── Fetch wrapper     ├── services/nutritionService.js ─── Pure math engine
    └── app.js ─── UI rendering      ├── middleware/errorHandler.js ─── Error boundary
                                     └── data/
                                         ├── foodDatabase.js ─── 20 foods (per 100g)
                                         └── goalThresholds.js ─── 3 goal profiles
```

### Core Principles

- **All logic is server-side** — Frontend never computes calories or percentages. It only renders.
- **Every mutation returns full state** — `buildDashboardPayload()` recomputes totals, percentages, and budget status on each API call. Frontend always has a single source of truth.
- **Nutrient scaling** — `(base_per_100g × portion_grams) / 100`, rounded to 1 decimal.
- **Modal guard** — Warning only fires when a *new meal* transitions budget from under → over. Never on page load, goal switch, or delete.

---

## 📡 API

All responses follow `{ success: boolean, data | error }`.

| Method | Endpoint | Purpose |
|:-------|:---------|:--------|
| `GET` | `/api/dashboard` | Full state — totals, percentages, meals, goal |
| `POST` | `/api/meals` | Log meal → `{ foodName, portionGrams }` |
| `DELETE` | `/api/meals/:id` | Delete meal, recalculate totals |
| `PUT` | `/api/goal` | Switch goal → `{ goal: "weight_loss" \| "maintenance" \| "muscle_gain" }` |
| `POST` | `/api/image-scan` | Simulate AI scanner → returns random mock food + portion |
| `GET` | `/api/foods` | List all 20 foods (autocomplete) |
| `GET` | `/api/goals` | List 3 goal profiles with thresholds |

**Validation**: foodName must exist in DB, portion must be 1–5000g. Invalid inputs return `400`/`404` with clear error messages. Unhandled errors caught by global middleware → `500`.

---

## 🧪 Tested

```
✅ Input validation (empty, negative, overflow)     5/5
✅ Error handling (unknown food, bad goal, fake ID)  5/5
✅ Nutrient math accuracy                            4/4
✅ Case/whitespace normalization                     2/2
✅ Budget exceeded + goal-switch preservation         3/3
```

---

<div align="center">

`npm run dev` · **Node 18+** · MIT License

</div>
