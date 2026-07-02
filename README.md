# Expense Tracker API

A RESTful API for tracking personal expenses, built with Node.js, Express, and SQLite.

## Features

- CRUD operations for expenses
- Expense categories
- Monthly spending summaries and category breakdowns
- Token-based authentication (JWT)
- Input validation and error handling
- SQLite persistence (via `sql.js`)

## Setup

1. Install dependencies:
```bash
   npm install
```

2. Create a `.env` file in the project root with:

PORT=3000
JWT_SECRET=darlington_super_secret_key_change_this
JWT_EXPIRES_IN=24h

3. Seed the database (creates tables, a demo user, and sample expenses):
```bash
   node src/db/seed.js
```

4. Start the server:
```bash
   node src/app.js
```

The API will run on `http://localhost:3000`.

### Demo login credentials
username: darlington
password: password123

## Authentication

1. `POST /api/auth/login` with your username/password to get a token.
2. Send it on every other request as a header:
Authorization:Bearer<token>

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Log in, get a token |

### Expenses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | List my expenses |
| GET | `/api/expenses/:id` | Get one expense |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Full update |
| PATCH | `/api/expenses/:id` | Partial update |
| DELETE | `/api/expenses/:id` | Delete an expense |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create a category |
| DELETE | `/api/categories/:id` | Delete a category |

### Summary
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/summary/monthly?year=&month=` | Monthly total + category breakdown |

## Testing

Import `postman_collection.json` into Postman. Run the **Login** request first — it automatically saves the token so every other request in the collection works right away.

## Project Structure
expense-tracker/
├── src/
│   ├── app.js
│   ├── db/
│   │   ├── database.js
│   │   └── seed.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── categories.js
│   │   ├── expenses.js
│   │   └── summary.js
│   └── validators/
│       └── expenseValidator.js
├── data/
│   └── expenses.sqlite   (created automatically, not committed to git)
├── postman_collection.json
└── package.json