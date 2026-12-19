import mongoose from 'mongoose';
import { EXPENSE_CATEGORIES } from '../constants/finance.js';

const categoryLimitSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: EXPENSE_CATEGORIES,
        message: 'Invalid budget category',
      },
    },
    limit: {
      type: Number,
      required: [true, 'Limit is required'],
      min: [0.01, 'Category limit must be greater than 0'],
      max: [1000000000, 'Category limit must be at most 1000000000'],
    },
  },
  { _id: false }
);

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    monthlyLimit: {
      type: Number,
      min: [0, 'Monthly limit cannot be negative'],
      max: [1000000000, 'Monthly limit must be at most 1000000000'],
      default: 0,
    },
    categoryLimits: {
      type: [categoryLimitSchema],
      default: [],
      validate: {
        validator(items) {
          const seen = new Set();
          for (const item of items) {
            if (seen.has(item.category)) return false;
            seen.add(item.category);
          }
          return true;
        },
        message: 'Duplicate categories are not allowed',
      },
    },
  },
  {
    timestamps: true,
  }
);

budgetSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export const Budget = mongoose.model('Budget', budgetSchema);
