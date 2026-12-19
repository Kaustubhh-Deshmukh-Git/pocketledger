import { useEffect, useState } from 'react';

export default function Pagination({ page, pages, total, onPageChange }) {
  const [jumpValue, setJumpValue] = useState(String(page));

  useEffect(() => {
    setJumpValue(String(page));
  }, [page]);

  function handleJumpSubmit(e) {
    e.preventDefault();
    const target = Number.parseInt(jumpValue, 10);
    if (!Number.isInteger(target) || target < 1 || target > pages) {
      setJumpValue(String(page));
      return;
    }
    if (target !== page) {
      onPageChange(target);
    }
  }

  return (
    <div className="pagination">
      <span className="muted">
        {total} {total === 1 ? 'entry' : 'entries'} total
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Prev
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
        {pages > 1 && (
          <form
            onSubmit={handleJumpSubmit}
            noValidate
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 4 }}
            aria-label="Jump to page"
          >
            <input
              type="number"
              min={1}
              max={pages}
              aria-label="Page number"
              className="input"
              style={{ width: 64, padding: '4px 8px' }}
              value={jumpValue}
              onChange={(e) => setJumpValue(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary btn-sm">
              Go
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
