import { useEffect, useState } from 'react';
import { CATEGORIES, KINDS, SORT_OPTIONS } from '../utils/constants.js';

export default function Filters({ filters, onChange, onReset }) {
  const [searchText, setSearchText] = useState(filters.q);

  useEffect(() => {
    setSearchText(filters.q);
  }, [filters.q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText !== filters.q) {
        onChange({ q: searchText });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText, filters.q, onChange]);

  return (
    <section className="card" style={{ marginBottom: 16 }} aria-label="Entry filters">
      <div className="filters-grid">
        <div className="form-field">
          <label htmlFor="filter-q">Search</label>
          <input
            id="filter-q"
            type="search"
            className="input"
            placeholder="Title or note..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-kind">Kind</label>
          <select
            id="filter-kind"
            className="select"
            value={filters.kind}
            onChange={(e) => onChange({ kind: e.target.value })}
          >
            <option value="">All kinds</option>
            {KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind.charAt(0).toUpperCase() + kind.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            className="select"
            value={filters.category}
            onChange={(e) => onChange({ category: e.target.value })}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-from">From</label>
          <input
            id="filter-from"
            type="date"
            className="input"
            value={filters.from}
            onChange={(e) => onChange({ from: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-to">To</label>
          <input
            id="filter-to"
            type="date"
            className="input"
            value={filters.to}
            onChange={(e) => onChange({ to: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-sort">Sort</label>
          <select
            id="filter-sort"
            className="select"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  );
}
