require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { initDb } = require('./db/database');
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const categoryRoutes = require('./routes/categories');
const summaryRoutes = require('./routes/summary');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json()); // lets us read JSON request bodies (req.body)
app.use('/api/categories', categoryRoutes);
app.use('/api/summary', summaryRoutes);

// A simple health check route — just to confirm the server is alive
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);

async function start() {
  await initDb(); // make sure the database is ready before accepting requests
  app.listen(PORT, () => {
    console.log(`Expense Tracker API running on http://localhost:${PORT}`);
  });
}

start();