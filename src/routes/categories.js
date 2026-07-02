const express = require('express');
const { run, all, get } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/categories — list all categories
router.get('/', (req, res) => {
  const categories = all('SELECT * FROM categories ORDER BY name ASC');
  res.json({ data: categories });
});

// POST /api/categories — create a new category
router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'name is required and must be a non-empty string' });
  }

  const existing = get('SELECT id FROM categories WHERE name = ?', [name]);
  if (existing) return res.status(409).json({ error: `Category "${name}" already exists` });

  const result = run('INSERT INTO categories (name) VALUES (?)', [name.trim()]);
  const category = get('SELECT * FROM categories WHERE id = ?', [result.lastInsertRowid]);
  res.status(201).json({ data: category });
});

// DELETE /api/categories/:id
router.delete('/:id', (req, res) => {
  const category = get('SELECT * FROM categories WHERE id = ?', [req.params.id]);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  const inUse = get('SELECT COUNT(*) AS c FROM expenses WHERE category_id = ?', [req.params.id]);
  if (inUse.c > 0) {
    return res.status(409).json({ error: `Cannot delete category: ${inUse.c} expense(s) still reference it` });
  }

  run('DELETE FROM categories WHERE id = ?', [req.params.id]);
  res.status(204).send();
});

module.exports = router;