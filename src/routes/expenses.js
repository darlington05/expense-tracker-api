const express = require('express');
const { run, all, get } = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { validateExpenseInput } = require('../validators/expenseValidator');

const router = express.Router();

// Every route below this line requires a valid token
router.use(requireAuth);

// Reusable SELECT that joins expenses with their category name
const EXPENSE_SELECT = `
  SELECT e.id, e.amount, e.description, e.expense_date,
         c.id AS category_id, c.name AS category_name
  FROM expenses e
  JOIN categories c ON c.id = e.category_id
`;

function shapeExpense(row) {
  return {
    id: row.id,
    amount: row.amount,
    description: row.description,
    expense_date: row.expense_date,
    category: { id: row.category_id, name: row.category_name },
  };
}

// GET /api/expenses — list all of MY expenses
router.get('/', (req, res) => {
  const rows = all(
    `${EXPENSE_SELECT} WHERE e.user_id = ? ORDER BY e.expense_date DESC`,
    [req.user.id]
  );
  res.json({ data: rows.map(shapeExpense) });
});

// GET /api/expenses/:id — get one expense (only if it's mine)
router.get('/:id', (req, res) => {
  const row = get(`${EXPENSE_SELECT} WHERE e.id = ? AND e.user_id = ?`, [req.params.id, req.user.id]);
  if (!row) return res.status(404).json({ error: 'Expense not found' });
  res.json({ data: shapeExpense(row) });
});

// POST /api/expenses — create a new expense
router.post('/', (req, res) => {
  const errors = validateExpenseInput(req.body);
  if (errors.length > 0) return res.status(400).json({ error: 'Validation failed', details: errors });

  const { amount, category_id, description = null, expense_date } = req.body;

  const category = get('SELECT id FROM categories WHERE id = ?', [category_id]);
  if (!category) return res.status(400).json({ error: `category_id ${category_id} does not exist` });

  const result = run(
    `INSERT INTO expenses (user_id, category_id, amount, description, expense_date) VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, category_id, amount, description, expense_date]
  );

  const row = get(`${EXPENSE_SELECT} WHERE e.id = ?`, [result.lastInsertRowid]);
  res.status(201).json({ data: shapeExpense(row) });
});

// PUT /api/expenses/:id — update an existing expense (mine only)
router.put('/:id', (req, res) => {
  const existing = get('SELECT id FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  const errors = validateExpenseInput(req.body);
  if (errors.length > 0) return res.status(400).json({ error: 'Validation failed', details: errors });

  const { amount, category_id, description = null, expense_date } = req.body;

  run(
    `UPDATE expenses SET amount = ?, category_id = ?, description = ?, expense_date = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`,
    [amount, category_id, description, expense_date, req.params.id, req.user.id]
  );

  const row = get(`${EXPENSE_SELECT} WHERE e.id = ?`, [req.params.id]);
  res.json({ data: shapeExpense(row) });
});

// DELETE /api/expenses/:id — delete an expense (mine only)
router.delete('/:id', (req, res) => {
  const existing = get('SELECT id FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  run('DELETE FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.status(204).send(); // 204 = success, no content to return
});

// PATCH /api/expenses/:id — partial update (only send the fields you want to change)
router.patch('/:id', (req, res) => {
  const existing = get('SELECT * FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  const updated = {
    amount: req.body.amount ?? existing.amount,
    category_id: req.body.category_id ?? existing.category_id,
    description: req.body.description !== undefined ? req.body.description : existing.description,
    expense_date: req.body.expense_date ?? existing.expense_date,
  };

  run(
    `UPDATE expenses SET amount = ?, category_id = ?, description = ?, expense_date = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`,
    [updated.amount, updated.category_id, updated.description, updated.expense_date, req.params.id, req.user.id]
  );

  const row = get(`${EXPENSE_SELECT} WHERE e.id = ?`, [req.params.id]);
  res.json({ data: shapeExpense(row) });
});

// DELETE /api/expenses/:id
router.delete('/:id', (req, res) => {
  const existing = get('SELECT id FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  run('DELETE FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.status(204).send();
});

module.exports = router;