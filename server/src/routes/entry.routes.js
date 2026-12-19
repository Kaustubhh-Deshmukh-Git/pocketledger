import { Router } from 'express';
import { body, param } from 'express-validator';
import { KINDS, CATEGORIES, METHODS } from '../constants/finance.js';
import {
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

router.use(requireAuth);

router.post('/', validate(entryBodyRules), asyncHandler(createEntry));
router.get('/:id', validate(idParamRule), asyncHandler(getEntry));
router.put('/:id', validate([...idParamRule, ...entryBodyRules]), asyncHandler(updateEntry));
router.delete('/:id', validate(idParamRule), asyncHandler(deleteEntry));

export default router;
