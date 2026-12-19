import { Entry } from '../models/Entry.js';
import { Budget } from '../models/Budget.js';
import { buildInsights } from '../services/insights.service.js';
import {
  buildSummary,
  getCurrentMonthUTC,
  monthRange,
  shiftMonth,
} from '../services/summary.service.js';

async function loadSummary(userId, month) {
  const trendStart = monthRange(shiftMonth(month, -5)).start;
  const { end } = monthRange(month);

  const [entries, budget] = await Promise.all([
    Entry.find({
      user: userId,
      date: { $gte: trendStart, $lte: end },
    })
      .select('-__v')
      .lean(),
    Budget.findOne({ user: userId }).select('-__v').lean(),
  ]);

  return buildSummary({ entries, budget, month });
}

export async function getSummary(req, res) {
  const month = req.query.month || getCurrentMonthUTC();
  const summary = await loadSummary(req.user._id, month);

  res.status(200).json({
    success: true,
    data: summary,
  });
}

export async function getSummaryInsights(req, res) {
  const month = req.query.month || getCurrentMonthUTC();
  const summary = await loadSummary(req.user._id, month);
  const insights = buildInsights(summary);

  res.status(200).json({
    success: true,
    data: { insights },
  });
}
