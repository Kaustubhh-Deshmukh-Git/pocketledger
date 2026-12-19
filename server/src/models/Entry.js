import mongoose from 'mongoose';
import { KINDS, CATEGORIES, METHODS } from '../constants/finance.js';

const entrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title is required'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be at least 0.01'],
      max: [1000000000, 'Amount must be at most 1000000000'],
    },
    kind: {
      type: String,
      required: [true, 'Kind is required'],
      enum: {
        values: KINDS,
        message: 'Invalid kind',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: 'Invalid category',
      },
    },
    method: {
      type: String,
      enum: {
        values: METHODS,
        message: 'Invalid payment method',
      },
      default: 'other',
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Note must be at most 300 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

entrySchema.index({ user: 1, date: -1 });
entrySchema.index({ user: 1, kind: 1, category: 1 });

entrySchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export const Entry = mongoose.model('Entry', entrySchema);
