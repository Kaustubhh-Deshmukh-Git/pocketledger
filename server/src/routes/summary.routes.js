import { Router } from 'express';
import { query } from 'express-validator';
import { getSummary, getSummaryInsights } from '../controllers/summary.controller.js';
import { MONTH_REGEX } from '../services/summary.service.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const summaryQueryRules = [
  query('month')
    .optional()
    .isString()
    .matches(MONTH_REGEX)
    .withMessage('month must be in YYYY-MM format'),
];

router.use(requireAuth);

router.get('/', validate(summaryQueryRules), asyncHandler(getSummary));
router.get('/insights', validate(summaryQueryRules), asyncHandler(getSummaryInsights));

export default router;
