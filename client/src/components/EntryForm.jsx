import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, KINDS, METHODS } from '../utils/constants.js';
import { getTodayDateValue } from '../utils/format.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

function initialFormState(entry) {
  if (!entry) {
    return {
      title: '',
      amount: '',
      kind: 'expense',
      category: 'Food',
      method: 'upi',
      date: getTodayDateValue(),
      note: '',
    };
  }

  return {
    title: entry.title || '',
    amount: String(entry.amount ?? ''),
    kind: entry.kind || 'expense',
    category: entry.category || 'Food',
    method: entry.method || 'other',
    date: entry.date ? new Date(entry.date).toISOString().slice(0, 10) : getTodayDateValue(),
    note: entry.note || '',
  };
}

export default function EntryForm({ entry, onSubmit, onClose }) {
  const isEditing = Boolean(entry);
  const [form, setForm] = useState(() => initialFormState(entry));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const titleRef = useRef(null);
  const amountRef = useRef(null);
  const dateRef = useRef(null);
  const noteRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saving, onClose]);

  function focusFirstError(nextErrors) {
    if (nextErrors.title) titleRef.current?.focus();
    else if (nextErrors.amount) amountRef.current?.focus();
    else if (nextErrors.date) dateRef.current?.focus();
    else if (nextErrors.note) noteRef.current?.focus();
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  }

  function validateClient() {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();
    const numericAmount = Number(form.amount);

    if (trimmedTitle.length < 1 || trimmedTitle.length > 100) {
      nextErrors.title = 'Title must be 1 to 100 characters';
    }
    if (
      form.amount === '' ||
      Number.isNaN(numericAmount) ||
      numericAmount < 0.01 ||
      numericAmount > 1e9
    ) {
      nextErrors.amount = 'Amount must be between 0.01 and 1000000000';
    }
    if (!KINDS.includes(form.kind)) {
      nextErrors.kind = 'Select a valid kind';
    }
    if (!CATEGORIES.includes(form.category)) {
      nextErrors.category = 'Select a valid category';
    }
    if (!METHODS.includes(form.method)) {
      nextErrors.method = 'Select a valid payment method';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
      nextErrors.date = 'Select a valid date';
    }
    if (form.note.trim().length > 300) {
      nextErrors.note = 'Note must be at most 300 characters';
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateClient();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return;
    }

    setSaving(true);
    setServerError('');
    try {
      await onSubmit({
        title: form.title.trim(),
        amount: Number(form.amount),
        kind: form.kind,
        category: form.category,
        method: form.method,
        date: form.date,
        note: form.note.trim(),
      });
    } catch (err) {
      const { message, fieldErrors } = getErrorMessage(err);
      setServerError(message);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        focusFirstError(fieldErrors);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="entry-form-title">{isEditing ? 'Edit entry' : 'Add entry'}</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-label="Close modal"
            disabled={saving}
            onClick={onClose}
          >
            Close
          </button>
        </div>

        {serverError && (
          <div className="alert alert-error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="entry-title">Title</label>
            <input
              ref={titleRef}
              id="entry-title"
              name="title"
              type="text"
              className="input"
              value={form.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="entry-amount">Amount (₹)</label>
              <input
                ref={amountRef}
                id="entry-amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                className="input"
                value={form.amount}
                onChange={handleChange}
                aria-invalid={Boolean(errors.amount)}
              />
              {errors.amount && <p className="field-error">{errors.amount}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="entry-kind">Kind</label>
              <select
                id="entry-kind"
                name="kind"
                className="select"
                value={form.kind}
                onChange={handleChange}
                aria-invalid={Boolean(errors.kind)}
              >
                {KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {kind.charAt(0).toUpperCase() + kind.slice(1)}
                  </option>
                ))}
              </select>
              {errors.kind && <p className="field-error">{errors.kind}</p>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="entry-category">Category</label>
              <select
                id="entry-category"
                name="category"
                className="select"
                value={form.category}
                onChange={handleChange}
                aria-invalid={Boolean(errors.category)}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <p className="field-error">{errors.category}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="entry-method">Method</label>
              <select
                id="entry-method"
                name="method"
                className="select"
                value={form.method}
                onChange={handleChange}
                aria-invalid={Boolean(errors.method)}
              >
                {METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method.toUpperCase()}
                  </option>
                ))}
              </select>
              {errors.method && <p className="field-error">{errors.method}</p>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="entry-date">Date</label>
            <input
              ref={dateRef}
              id="entry-date"
              name="date"
              type="date"
              className="input"
              value={form.date}
              onChange={handleChange}
              aria-invalid={Boolean(errors.date)}
            />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="entry-note">Note (optional)</label>
            <textarea
              ref={noteRef}
              id="entry-note"
              name="note"
              rows={2}
              className="textarea"
              value={form.note}
              onChange={handleChange}
              aria-invalid={Boolean(errors.note)}
            />
            {errors.note && <p className="field-error">{errors.note}</p>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" disabled={saving} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Add entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
