import { Entry } from '../models/Entry.js';
import { buildEntryQuery } from '../services/entryQuery.service.js';
import { ApiError } from '../utils/ApiError.js';

export async function listEntries(req, res) {
  const { filter, sort, skip, limit, page } = buildEntryQuery(req.query, req.user._id);

  const [total, items] = await Promise.all([
    Entry.countDocuments(filter),
    Entry.find(filter).sort(sort).skip(skip).limit(limit).select('-__v').lean(),
  ]);

  const pages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    data: { items, page, limit, total, pages },
  });
}

export async function createEntry(req, res) {
  const { title, amount, kind, category, method = 'other', note = '', date } = req.body;

  const entry = await Entry.create({
    user: req.user._id,
    title,
    amount: Number(amount),
    kind,
    category,
    method,
    note,
    date: date ? new Date(date) : new Date(),
  });

  res.status(201).json({
    success: true,
    data: { entry },
  });
}

export async function getEntry(req, res) {
  const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
  if (!entry) {
    // Return 404 for both missing entries and entries owned by another user.
    throw new ApiError(404, 'Entry not found');
  }

  res.status(200).json({
    success: true,
    data: { entry },
  });
}

export async function updateEntry(req, res) {
  const { title, amount, kind, category, method = 'other', note = '', date } = req.body;

  const updateFields = {
    title,
    amount: Number(amount),
    kind,
    category,
    method,
    note,
  };
  if (date !== undefined) {
    updateFields.date = new Date(date);
  }

  const entry = await Entry.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updateFields },
    { new: true, runValidators: true }
  );
  if (!entry) {
    throw new ApiError(404, 'Entry not found');
  }

  res.status(200).json({
    success: true,
    data: { entry },
  });
}

export async function deleteEntry(req, res) {
  const entry = await Entry.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!entry) {
    throw new ApiError(404, 'Entry not found');
  }

  res.status(200).json({
    success: true,
    data: { id: req.params.id },
  });
}
