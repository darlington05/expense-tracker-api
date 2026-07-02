const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/; // matches YYYY-MM-DD

function validateExpenseInput(body) {
  const errors = [];
  const { amount, category_id, expense_date, description } = body;

  if (amount === undefined || amount === null) {
    errors.push('amount is required');
  } else if (typeof amount !== 'number' || Number.isNaN(amount)) {
    errors.push('amount must be a number');
  } else if (amount <= 0) {
    errors.push('amount must be greater than 0');
  }

  if (category_id === undefined || category_id === null) {
    errors.push('category_id is required');
  } else if (!Number.isInteger(category_id)) {
    errors.push('category_id must be an integer');
  }

  if (!expense_date) {
    errors.push('expense_date is required');
  } else if (!DATE_REGEX.test(expense_date)) {
    errors.push('expense_date must be in YYYY-MM-DD format');
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    errors.push('description must be a string');
  }

  return errors; // empty array means "no problems"
}

module.exports = { validateExpenseInput };