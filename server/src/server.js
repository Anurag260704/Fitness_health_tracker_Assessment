const express = require('express');
const path = require('path');
const apiRoutes = require('./routes/apiRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// --- Static Files (Frontend) ---
app.use(express.static(path.join(__dirname, '../../client')));

// --- API Routes ---
app.use('/api', apiRoutes);

// --- SPA Fallback ---
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../client/index.html'));
});

// --- Error Boundaries ---
app.use(notFoundHandler);
app.use(errorHandler);

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`🚀 Calorie Tracker API running at http://localhost:${PORT}`);
  console.log(`📊 Dashboard UI at http://localhost:${PORT}`);
});

module.exports = app;
