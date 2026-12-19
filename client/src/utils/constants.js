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

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'high', label: 'Amount: high to low' },
  { value: 'low', label: 'Amount: low to high' },
];
