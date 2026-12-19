export const KINDS = ['income', 'expense'];

export const CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Rent',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills',
  'Health',
  'Education',
  'Other',
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter(
  (category) => category !== 'Salary' && category !== 'Freelance'
);

export const METHODS = ['cash', 'card', 'upi', 'bank', 'other'];
