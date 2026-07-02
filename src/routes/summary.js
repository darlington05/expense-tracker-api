const express = require('express');
const { all, get } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/summary/monthly?year=2026&month=7
router.get('/monthly', (req, res) => {
  const now = new Date();
  const year = parseInt(req.query.year, 10) || now.getFullYear();
  const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
  const prefix = `${year}-${String(month).padStart(2, '0')}`;

  const total = get(
    `SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
     FROM expenses WHERE user_id = ? AND expense_date LIKE ?`,
    [req.user.id, `${prefix}%`]
  );

  const byCategory = all(
    `SELECT c.name AS category_name, COALESCE(SUM(e.amount), 0) AS total, COUNT(e.id) AS count
     FROM expenses e JOIN categories c ON c.id = e.category_id
     WHERE e.user_id = ? AND e.expense_date LIKE ?
     GROUP BY c.id, c.name ORDER BY total DESC`,
    [req.user.id, `${prefix}%`]
  );

  res.json({ period: prefix, total: total.total, transactionCount: total.count, byCategory });
});

module.exports = router;