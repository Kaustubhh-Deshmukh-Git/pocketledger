import { Entry } from '../models/Entry.js';
import { Budget } from '../models/Budget.js';
import {
  buildSummary,
  getCurrentMonthUTC,
  monthRange,
  shiftMonth,
} from '../services/summary.service.js';

export async function getSummary(req, res) {
  const month = req.query.month || getCurrentMonthUTC();
  const trendStart = monthRange(shiftMonth(month, -5)).start;
  const { end } = monthRange(month);

  const [entries, budget] = await Promise.all([
    Entry.find({
      user: req.user._id,
      date: { $gte: trendStart, $lte: end },
    })
      .select('-__v')
      .lean(),
    Budget.findOne({ user: req.user._id }).select('-__v').lean(),
  ]);

  const summary = buildSummary({ entries, budget, month });

  res.status(200).json({
    success: true,
    data: summary,
  });
}
