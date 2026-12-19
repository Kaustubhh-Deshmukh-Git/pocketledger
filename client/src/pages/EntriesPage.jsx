import { useCallback, useEffect, useState } from 'react';
import { listEntries } from '../api/entries.api.js';
import EmptyState from '../components/EmptyState.jsx';
import EntryTable from '../components/EntryTable.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Filters from '../components/Filters.jsx';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const DEFAULT_FILTERS = {
  kind: '',
  category: '',
  q: '',
  from: '',
  to: '',
  sort: 'newest',
};

export default function EntriesPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Entries - PocketLedger';
  }, []);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listEntries({ ...filters, page, limit: 10 });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleFilterChange = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  }, []);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Entries</h1>
      </div>

      <Filters filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      <section className="card">
        {loading && <Loader label="Loading entries..." />}

        {!loading && error && (
          <ErrorState title="Could not load entries" message={error} onRetry={fetchEntries} />
        )}

        {!loading && !error && data.items.length === 0 && (
          <EmptyState
            title="No entries found"
            description="Try adjusting your filters or add a new entry."
          />
        )}

        {!loading && !error && data.items.length > 0 && (
          <>
            <EntryTable items={data.items} />
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
