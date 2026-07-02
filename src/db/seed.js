const bcrypt = require('bcryptjs');
const { initDb, run, get } = require('./database');

const DEFAULT_CATEGORIES = [
  'Food', 'Transport', 'Entertainment', 'Utilities',
  'Rent', 'Health', 'Shopping', 'Education', 'Other',
];

const SAMPLE_EXPENSES = [
  { category: 'Food', amount: 45.50, description: 'Groceries at Shoprite', daysAgo: 2 },
  { category: 'Transport', amount: 15.00, description: 'Trotro fare', daysAgo: 3 },
  { category: 'Entertainment', amount: 30.00, description: 'Cinema tickets', daysAgo: 5 },
  { category: 'Food', amount: 12.75, description: 'Lunch at campus cafeteria', daysAgo: 6 },
  { category: 'Utilities', amount: 80.00, description: 'Electricity (prepaid units)', daysAgo: 10 },
  { category: 'Transport', amount: 60.00, description: 'Uber to airport', daysAgo: 15 },
  { category: 'Shopping', amount: 120.00, description: 'New backpack', daysAgo: 20 },
];

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10); // formats as YYYY-MM-DD
}

async function seed() {
  await initDb();
  console.log('Seeding database...');

  // Add categories (skip any that already exist)
  for (const name of DEFAULT_CATEGORIES) {
    const existing = get('SELECT id FROM categories WHERE name = ?', [name]);
    if (!existing) run('INSERT INTO categories (name) VALUES (?)', [name]);
  }
  console.log(`  - ${DEFAULT_CATEGORIES.length} categories ready`);

  // Create a demo user (skip if it already exists)
  const username = 'darlington';
  const password = 'password123';
  let user = get('SELECT id FROM users WHERE username = ?', [username]);
  if (!user) {
    const hash = bcrypt.hashSync(password, 10);
    const result = run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash]);
    user = { id: result.lastInsertRowid };
    console.log(`  - Created demo user "${username}" (password: "${password}")`);
  } else {
    console.log(`  - Demo user "${username}" already exists`);
  }

  // Add sample expenses (only if this user has none yet)
  const existingCount = get('SELECT COUNT(*) AS c FROM expenses WHERE user_id = ?', [user.id]);
  if (existingCount.c === 0) {
    for (const exp of SAMPLE_EXPENSES) {
      const category = get('SELECT id FROM categories WHERE name = ?', [exp.category]);
      run(
        `INSERT INTO expenses (user_id, category_id, amount, description, expense_date)
         VALUES (?, ?, ?, ?, ?)`,
        [user.id, category.id, exp.amount, exp.description, isoDaysAgo(exp.daysAgo)]
      );
    }
    console.log(`  - Inserted ${SAMPLE_EXPENSES.length} sample expenses`);
  } else {
    console.log('  - Sample expenses already present, skipping');
  }

  console.log('Seeding complete.');
}

seed();