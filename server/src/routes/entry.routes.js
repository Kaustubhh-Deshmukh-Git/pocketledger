import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { KINDS, CATEGORIES, METHODS } from '../constants/finance.js';
import {
  listEntries,
  createEntry,
  getEntry,
  updateEntry,
  deleteEntry,
} from '../controllers/entry.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const idParamRule = [param('id').isMongoId().withMessage('Invalid entry id')];

const entryBodyRules = [
  body('title')
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be 1 to 100 characters'),
  body('amount')
    .isFloat({ min: 0.01, max: 1e9 })
    .withMessage('Amount must be between 0.01 and 1000000000')
    .toFloat(),
  body('kind')
    .isIn(KINDS)
    .withMessage(`Kind must be one of: ${KINDS.join(', ')}`),
  body('category')
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('method')
    .optional()
    .isIn(METHODS)
    .withMessage(`Method must be one of: ${METHODS.join(', ')}`),
  body('note')
    .optional()
    .isString()
    .withMessage('Note must be a string')
    .trim()
    .isLength({ max: 300 })
    .withMessage('Note must be at most 300 characters'),
  body('date')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('Date must be a valid ISO date'),
];

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SORTS = ['newest', 'oldest', 'high', 'low'];

function isValidDateOnly(value) {
  if (!DATE_ONLY_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const listQueryRules = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be an integer >= 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50'),
  query('kind')
    .optional()
    .isIn(KINDS)
    .withMessage(`Kind must be one of: ${KINDS.join(', ')}`),
  query('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  query('q')
    .optional()
    .isString()
    .withMessage('Search query must be a string')
    .isLength({ max: 100 })
    .withMessage('Search query must be at most 100 characters'),
  query('from')
    .optional()
    .custom((value) => {
      if (!isValidDateOnly(value)) throw new Error('from must be a valid YYYY-MM-DD date');
      return true;
    }),
  query('to')
    .optional()
    .custom((value, { req }) => {
      if (!isValidDateOnly(value)) throw new Error('to must be a valid YYYY-MM-DD date');
      if (req.query.from && isValidDateOnly(req.query.from) && req.query.from > value) {
        throw new Error('from must be on or before to');
      }
      return true;
    }),
  query('sort')
    .optional()
    .isIn(SORTS)
    .withMessage(`Sort must be one of: ${SORTS.join(', ')}`),
];

router.use(requireAuth);

router.get('/', validate(listQueryRules), asyncHandler(listEntries));
router.post('/', validate(entryBodyRules), asyncHandler(createEntry));
router.get('/:id', validate(idParamRule), asyncHandler(getEntry));
router.put('/:id', validate([...idParamRule, ...entryBodyRules]), asyncHandler(updateEntry));
router.delete('/:id', validate(idParamRule), asyncHandler(deleteEntry));

export default router;
