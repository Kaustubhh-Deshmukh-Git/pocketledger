import { Router } from 'express';
import { body } from 'express-validator';
import { EXPENSE_CATEGORIES } from '../constants/finance.js';
import { getBudget, upsertBudget } from '../controllers/budget.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const budgetRules = [
  body('monthlyLimit')
    .isFloat({ min: 0, max: 1e9 })
    .withMessage('Monthly limit must be a non-negative number')
    .toFloat(),
  body('categoryLimits')
    .isArray()
    .withMessage('categoryLimits must be an array')
    .custom((items) => {
      const seen = new Set();
      for (const item of items) {
        if (item && typeof item.category === 'string') {
          if (seen.has(item.category)) {
            throw new Error(`Duplicate category limit: ${item.category}`);
          }
          seen.add(item.category);
        }
      }
      return true;
    }),
  body('categoryLimits.*.category')
    .isIn(EXPENSE_CATEGORIES)
    .withMessage(`Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`),
  body('categoryLimits.*.limit')
    .isFloat({ min: 0.01, max: 1e9 })
    .withMessage('Category limit must be greater than 0')
    .toFloat(),
];

router.use(requireAuth);

router.get('/', asyncHandler(getBudget));
router.put('/', validate(budgetRules), asyncHandler(upsertBudget));

export default router;
