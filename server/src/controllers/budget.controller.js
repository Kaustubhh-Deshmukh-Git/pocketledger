import { Budget } from '../models/Budget.js';

export async function getBudget(req, res) {
  const budget = await Budget.findOne({ user: req.user._id }).select('-__v').lean();

  res.status(200).json({
    success: true,
    data: {
      budget: budget || { monthlyLimit: 0, categoryLimits: [] },
    },
  });
}

export async function upsertBudget(req, res) {
  const { monthlyLimit = 0, categoryLimits = [] } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { user: req.user._id },
    {
      $set: {
        monthlyLimit: Number(monthlyLimit),
        categoryLimits: categoryLimits.map((item) => ({
          category: item.category,
          limit: Number(item.limit),
        })),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.status(200).json({
    success: true,
    data: { budget },
  });
}
